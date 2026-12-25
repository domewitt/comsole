"""Schützen- und Feuerturm als Origami-Meisterstücke: gefalztes Gestell, Kranich-Balliste, Dornenfächer, Drachenkanone, Sonnenmaske.

Köpfe sind hier in Weltmaßen gebaut; fertig() rechnet die Vergrößerung aus Turm.netze() wieder heraus.
"""
from mathutils.geometry import delaunay_2d_cdt

from tuerme import *

DUNKEL, MITTEL, HELL, GRAT = '#4e2c2c', '#74422f', '#9a5f3e', '#d08a4c'  # Holzpapier, Grat = Faltkante im Licht
ELFENBEIN, GOLDH, KARMIN, NACHT = '#f0e2c4', '#ffd36a', '#c22f2a', '#4a3040'
OZ = Vector((0, 0, 1))


# ---------- Papier ----------
def papier(v, f, c, c2=None, dicke=0.012, toene=None, kc=None, rand=True, alle=None, **kw):
    """Offenes Dreiecksnetz als Papierbogen: Vorderseite c, Rückseite c2, helle Schnittkante kc. alle: Flächen für die Normalen, wenn f nur ein Teil des Bogens ist."""
    v = [Vector(p) for p in v]
    nr = [Vector((0, 0, 0)) for _ in v]
    for t in alle or f:
        n = _nr([v[i] for i in t])
        for i in t:
            nr[i] += n
    nr = [n.normalized() if n.length > 1e-9 else OZ for n in nr]
    vorn = [p + n * dicke / 2 for p, n in zip(v, nr)]
    hint = [p - n * dicke / 2 for p, n in zip(v, nr)]
    toene = toene or [1.08 if i % 2 else 0.92 for i in range(len(f))]
    a, b = Form(vorn, [list(t) for t in f], c, weich=1, **kw), Form(hint, [list(reversed(t)) for t in f], c2 or c, weich=1, **kw)
    a.toene, b.toene = toene, [2 - t for t in toene]
    aus = [a, b]
    if rand:
        kanten = {(t[i], t[(i + 1) % len(t)]) for t in f for i in range(len(t))}
        n = len(v)
        r = Form(vorn + hint, [[j, i, i + n, j + n] for i, j in sorted(kanten) if (j, i) not in kanten], kc or c, weich=1, **kw)
        r.toene = [1.15 if kc else 1.4] * len(r.f)
        aus.append(r)
    return aus


def _nr(p):
    return (p[1] - p[0]).cross(p[2] - p[0])


def hu(punkte, c, **kw):
    """Hülle mit messerscharfen Kanten, ohne Fase: billig und wie gefalzt."""
    o = huelle(punkte, c, weich=1, **kw)
    o.toene = [1.0 + 0.07 * math.sin(i * 2.4) for i in range(len(o.f))]
    return o


def balken(punkte, radien, c, kc=None, platt=1.0, hilf=OZ, seiten=4, grat=0.13, dreh=0.0, kappen=True, **kw):
    """Gefalzter Balken: helle Faltkanten (kc), dazwischen Flächen im Wechsel hell und dunkel. radien entlang hilf, platt mal so breit quer dazu.
    c darf eine Liste sein: dann bekommt jeder Abschnitt seine Farbe."""
    p = [Vector(q) for q in punkte]
    m = len(p)
    if not isinstance(radien, (list, tuple)):
        radien = [radien] * m
    if not isinstance(platt, (list, tuple)):
        platt = [platt] * m
    h = Vector(hilf)
    ringe = []
    d = grat if kc else 0.0
    for i, q in enumerate(p):
        t = (p[min(i + 1, m - 1)] - p[max(i - 1, 0)]).normalized()
        a = h - t * h.dot(t)
        a = (a if a.length > 1e-5 else t.orthogonal()).normalized()
        b = t.cross(a)
        r = []
        for k in range(seiten):
            for s in ((-d, d) if kc else (0,)):
                w = k / seiten * TAU + s + dreh
                r.append(q + a * math.cos(w) * radien[i] + b * math.sin(w) * radien[i] * platt[i])
        ringe.append(r)
    je = len(ringe[0])
    v = [x for r in ringe for x in r]
    flaechen, kante = [], []  # (Fläche, Ton, Abschnitt)
    for i in range(m - 1):
        for k in range(je):
            a, b = i * je + k, i * je + (k + 1) % je
            q = [a, b, b + je, a + je]
            if kc and k % 2 == 0:
                kante.append(q)
            else:
                s = k // 2 if kc else k
                flaechen.append((q, (1.1 if s % 2 else 0.9) * (1.03 if i % 2 else 0.97), i))
    if kappen:
        if radien[0] > 0.012:
            flaechen.append((list(reversed(range(je))), 0.9, 0))
        if radien[-1] > 0.012:
            flaechen.append((list(range((m - 1) * je, m * je)), 1.1, m - 2))
    aus = []
    for i, cc in enumerate(c if isinstance(c, (list, tuple)) else [c]):
        teil = [x for x in flaechen if x[2] == i] if isinstance(c, (list, tuple)) else flaechen
        o = _kurz(v, [x[0] for x in teil], cc, **kw)
        o.toene = [x[1] for x in teil]
        aus.append(o)
    if kc:
        o = _kurz(v, kante, kc, **kw)
        o.toene = [1.0] * len(kante)
        aus.append(o)
    return aus


def _kurz(v, f, c, **kw):
    """Form nur mit den benutzten Ecken, sonst stimmt der Farbverlauf nicht."""
    nutz = sorted({i for q in f for i in q})
    neu = {i: k for k, i in enumerate(nutz)}
    return Form([v[i] for i in nutz], [[neu[i] for i in q] for q in f], c, weich=1, **kw)


def feder(a, b, breite, hoch, c, c2=None, spitze=None, knick=0.25, bauch=0.5, kc=None, dicke=0.01, **kw):
    """Gefalzter Drachen (Feder, Blütenblatt, Strahl) von a nach b. hoch: wohin der Mittelfalz zeigt. spitze: eigene Farbe vorn."""
    a, b, h = Vector(a), Vector(b), Vector(hoch).normalized()
    q = (b - a).cross(h).normalized() * breite
    m = a.lerp(b, bauch)
    g = m + h * breite * knick
    v = [a, m + q, b, m - q, g]
    if spitze:
        return papier([a, v[1], v[3], g], [[0, 1, 3], [0, 3, 2]], c, c2, dicke, [1.12, 0.86], kc, **kw) + \
            papier([v[1], b, v[3], g], [[0, 1, 3], [3, 1, 2]], spitze, c2, dicke, [1.12, 0.86], kc, **kw)
    return papier(v, [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], c, c2, dicke, [1.12, 1.04, 0.84, 0.9], kc, **kw)


def faecher(mitte, x, y, r0, r1, w0, w1, n, tief, c, c2=None, saum=None, zack=0.0, breit=0.84, kc=None, wechsel=None, **kw):
    """Plissierter Fächer um mitte in der Ebene x-y, Falten in Richtung x × y. saum: farbiger Rand, wechsel: jede zweite Falte in dieser Farbe."""
    o, x, y = Vector(mitte), Vector(x).normalized(), Vector(y).normalized()
    z = x.cross(y)
    ganz = abs(w1 - w0 - TAU) < 1e-4
    n2 = n * 2

    def reihe(r, t, za):
        return [o + (x * math.cos(w0 + (w1 - w0) * i / n2) + y * math.sin(w0 + (w1 - w0) * i / n2)) * r * (1 + (za if i % 2 else 0)) + z * (t if i % 2 else -t)
                for i in range(n2 if ganz else n2 + 1)]

    rm = r0 + (r1 - r0) * breit
    reihen = [reihe(r0, tief * 0.25, 0), reihe(rm if saum else r1, tief * (0.9 if saum else 1), 0 if saum else zack)] + ([reihe(r1, tief, zack)] if saum else [])
    je = len(reihen[0])
    aus = []
    for k in range(len(reihen) - 1):
        v = reihen[k] + reihen[k + 1]
        ganzes = [t for i in range(n2) for t in ([i, je + i, je + (i + 1) % je], [i, je + (i + 1) % je, (i + 1) % je])]
        for teil in ((0, 1) if wechsel and k == 0 else (None,)):
            f, ton = [], []
            for i in range(n2):
                if teil is not None and i % 2 != teil:
                    continue
                j = (i + 1) % je
                f += [[i, je + i, je + j], [i, je + j, j]]
                ton += [1.14, 1.12] if i % 2 else [0.84, 0.86]
            farb = saum if k == 1 else (wechsel if teil else c)
            aus += papier(v, f, farb, c2, 0.01, ton, kc, rand=(k == len(reihen) - 2), alle=ganzes, **kw)
    return aus


def band(punkte, breiten, quer, c, c2, knick=0.35, schwanz=0.16, kc=GOLD):
    """Wehendes Papierband mit Mittelfalz, Querknicken und Schwalbenschwanz; Rückseite in c2."""
    p = [Vector(x) for x in punkte]
    q = Vector(quer).normalized()
    v, f, ton = [], [], []
    for i, m in enumerate(p):
        t = (p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]).normalized()
        qq = (q - t * q.dot(t)).normalized()
        n = qq.cross(t)
        w = breiten[i]
        v += [m - qq * w, m + n * w * knick * (1 if i % 2 else -0.5), m + qq * w]
    t = (p[-1] - p[-2]).normalized()
    v[-3] += t * schwanz
    v[-1] += t * schwanz * 0.45
    for i in range(len(p) - 1):
        a = i * 3
        for s in (0, 1):
            l, r = a + s, a + s + 1
            f += [[l, l + 3, r + 3], [l, r + 3, r]] if (i + s) % 2 else [[l, l + 3, r], [r, l + 3, r + 3]]
            ton += [1.12, 1.0] if (i + s) % 2 else [0.8, 0.92]
    return papier(v, f, c, c2, 0.014, ton, kc)


def shide(ort, g, richt=(1, 0, 0), c=ELFENBEIN):
    """Zickzack-Papierstreifen vom Schreinseil."""
    o, x = Vector(ort), Vector(richt).normalized()
    y, z = Vector((0, -1, 0)), x.cross(Vector((0, -1, 0)))
    aus = []
    for i in range(3):
        a, u, w = o + x * g * 0.32 * i + y * g * 0.62 * i, z * g * 0.09 * (i % 2), z * g * 0.12 * ((i + 1) % 2) - z * g * 0.026 * (i % 2)  # jede Lage beginnt auf der vorigen
        v = [a - x * g * 0.28 + u, a + x * g * 0.28 + u, a + x * g * 0.42 + y * g * 0.8 + w, a - x * g * 0.14 + y * g * 0.8 + w]
        aus += papier(v, [[0, 3, 2], [0, 2, 1]], c, '#e6d0a4', 0.008, [1.05, 0.92] if i % 2 else [0.9, 1.05], rand=False)
    return aus


def seil(y, rx, rz, d, c='#d8b06c', n=20):
    """Gedrehtes Strohseil um die Taille: zwei Litzen, hell und dunkel im Wechsel."""
    v, f, ton = [], [], []
    for i in range(n):
        w = i / n * TAU
        m, aus = Vector((math.cos(w) * rx, y, math.sin(w) * rz)), Vector((math.cos(w), 0, math.sin(w)))
        for k in range(4):
            b = k / 4 * TAU + i * TAU / 8
            v.append(m + (aus * math.cos(b) + Vector((0, 1, 0)) * math.sin(b)) * d * (1 if (k + i // 2) % 2 else 0.8))
    for i in range(n):
        for k in range(4):
            um = 1 if i == n - 1 and n % 2 else 0
            a, b, e, g = i * 4 + k, i * 4 + (k + 1) % 4, ((i + 1) % n) * 4 + k, ((i + 1) % n) * 4 + (k + 1) % 4
            if i == n - 1:  # nach n Schritten ist die Drehung weitergelaufen
                z = (n * 2 // 4) // 1 % 4 if n % 2 == 0 else um
                e, g = (k + z) % 4, (k + 1 + z) % 4
            f += [[a, b, g], [a, g, e]]
            ton += [1.16 if k % 2 else 0.78] * 2
    o = Form(v, f, c, weich=1)
    o.toene = ton
    return o


def faltrohr(ringe, n, c, m=None, dreh0=0.0, **kw):
    """Yoshimura-Falz: Rohr aus versetzten Rauten. ringe: (Radius, Höhe)."""
    v, f, ton = [], [], []
    for k, (r, y) in enumerate(ringe):
        for i in range(n):
            w = (i + 0.5 * (k % 2)) / n * TAU + dreh0
            v.append(Vector((math.cos(w) * r, y, math.sin(w) * r)))
    for k in range(len(ringe) - 1):
        for i in range(n):
            a, b, e, g = k * n + i, k * n + (i + 1) % n, (k + 1) * n + i, (k + 1) * n + (i + 1) % n
            f += [[a, e, b], [b, e, g]] if k % 2 == 0 else [[a, g, b], [a, e, g]]
            ton += [0.86, 1.14] if k % 2 == 0 else [0.86, 1.14]
    if m:
        v = [m @ p for p in v]
    o = Form(v, f, c, weich=1, **kw)
    o.toene = ton
    return o


def dreher(profil, n, c, m=None, toene=(1.08, 0.92), dreh0=0.0, **kw):
    """Kantiger Drehkörper ohne Deckel, Seiten im Wechsel hell und dunkel."""
    v, f, ton = [], [], []
    for r, y in profil:
        v += [Vector((math.cos(i / n * TAU + dreh0) * r, y, math.sin(i / n * TAU + dreh0) * r)) for i in range(n)]
    for k in range(len(profil) - 1):
        for i in range(n):
            a, b = k * n + i, k * n + (i + 1) % n
            f.append([a, a + n, b + n, b])
            ton.append(toene[(i + k) % 2])
    if m:
        v = [m @ p for p in v]
    o = Form(v, f, c, weich=1, **kw)
    o.toene = ton
    return o


def siegel(ort, r, vor=OZ, c=GOLD):
    """Kleines Faltsiegel mit Karo."""
    o, z = Vector(ort), Vector(vor).normalized()
    x = Vector((0, 1, 0)).cross(z).normalized()
    y = z.cross(x)
    ecken = [o + (x * math.cos(k * math.pi / 4) + y * math.sin(k * math.pi / 4)) * r * (1 if k % 2 == 0 else 0.62) for k in range(8)]
    f = Form(ecken + [o + z * r * 0.45], [[i, (i + 1) % 8, 8] for i in range(8)], c, weich=1, glanz=0.8)
    f.toene = [1.18, 0.82] * 4
    return f


def quaste(ort, l, c=KARMIN):
    o = Vector(ort)
    return [hu([o + Vector((x, 0, z)) * l * 0.14 for x, z in ((1, 0), (-1, 0), (0, 1), (0, -1))] + [o + Vector((0, l * 0.16, 0)), o - Vector((0, l * 0.16, 0))], GOLD, glanz=0.6)] + \
        balken([o - Vector((0, l * 0.1, 0)), o - Vector((0, l * 0.5, 0)), o - Vector((0, l, 0))], [l * 0.07, l * 0.16, l * 0.2], c)


def fertig(t, st, **meta):
    k = 1 / (1.4 if st < 2 else 1.28)
    for o in t.kopf + t.kopfGlut:
        o.um(s=(k, k, k))
    for o in t.kopfGlut + t.glut:  # sonst läuft Rot über und Gelb kippt ins Grüne
        if o.toene:
            m = max(o.toene)
            o.toene = [(x / m) ** 0.7 for x in o.toene]
    meta['muendung'] = round(meta['kopfY'] + (meta['muendung'] - meta['kopfY']) * k, 4)
    t.meta = meta


# ---------- Gestell ----------
def rahmen(t, h, st, tuch=KARMIN, tuch2='#7a1c2c', c=MITTEL, dunkel=DUNKEL, dick=1.0, kc=GRAT, breit=1.0):
    """Hochbeiniger Bock: geschwungene Beine mit Stulpen, Spitzbögen, enge Taille mit Seil, Sternteller mit hochgefalteten Ecken."""
    b = t.basis
    d = dick
    weg = [(0.64, 0.5, 0.03), (0.47, 0.36, 0.16), (0.31, 0.235, 0.34), (0.215, 0.165, 0.5), (0.155, 0.12, 0.68), (0.165, 0.125, 0.83), (0.27, 0.235, 0.94), (0.375 * breit, 0.375 * breit, 1.0)]
    rad = [0.082, 0.064, 0.06, 0.05, 0.043, 0.047, 0.05, 0.034]
    for sx in (-1, 1):
        for sz in (-1, 1):
            p = [Vector((sx * x, y * h, sz * z)) for x, z, y in weg]
            p[-1].y = h + 0.09
            aussen = Vector((sx * 0.8, 0, sz * 0.62)).normalized()
            quer = Vector((-aussen.z, 0, aussen.x))
            b += balken(p, [r * d for r in rad], c, kc, 0.8, aussen, kappen=False)
            f = Vector((sx * 0.64, 0, sz * 0.5))  # Fuß: gefalteter Keil mit abstehender Stulpe
            b.append(hu([f + aussen * 0.27 * d, f + quer * 0.115 * d + aussen * 0.02, f - quer * 0.115 * d + aussen * 0.02, f - aussen * 0.12 * d,
                         f + aussen * 0.12 * d + Vector((0, 0.075, 0)), f + quer * 0.07 * d + Vector((0, 0.15, 0)), f - quer * 0.07 * d + Vector((0, 0.15, 0)), f - aussen * 0.1 * d + Vector((0, 0.17, 0))], dunkel))
            for s in (-1, 1):
                u = f + quer * s * 0.075 * d
                b += balken([u, u + quer * s * 0.035 * d + aussen * 0.02 + Vector((0, 0.13, 0)), u + quer * s * 0.055 * d - aussen * 0.03 + Vector((0, 0.3, 0))], [0.05 * d, 0.055 * d, 0.002], c, kc if st > 1 else None, 0.6, aussen, kappen=False)

    def bogen_(p, q, hoch, r, reich):
        """Spitzbogen zwischen zwei Beinen."""
        p, q = Vector(p), Vector(q)
        spitz = (p + q) / 2 + Vector((0, hoch, 0))
        aus = Vector(((p.x + q.x) / 2, 0, (p.z + q.z) / 2)).normalized()
        for a in (p, q):
            m = a.lerp(spitz, 0.5) + Vector((0, hoch * 0.18, 0))
            b.extend(balken([a, m, spitz], [r, r * 0.8, r * 0.95], c, kc if reich else None, 0.75, aus, kappen=False))
        if reich:
            b.append(hu([spitz + aus * r * 1.9, spitz - aus * r, spitz + Vector((0, r * 3.2, 0)), spitz - Vector((0, r * 2.0, 0))] +
                        [spitz + Vector((-aus.z, 0, aus.x)) * s * r * 1.5 for s in (-1, 1)], GOLD if st > 0 else HELL, glanz=0.6 if st else 0))
    for s in (-1, 1):
        bogen_((-0.44, h * 0.19, s * 0.335), (0.44, h * 0.19, s * 0.335), h * 0.27, 0.04 * d, True)
        bogen_((s * 0.4, h * 0.23, -0.3), (s * 0.4, h * 0.23, 0.3), h * 0.17, 0.028 * d, False)
    # Taille: gefalteter Ring, darum das Seil mit Papierstreifen
    b.append(faltrohr([(0.15 * d, h * 0.665), (0.215 * d, h * 0.7), (0.15 * d, h * 0.735)], 8, dunkel))
    b.append(seil(h * 0.7, 0.25 * d, 0.21 * d, 0.036))
    if st > 0:
        for w in (0.9, 2.3):
            x, z = math.cos(w) * 0.28 * d, math.sin(w) * 0.245 * d
            b += wehen(shide((x * 0.97, h * 0.69, z * 0.97), 0.1 + 0.01 * st, (math.sin(w), 0, -math.cos(w))), (x, h * 0.69, z), 0.6)
    # Trichter unter dem Teller
    b.append(faltrohr([(0.1, h * 0.86), (0.2 * breit, h * 0.93), (0.36 * breit, h + 0.0)], 8, dunkel, dreh0=math.pi / 8))
    # Sternteller: vier hochgefaltete Ecken, Oberseite hell, Unterseite dunkel
    r, tief = 0.44 * breit, 0.56 * breit
    v, f, ton = [(0, h + 0.045, 0)], [], []
    for k in range(4):
        w = k * TAU / 4
        v += [polar(r, w, h + 0.03), polar(r * 0.92, w + TAU / 8, h + 0.05), polar(tief, w + TAU / 8, h + 0.05 + 0.13 + 0.02 * st), polar(r * 0.86, w + TAU / 8 - 0.3, h + 0.032), polar(r * 0.86, w + TAU / 8 + 0.3, h + 0.032)]
    for k in range(4):
        m, i, s, l, q = (1 + k * 5 + j for j in range(5))
        m2 = 1 + ((k + 1) % 4) * 5
        f += [[0, l, m], [0, i, l], [0, q, i], [0, m2, q], [l, s, m], [l, i, s], [i, q, s], [q, m2, s]]
        ton += [0.92, 1.06, 0.94, 1.08, 0.86, 1.1, 0.9, 1.14]
    b += papier(v, f, HELL if st < 2 else c, dunkel, 0.045, ton, GRAT if st == 0 else GOLD)
    if st > 1:  # Wimpelkranz unter dem Teller
        for k in range(12):
            w = (k + 0.5) / 12 * TAU
            q = Vector((-math.sin(w), 0, math.cos(w)))
            a, m = Vector(polar(r * 0.93, w, h + 0.02)), Vector(polar(r * 0.97, w, h - (0.16 if k % 2 else 0.11)))
            b += papier([a + q * 0.085, a - q * 0.085, m, a + Vector(polar(0.025, w, -0.03))], [[1, 3, 2], [3, 0, 2]], tuch if k % 2 else ELFENBEIN, tuch2, 0.008, [1.1, 0.86], rand=False)
    # Bänder: wehen nach links hinten, je Stufe eins mehr
    x0, y0 = -0.17 * d, h * 0.86
    lang = 1 + st * 0.08
    w_ = band([(x0, y0, -0.1), (x0 - 0.14 * lang, y0 - 0.1, -0.2), (x0 - 0.25 * lang, y0 - 0.27, -0.21), (x0 - 0.4 * lang, y0 - 0.4, -0.3), (x0 - 0.52 * lang, y0 - 0.58, -0.28), (x0 - 0.72 * lang, y0 - 0.68, -0.38)],
              [0.035, 0.085, 0.125, 0.145, 0.155, 0.125], (0.62, -0.5, -0.5), tuch, tuch2)
    w_ += band([(x0 + 0.02, y0, -0.12), (x0 - 0.05, y0 - 0.16, -0.24), (x0 - 0.1, y0 - 0.36, -0.27), (x0 - 0.22, y0 - 0.52, -0.38), (x0 - 0.26, y0 - 0.7, -0.38)],
              [0.03, 0.065, 0.085, 0.09, 0.075], (0.85, -0.2, -0.3), tuch2, tuch, schwanz=0.13)
    b += wehen(w_, (x0, y0, -0.1), 1.0)
    b.append(hu([(x0 + 0.03, y0 + 0.06, -0.1), (x0 - 0.07, y0, -0.12), (x0 + 0.05, y0 - 0.06, -0.14), (x0, y0, -0.2), (x0 + 0.02, y0, -0.04)], GOLD, glanz=0.6))
    if st > 1:
        b += wehen(band([(0.17, y0, -0.1), (0.3, y0 - 0.07, -0.18), (0.42, y0 - 0.2, -0.22), (0.6, y0 - 0.27, -0.34), (0.74, y0 - 0.42, -0.36)], [0.03, 0.07, 0.09, 0.1, 0.08], (0.5, 0.75, -0.3), tuch, tuch2, schwanz=0.13), (0.17, y0, -0.1), 0.9)
    if st > 2:  # Quasten an den Tellerecken, Siegel an der Taille
        for k in range(4):
            p = polar(tief * 0.97, k * TAU / 4 + TAU / 8, h + 0.13)
            b += wehen(quaste(p, 0.2, tuch), p, 0.5)
        for s in (-1, 1):
            b.append(siegel((0, h * 0.7, s * 0.235 * d), 0.085, (0, 0, s)))


# ---------- Schützin ----------
def kleine_hand(liste, ort, vor, innen, g, c=HAUT, faust_=False):
    """Kleine Hand: Ballen, drei Finger, Daumen."""
    o, v = Vector(ort), Vector(vor).normalized()
    i = Vector(innen)
    i = (i - v * i.dot(v)).normalized()
    q = v.cross(i)
    liste.append(hu([o + v * g * a + q * s * g * w + i * j * g * 0.2 for a, w in ((-0.3, 0.24), (0.5, 0.42)) for s in (-1, 1) for j in (-1, 1)], c))
    for k in (-1, 0, 1):
        a = o + v * g * 0.45 + q * k * g * 0.29
        z = [a, a + v * g * 0.42 + i * g * (0.12 if not faust_ else 0.3), a + v * g * (0.72 if not faust_ else 0.3) + i * g * (0.42 if not faust_ else 0.72)]
        liste.extend(balken(z, [g * 0.14, g * 0.15, g * 0.07], c, hilf=q, kappen=False))
    liste.extend(balken([o + q * g * 0.3, o + q * g * 0.55 + v * g * 0.35 + i * g * 0.2, o + q * g * 0.4 + v * g * 0.65 + i * g * 0.45], [g * 0.13, g * 0.14, g * 0.05], c, kappen=False))


def schuetzin(k, leucht, zug, griff_, kleid='#6a2a34', kapuze=WEIN, stufe=0, ort=(0, 0, 0)):
    """Kniende Schützin mit Spitzkapuze. zug: Hand an der Sehne, griff_: Hand am Bogen (ohne ort)."""
    neu = []
    huefte, brust = Vector((0, 0.25, -0.1)), Vector((-0.015, 0.5, -0.05))
    # Beine: vorderes aufgestellt, hinteres kniet
    neu += balken([huefte + Vector((0.05, 0, 0)), (0.17, 0.34, 0.12), (0.12, 0.03, 0.17)], [0.066, 0.052, 0.034], '#5e3a48', hilf=(1, 0, 0), kappen=False)
    neu += balken([huefte + Vector((-0.05, 0, 0)), (-0.17, 0.045, 0.06), (-0.13, 0.034, -0.2)], [0.066, 0.05, 0.034], '#5e3a48', hilf=(1, 0, 0), kappen=False)
    neu += [hu([(0.075, 0, 0.12), (0.165, 0, 0.12), (0.12, 0, 0.33), (0.08, 0.075, 0.13), (0.16, 0.075, 0.13), (0.12, 0.05, 0.25), (0.12, 0.11, 0.15)], KARMIN),
            hu([(-0.17, 0, -0.2), (-0.09, 0, -0.2), (-0.13, 0, -0.34), (-0.13, 0.09, -0.24), (-0.13, 0.05, -0.35)], KARMIN)]
    # Rumpf: schmale Taille, Brust, plissierter Schoß
    neu.append(dreher([(0.06, 0), (0.05, 0.08), (0.095, 0.22), (0.1, 0.27), (0.035, 0.33)], 8, kleid, lage((0, 0.24, -0.1), (0.12, 0.2, 0.04), (1.05, 1, 0.8))))
    neu += faecher((0, 0.3, -0.1), (1, 0, 0), (0, 0, 1), 0.055, 0.17, 0, TAU, 8, 0.02, kleid, KARMIN, saum=GOLD if stufe else kapuze, zack=0.12)
    neu += balken([(-0.09, 0.53, 0.02), (0.0, 0.42, 0.055), (0.07, 0.31, -0.03)], 0.02, GOLD if stufe else '#3e241e', hilf=OZ, kappen=False)
    # Kopf: Gesicht mit Nase, Wangen, Kinn; Kapuze mit langem Zipfel
    kp = Vector((-0.01, 0.7, 0.0))
    neu.append(hu([kp + Vector(p) for p in ((0, 0.07, 0.085), (-0.07, 0.045, 0.05), (0.07, 0.045, 0.05), (-0.075, -0.015, 0.045), (0.075, -0.015, 0.045), (0, -0.1, 0.075), (-0.03, -0.085, 0.06), (0.03, -0.085, 0.06), (0, 0.0, 0.1), (0, 0, -0.05))], HAUT))
    neu.append(hu([kp + Vector(p) for p in ((0, 0.035, 0.09), (-0.016, -0.02, 0.092), (0.016, -0.02, 0.092), (0, -0.022, 0.128))], '#f0b898'))
    neu.append(hu([kp + Vector(p) for p in ((-0.024, -0.052, 0.076), (0.024, -0.052, 0.076), (0, -0.04, 0.096), (0, -0.064, 0.092), (0, -0.05, 0.06))], '#8a2c30'))
    for s in (-1, 1):
        leucht.append(hu([kp + Vector(ort) + Vector((s * x, y, z)) for x, y, z in ((0.016, 0.014, 0.097), (0.056, 0.03, 0.074), (0.04, 0.008, 0.088), (0.036, 0.018, 0.075))], SONNE))
    v = [(0, 0.075, 0.175), (-0.1, 0.05, 0.075), (-0.105, -0.05, 0.05), (-0.055, -0.135, 0.06), (0.1, 0.05, 0.075), (0.105, -0.05, 0.05), (0.055, -0.135, 0.06),
         (0, 0.17, 0.03), (-0.1, 0.07, -0.06), (0.1, 0.07, -0.06), (0, 0.13, -0.17), (-0.07, -0.13, -0.07), (0.07, -0.13, -0.07), (0, -0.02, -0.13), (0.02, 0.03, -0.38)]
    f = [[0, 7, 1], [0, 4, 7], [1, 7, 8], [4, 9, 7], [1, 8, 2], [4, 5, 9], [2, 8, 11], [5, 12, 9], [2, 11, 3], [5, 6, 12], [7, 10, 8], [7, 9, 10], [8, 10, 14], [9, 14, 10], [8, 14, 13], [9, 13, 14], [8, 13, 11], [9, 12, 13], [11, 13, 12]]
    neu += papier([kp + Vector(p) for p in v], f, kapuze, '#3a1420', 0.014, [1.12, 0.94, 1.0, 0.86, 0.9, 1.08, 1.05, 0.88, 1.0, 1.1, 1.12, 0.92, 1.04, 0.84, 0.86, 1.0, 0.92, 1.05, 0.95], GOLD)
    # Schal weht nach hinten
    neu.append(faltrohr([(0.075, 0.545), (0.098, 0.57), (0.06, 0.6)], 7, KARMIN, lage((0, 0, -0.035), (0.0, 0, 0))))
    neu += wehen(band([(0.03, 0.57, -0.1), (0.09, 0.56, -0.24), (0.08, 0.48, -0.38), (0.16, 0.5, -0.52), (0.17, 0.42, -0.66)], [0.025, 0.045, 0.055, 0.055, 0.04], (0.3, 1, 0), KARMIN, '#7a1c2c', schwanz=0.08), (0.03, 0.57, -0.1), 0.9)
    # Arme: links gestreckt zum Bogen, rechts hoch angewinkelt an der Sehne
    g, z = Vector(griff_), Vector(zug)
    sl, sr = brust + Vector((-0.09, 0.02, 0.05)), brust + Vector((0.09, 0.03, -0.03))
    m = sl.lerp(g, 0.5) + Vector((-0.03, -0.05, 0))
    neu += balken([sl, m, g - (g - m).normalized() * 0.05], [0.042, 0.032, 0.022], HAUT, hilf=(0, 1, 0), kappen=False)
    ell = Vector((0.2, z.y + 0.03, z.z - 0.17))
    neu += balken([sr, ell, z], [0.042, 0.034, 0.02], HAUT, hilf=(0, 1, 0), kappen=False)
    r1 = m.lerp(g, 0.25), m.lerp(g, 0.72)
    neu += balken([r1[0], r1[1]], [0.042, 0.032], GOLD if stufe else BRONZE, hilf=(0, 1, 0), glanz=0.6)
    neu.append(hu([sl + Vector(p) for p in ((-0.075, -0.01, 0), (0.0, 0.06, 0), (0.0, -0.03, 0.07), (0.0, -0.03, -0.07), (-0.05, -0.07, 0.03))], GOLD if stufe else BRONZE, glanz=0.6))
    kleine_hand(neu, g - Vector((0, 0, 0.03)), (0.25, 0.1, 1), (1, 0, 0), 0.075, faust_=True)
    kleine_hand(neu, z + Vector((0.02, 0, -0.02)), (-0.4, 0, 1), (-1, 0, -0.2), 0.07, faust_=True)
    if stufe:  # Köcher
        a, b = Vector((0.09, 0.28, -0.17)), Vector((-0.1, 0.6, -0.24))
        neu += balken([a, b], [0.04, 0.052], '#3e241e', GOLD, hilf=OZ)
        for i in (-1, 0, 1):
            q = b + (b - a) * 0.28 + Vector((i * 0.035, 0.02 * abs(i), -0.01 * i))
            neu += feder(b, q + (b - a) * 0.12, 0.026, (0, 0, -1), ELFENBEIN, KARMIN, spitze=KARMIN, rand=False)
    for o in neu:
        o.v = [p + Vector(ort) for p in o.v]
    k += neu


# ---------- Pfeile und Bögen ----------
def pfeil_(k, leucht, a, b, r, kopf, c='#ffc23c', fed=KARMIN):
    """Leuchtender Pfeil mit gefalteter Spitze und Papierfedern von a nach b."""
    a, b = Vector(a), Vector(b)
    d = (b - a).normalized()
    q = d.cross(Vector((0, 1, 0))).normalized()
    u = q.cross(d)
    hals = b - d * kopf
    leucht += balken([a, hals + d * kopf * 0.3], r, ['#ffb42a'], hilf=u, kappen=False)
    # Spitze: vier Flächen mit Widerhaken
    v = [b, hals + q * kopf * 0.36 - d * kopf * 0.16, hals - q * kopf * 0.36 - d * kopf * 0.16, hals + d * kopf * 0.14 + u * kopf * 0.16, hals + d * kopf * 0.14 - u * kopf * 0.16, hals + d * kopf * 0.02]
    m = [hals + q * s_ * kopf * 0.17 + d * kopf * 0.02 for s_ in (1, -1)]  # innere Falz: heißer Grat, orange Schneiden
    for s_, a_ in ((1, 1), (-1, 2)):
        for n_, gr in ((3, 1), (4, -1)):
            zw = m[0 if s_ > 0 else 1] + u * gr * kopf * 0.115
            for farb, fl, tn in ((['#ffda74', '#ffc23c'][(s_ * gr) > 0], [v[0], v[n_], zw], 1.0), ('#ff9a1e', [v[0], zw, v[a_]], 1.1 if gr > 0 else 0.85), ('#f0640f', [zw, v[n_], v[5], v[a_]], 0.9)):
                if (_nr(fl).dot(u) > 0) != (gr > 0):
                    fl = fl[::-1]
                o = Form(fl, [list(range(len(fl)))], farb, weich=1)
                o.toene = [tn]
                leucht.append(o)
    lang = (b - a).length
    for w in range(3):
        n = u * math.cos(w * TAU / 3 + 0.5) + q * math.sin(w * TAU / 3 + 0.5)
        p0, p1 = a + d * lang * 0.2, a - d * lang * 0.02
        seite = d.cross(n) * 0.012
        k += papier([p0, p0 - d * lang * 0.07 + n * r * 3.6, p1 - d * lang * 0.05 + n * r * 4.2, p1 + d * 0.02, (p0 + p1) / 2 + n * r * 2 + seite], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], fed if w else ELFENBEIN, ELFENBEIN if w else fed, 0.008, [1.1, 0.9, 1.0, 0.85], rand=False)


def _aussen(o):
    """Dreht Flächen eines geschlossenen, etwa sternförmigen Körpers nach außen."""
    m = sum(o.v, Vector((0, 0, 0))) / len(o.v)
    for i, q in enumerate(o.f):
        p = [o.v[j] for j in q]
        if _nr(p).dot(sum(p, Vector((0, 0, 0))) / len(p) - m) < 0:
            o.f[i] = list(reversed(q))


def sichelbogen(k, mitte, H, vor, breite, neig, c, kc, zug, reich=0, teil=(0.62, 1.22), flach_=0.95):
    """Aufrechter Riesenbogen aus zwei Sicheln mit Sporn am Griff. Gibt die Spitzen zurück."""
    o = Vector(mitte)
    quer = Vector((math.sin(neig), math.cos(neig), 0))
    dick = quer.cross(OZ)
    enden = []
    ganz = H
    for s in (-1, 1):
        H = ganz * teil[s > 0]  # wie beim Yumi sitzt der Griff tief, so bleibt der Teller frei
        p, r = [], []
        for u, w, b in ((0.05, 0.02, 0.55), (0.13, 0.0, 0.8), (0.2, 0.03, 1.35), (0.34, -0.01, 1.08), (0.5, -0.1, 0.94), (0.67, -0.25, 0.75), (0.83, -0.45, 0.5), (0.94, -0.6, 0.27), (1.0, -0.62, 0.03)):
            p.append(o + quer * s * u * H + (OZ - dick * 0.5) * w * vor)  # Ebene gekippt: auch von vorn ein Bogen
            r.append(breite * b)
        k += balken(p, r, c, kc, flach_, OZ, grat=0.16, kappen=False, glanz=0.6)
        for i in (4, 6):  # rote Wicklungen
            a, e = p[i].lerp(p[i + 1], 0.1), p[i].lerp(p[i + 1], 0.32)
            k += balken([a, e], [breite * (1.06, 0, 0.56)[i - 4], breite * (1.01, 0, 0.5)[i - 4]], KARMIN, None, flach_ * 1.02, OZ, kappen=False)
        # Sporn: überstehende Lage am Griff
        k += feder(o + quer * s * 0.36 * H - OZ * breite * 0.1, o + quer * s * 0.1 * H + OZ * breite * 2.3, breite * 0.62, dick, kc, c, bauch=0.4, knick=0.35, glanz=0.6)
        k += feder(o + quer * s * 0.36 * H - OZ * breite * 0.1, o + quer * s * 0.1 * H + OZ * breite * 2.3, breite * 0.62, -dick, kc, c, bauch=0.4, knick=0.35, glanz=0.6)
        if reich:
            k += balken([p[4] + OZ * breite * 0.5, p[4] + quer * s * H * 0.05 + OZ * breite * 1.3, p[4] + quer * s * H * 0.17 + OZ * breite * 1.7], [breite * 0.4, breite * 0.36, 0.002], c, kc, 0.4, OZ, kappen=False)
            k += wehen(shide(p[-2] - Vector((0, 0.0, 0)), 0.09), p[-2], 0.8)
        enden.append(p[-1])
    k += balken([o - quer * 0.07 * ganz, o, o + quer * 0.1 * ganz], [breite * 0.5, breite * 0.62, breite * 0.5], KARMIN, GOLD, 0.7, OZ, kappen=False)
    k += [stab([e, zug], 0.007, BEIN, n=3) for e in enden]


def bogen_turm(t, st, zw):
    k, g = t.kopf, t.kopfGlut
    if st < 2:
        h = 1.35 + st * 0.2
        rahmen(t, h, st, dick=0.92 + st * 0.08)
        A = 0.72 + st * 0.06
        zug = Vector((0.03, A, -0.13))
        m = Vector((0.03, A, 0.52))
        if st:  # Langbogen: maßlos hoch, golden
            sichelbogen(k, m, 1.16, 0.6, 0.135, 0.7, '#c47a24', GOLDH, zug, 1, (0.6, 1.25))
        else:  # Schützenstand: kurzer Reiterbogen, fast waagrecht gehalten
            sichelbogen(k, m, 0.74, 0.46, 0.115, 1.12, '#8a5230', '#e0a050', zug, 0, (0.95, 1.05), 0.75)
        pfeil_(k, g, zug - Vector((0, 0, 0.03)), (0.03, A, 1.14 + st * 0.34), 0.018 + st * 0.004, 0.28 + st * 0.1)
        sockel = 0.12
        k += [dreher([(0.32, -0.05), (0.41, 0.06), (0.37, 0.115), (0.02, sockel)], 8, NACHT if st else DUNKEL, dreh0=0.2)]
        schuetzin(k, g, zug - Vector((0, sockel, 0)), (0.0, A - sockel, 0.52), stufe=st, ort=(0, sockel, 0))
        fertig(t, st, kopfY=h + 0.06, muendung=h + 0.06 + A, dreht=True)
        return
    h = 1.6
    if zw == 'belagerung':
        (railgun if st > 2 else balliste)(t, h, st)
    else:
        (splitterkanone if st > 2 else dornen)(t, h, st)


def lafette(k, A):
    """Drehteller mit zwei gefalteten Wangen."""
    k.append(dreher([(0.3, -0.05), (0.33, 0.05), (0.2, 0.1), (0.13, 0.2)], 8, DUNKEL))
    for s in (-1, 1):
        k += balken([(s * 0.2, 0.04, -0.12), (s * 0.24, 0.24, -0.04), (s * 0.15, A - 0.14, 0.0), (s * 0.13, A - 0.04, 0.02)], [0.1, 0.075, 0.08, 0.05], MITTEL, GRAT, 0.5, OZ)
        k.append(siegel((s * 0.215, A - 0.17, 0.0), 0.07, (s, 0, 0)))


def kranichkopf(k, g, ko, gr):
    """Gefaltete Haube mit rotem Kamm; was vorn herauskommt, ist der Schnabel."""
    v = [ko + Vector(p) * gr for p in ((0, 0.13, -0.02), (-0.105, 0.03, -0.02), (0.105, 0.03, -0.02), (0, 0.05, 0.27), (-0.075, -0.07, 0.0), (0.075, -0.07, 0.0), (0, 0.06, -0.36), (-0.07, -0.02, -0.3), (0.07, -0.02, -0.3), (0, -0.09, 0.14))]
    k += papier(v, [[0, 1, 3], [0, 3, 2], [1, 4, 3], [2, 3, 5], [0, 6, 1], [0, 2, 6], [6, 7, 1], [6, 2, 8], [7, 4, 1], [8, 2, 5], [4, 9, 3], [5, 3, 9]], ELFENBEIN, KARMIN, 0.014, [0.95, 1.12, 0.84, 1.0, 1.05, 0.95, 0.88, 1.06, 0.8, 0.96, 0.8, 0.9], GOLD)
    k += feder(ko + Vector((0, 0.072, 0.17)) * gr, ko + Vector((0, 0.27, -0.24)) * gr, 0.06 * gr, (0, 1, 0.4), KARMIN, '#7a1c2c', bauch=0.4, knick=0.5, kc=GOLD)
    for s in (-1, 1):
        k.append(hu([ko + Vector((s * x, y, z)) * gr for x, y, z in ((0.05, 0.05, 0.14), (0.1, 0.045, 0.02), (0.075, 0.075, 0.05), (0.08, 0.018, 0.07), (0.1, 0.045, 0.07))], '#2a1a24'))
        g.append(hu([ko + Vector((s * x, y, z)) * gr for x, y, z in ((0.085, 0.052, 0.09), (0.103, 0.05, 0.05), (0.09, 0.062, 0.06), (0.095, 0.036, 0.07), (0.112, 0.05, 0.068))], '#ffd23c'))


def balliste(t, h, st):
    """Kranich-Balliste: weite Schwingen als Bogenarme, der Bolzen ist Hals und Schnabel."""
    k, g = t.kopf, t.kopfGlut
    rahmen(t, h, st, dick=1.15)
    A = 0.54
    lafette(k, A)
    # Rumpf: langer gefalteter Kiel mit goldener Schiene
    k += balken([(0, A - 0.12, -0.62), (0, A - 0.12, -0.3), (0, A - 0.13, 0.15), (0, A - 0.1, 0.55), (0, A - 0.06, 0.86)], [0.05, 0.1, 0.13, 0.1, 0.03], MITTEL, GOLD, 0.95, (0, 1, 0))
    for s in (-1, 1):
        k += balken([(s * 0.06, A - 0.03, -0.42), (s * 0.075, A - 0.02, 0.1), (s * 0.055, A - 0.02, 0.78)], [0.028, 0.032, 0.012], GOLD, hilf=(0, 1, 0), glanz=0.7)
    # Schwingen: Bogenarm, darunter gestaffelt Schwung- und Deckfedern
    span, n = 1.2, 7
    for s in (-1, 1):
        arm_ = [Vector((s * x * span, A + y, z)) for x, y, z in ((0.06, -0.06, 0.5), (0.22, 0.05, 0.6), (0.42, 0.17, 0.58), (0.62, 0.27, 0.44), (0.82, 0.33, 0.22), (1.0, 0.34, -0.08))]
        k += balken(arm_, [0.085, 0.115, 0.105, 0.08, 0.055, 0.004], '#c47a24', GOLDH, 0.6, (0, 0.2, 1), kappen=False, glanz=0.6)
        k += feder(arm_[1] - Vector((s * 0.1, 0.02, -0.02)), arm_[1] + Vector((s * 0.12, 0.1, 0.24)), 0.06, (0, 1, 0), GOLDH, '#c47a24', glanz=0.6)
        for lage_ in (0, 1):
            for i in range(n - lage_):
                u = (i + 0.35 + lage_ * 0.5) / n
                j = min(4, int(u * 5))
                a = arm_[j].lerp(arm_[j + 1], u * 5 - j)
                lang = (0.56 + 0.36 * math.sin(u * 2.7)) * (1, 0.5)[lage_]
                d = Vector((s * (0.05 + 0.95 * u * u), -0.42 + 0.5 * u, -0.9)).normalized()
                a = a + Vector((0, 0.03 * lage_ - 0.004 * i, 0))
                k += feder(a - d * 0.03, a + d * lang, (0.14, 0.12)[lage_], Vector((s * -0.35, 1, 0.1)), (ELFENBEIN, '#fff6e0')[lage_], KARMIN,
                           spitze=(NACHT, None)[lage_], bauch=0.66, knick=0.28, rand=lage_ == 0, kc=GOLD)
        k.append(stab([arm_[-1], (0, A + 0.03, -0.42)], 0.014, BEIN, n=3))
    # Schwanz: steiler Fächer hinten
    k += faecher((0, A - 0.1, -0.52), (1, 0, 0), (0, 0.75, -0.7), 0.05, 0.5, math.pi / 2 - 0.55, math.pi / 2 + 0.55, 3, 0.028, ELFENBEIN, KARMIN, saum=NACHT, zack=0.16, kc=GOLD)
    pfeil_(k, g, (0, A + 0.06, -0.42), (0, A + 0.1, 1.5), 0.032, 0.58)
    kranichkopf(k, g, Vector((0, A + 0.09, 0.82)), 1.1)
    fertig(t, st, kopfY=h + 0.06, muendung=h + 0.06 + A + 0.1, dreht=True)


def railgun(t, h, st):
    """Railgun: Kranich im Sturzflug. Der maßlos lange, offene Schnabel sind zwei Schienen, dazwischen steht die Ladung."""
    k, g = t.kopf, t.kopfGlut
    rahmen(t, h, st, dick=1.15)
    A = 0.6
    lafette(k, A)
    M = lage((0, A, 0), (-0.13, 0, 0))

    def p(x, y, z):
        return M @ Vector((x, y, z))
    auf = M.to_3x3() @ Vector((0, 1, 0))
    vor = M.to_3x3() @ OZ
    k += balken([p(0, -0.02, -0.72), p(0, -0.02, -0.4), p(0, -0.03, 0.1), p(0, -0.03, 0.42)], [0.06, 0.15, 0.18, 0.12], NACHT, GOLD, 0.9, auf)
    # Schienen: hohe schmale Klingen links und rechts, vorn wie ein Schnabel nach außen geschwungen
    for s in (-1, 1):
        k += balken([p(s * 0.08, 0, 0.2), p(s * 0.17, 0, 0.55), p(s * 0.16, 0, 1.2), p(s * 0.17, 0.0, 1.75), p(s * 0.27, 0.03, 2.2)], [0.08, 0.12, 0.1, 0.11, 0.004], '#d8902c', GOLDH, 0.5, auf, grat=0.24, kappen=False, glanz=0.7)
    # Spulen: drei schmale Kragen, nach vorn kleiner
    R = M @ lage((0, 0, 0), (math.pi / 2, 0, 0))
    for z, r in ((0.78, 0.27), (1.12, 0.24), (1.46, 0.21)):
        k.append(dreher([(r * 0.86, z - 0.03), (r, z - 0.03), (r * 1.07, z), (r, z + 0.03), (r * 0.86, z + 0.03), (r * 0.86, z - 0.03)], 8, KARMIN, R, (1.12, 0.88), math.pi / 8))
    # Ladung: heißer Strahl, vorn ein vierzackiger Stern
    g += balken([p(0, 0.02, 0.3), p(0, 0.02, 0.8), p(0, 0.02, 1.6), p(0, 0.02, 2.0)], [0.07, 0.1, 0.08, 0.02], ['#ffb42a', '#ffd452', '#fff0b0'], platt=0.95, hilf=auf, kappen=False)
    o = p(0, 0.02, 2.0)
    e1, e2 = auf, Vector((1, 0, 0))
    ecken = [o + (e1 * math.cos(i * TAU / 8) + e2 * math.sin(i * TAU / 8)) * (0.23 if i % 4 == 0 else 0.17 if i % 2 == 0 else 0.06) for i in range(8)]
    f = Form(ecken + [o + vor * 0.2, o - vor * 0.12], [q for i in range(8) for q in ([(i + 1) % 8, i, 8], [i, (i + 1) % 8, 9])], '#ffe894', weich=1)
    _aussen(f)
    f.toene = [1.1, 0.85, 0.9, 1.0] * 4
    g.append(f)
    # Angelegte Schwingen: fünf lange Federn je Seite, wie ein Pfeilheck
    for s in (-1, 1):
        for i in range(5):
            u = i / 4
            a = p(s * (0.12 + 0.03 * i), 0.06 + 0.02 * i, 0.3 - 0.12 * i)
            d = (M.to_3x3() @ Vector((s * (0.95 - 0.62 * u), 0.34 + 0.12 * u, -0.72 - 0.4 * u))).normalized()
            k += feder(a, a + d * (1.12 - 0.16 * u), 0.125, Vector((s * -0.45, 1, 0)), ELFENBEIN, KARMIN, spitze=NACHT, bauch=0.62, knick=0.3, kc=GOLD)
        k += balken([p(s * 0.1, 0.06, 0.4), p(s * 0.3, 0.16, 0.22), p(s * 0.62, 0.3, -0.12), p(s * 0.82, 0.37, -0.36)], [0.06, 0.085, 0.06, 0.004], '#c47a24', GOLDH, 0.6, auf, kappen=False, glanz=0.6)
        g.append(kristall_k(0.05, 0.24, '#ffe27a', p(s * 0.17, -0.02, -0.25)))
    k += feder(p(0, 0.08, -0.35), p(0, 0.62, -1.0), 0.12, (1, 0, 0), KARMIN, '#7a1c2c', spitze=NACHT, bauch=0.6, knick=0.3, kc=GOLD)
    kranichkopf(k, g, p(0, 0.13, 0.36), 1.45)
    fertig(t, st, kopfY=h + 0.06, muendung=h + 0.06 + A + 0.26, dreht=True)


BEINE = [(0.64, 0.5, 0.04), (0.47, 0.36, 0.16), (0.31, 0.235, 0.34), (0.215, 0.165, 0.5), (0.155, 0.12, 0.68), (0.165, 0.125, 0.83), (0.27, 0.235, 0.94)]


def ranke(liste, sx, sz, h, c, start=0.0, n=16, dorn=ROT):
    """Dornenranke, windet sich um ein Bein nach oben."""
    p, aus = [], []
    for i in range(n):
        u = i / (n - 1) * (len(BEINE) - 1.001)
        k = int(u)
        x, z, y = (a + (b - a) * (u - k) for a, b in zip(BEINE[k], BEINE[k + 1]))
        w = start + i * 1.05
        d = Vector((math.cos(w), 0.15, math.sin(w)))
        p.append(Vector((sx * x, y * h, sz * z)) + d * (0.105 - 0.03 * i / n))
        aus.append(d)
    liste += balken(p, [0.03 - 0.016 * i / n for i in range(n)], c, seiten=3, hilf=(0, 1, 0))
    for i in range(1, n - 1):
        if i % 3:
            liste.append(zacke(p[i], p[i] + aus[i] * 0.12 + Vector((0, 0.05, 0)), 0.026, dorn, n=3))
        else:
            q = Vector((-aus[i].z, 0.4, aus[i].x))
            liste += feder(p[i], p[i] + aus[i] * 0.13 + q * 0.07, 0.04, (0, 1, 0), '#8a9a3c', c, rand=False)


def dornen(t, h, st):
    """Dornenfächer: Papierfächer, dessen Rippen Bolzen sind, darüber ein Pfauenrad und die gefaltete Rose."""
    k, g = t.kopf, t.kopfGlut
    GR, GRD, GRH = '#6f7c30', '#434d22', '#a8b04a'
    rahmen(t, h, st, tuch='#7d8a34', tuch2='#4a5424', dick=1.12, c='#6a4030', kc='#b8924c')
    for i, (sx, sz) in enumerate(((1, 1), (-1, -1), (-1, 1), (1, -1))[:2]):
        ranke(t.basis, sx, sz, h, '#5a6a2c', i * 1.7)
    k.append(dreher([(0.28, -0.05), (0.3, 0.05), (0.17, 0.12), (0.12, 0.3), (0.2, 0.42), (0.22, 0.5)], 8, DUNKEL))
    k += balken([(0, 0.46, -0.3), (0, 0.44, 0.0), (0, 0.5, 0.26)], [0.1, 0.17, 0.09], WEIN, GOLD, 1.1, (0, 1, 0))
    # Fächer mit Bolzen als Rippen
    for lage_ in (0,):
        n = 7 if not lage_ else 5
        weit = 0.95 if not lage_ else 0.62
        o = Vector((0, 0.46 + lage_ * 0.2, -0.02))
        kipp = 0.2 + lage_ * 0.2
        y = Vector((0, math.sin(kipp), math.cos(kipp)))
        x = Vector((-1, 0, 0))
        r1 = 0.76
        k += faecher(o, x, y, 0.12, r1, math.pi / 2 - weit, math.pi / 2 + weit, n - 1, 0.045, GR if not lage_ else GRH, WEIN, saum=KARMIN, breit=0.78, wechsel=GRH if not lage_ else GR, kc=GOLD)
        for i in range(n):
            w = math.pi / 2 - weit + 2 * weit * i / (n - 1)
            d = x * math.cos(w) + y * math.sin(w)
            hoch = y.cross(x) * -1
            a, lang = o + hoch * 0.03, r1 * (1.42 - 0.12 * abs(i - (n - 1) / 2) / n * 3)
            k += balken([a + d * 0.1, a + d * (lang - 0.07)], [0.026, 0.018], '#8a5238', hilf=hoch, kappen=False)
            b = a + d * lang
            q = d.cross(hoch)
            v = [b + d * 0.12, b + q * 0.075 - d * 0.16, b - q * 0.075 - d * 0.16, b - d * 0.1 + hoch * 0.035, b - d * 0.1 - hoch * 0.035]
            f = Form(v, [[0, 3, 1], [0, 2, 3], [0, 1, 4], [0, 4, 2], [1, 3, 4], [2, 4, 3]], '#ff5a34' if i % 2 else '#ff8a3c', weich=1)
            _aussen(f)
            f.toene = [1.15, 0.85, 0.8, 0.95, 0.7, 0.7]
            g.append(f)
    # Pfauenrad
    o, r = Vector((0, 0.5, -0.26)), 0.84
    y = Vector((0, 0.94, -0.34))
    m = 9
    ab, bis = 0.02, math.pi - 0.02
    k += faecher(o, (1, 0, 0), y, 0.12, r, ab, bis, m, 0.05, GRD, '#a03040', saum=GRH, zack=0.1, wechsel=GR, kc=GOLD)
    z = Vector((1, 0, 0)).cross(y.normalized())
    for i in range(m + 1):  # Dornen als Rippen des Rads
        w = ab + (bis - ab) * i / m
        d = Vector((1, 0, 0)) * math.cos(w) + y.normalized() * math.sin(w)
        k += feder(o + d * r * 0.55 + z * 0.06, o + d * r * (1.32 if i % 2 == 0 else 1.18) + z * 0.05, 0.062, z, KARMIN, WEIN, bauch=0.3, knick=0.5, spitze='#e8604a')
    # Rose
    rose(k, (0, 0.56, -0.1), 0.24, 0.7)
    fertig(t, st, kopfY=h + 0.06, muendung=h + 0.62, dreht=True)


def splitterkanone(t, h, st):
    """Splitterkanone: Distelblüte mit sechs Dornenläufen, obenauf steht der Splitterfächer als Magazin."""
    k, g = t.kopf, t.kopfGlut
    GR, GRD, GRH = '#6f7c30', '#434d22', '#a8b04a'
    rahmen(t, h, st, tuch='#7d8a34', tuch2='#4a5424', dick=1.12, c='#6a4030', kc='#b8924c')
    for i, (sx, sz) in enumerate(((1, 1), (-1, -1))):
        ranke(t.basis, sx, sz, h, '#5a6a2c', i * 1.7)
    A = 0.8
    lafette(k, A)
    M = lage((0, A, 0), (math.pi / 2 - 0.12, 0, 0))
    R = M.to_3x3()
    vorn, oben = R @ Vector((0, 1, 0)), R @ Vector((0, 0, -1))

    def p(r, w, y):
        return M @ Vector(polar(r, w, y))
    # Trommel mit goldenen Reifen
    k += [dreher([(0.03, -0.72), (0.17, -0.6), (0.26, -0.4)], 8, WEIN, M), dreher([(0.26, -0.4), (0.31, -0.38), (0.31, -0.3), (0.26, -0.28)], 8, GOLD, M, glanz=0.8),
          faltrohr([(0.26, -0.28), (0.3, -0.14), (0.25, 0.0), (0.28, 0.12)], 8, GRD, M), dreher([(0.28, 0.12), (0.2, 0.2), (0.12, 0.2)], 8, WEIN, M)]
    # Hüllblätter nach hinten
    for i in range(6):
        w = (i + 0.5) / 6 * TAU
        k += feder(p(0.24, w, 0.04), p(0.5, w, -0.52), 0.13, R @ Vector(polar(1, w)), GR if i % 2 else GRH, GRD, bauch=0.4, knick=0.35, kc=GOLD)
    # Blüte: zwei Kränze, weit offen
    for n, vers, r1, y1, br, c, c2 in ((8, 0.0, 0.64, 0.3, 0.17, '#8e2030', '#5a1626'), (8, 0.5, 0.52, 0.46, 0.14, KARMIN, '#e8604a')):
        for i in range(n):
            w = (i + vers) / n * TAU
            k += feder(p(0.14, w, 0.1), p(r1, w, y1), br, R @ (Vector(polar(-0.4, w)) + Vector((0, 1, 0))), c, c2, bauch=0.62, knick=-0.3, kc='#ff9a7a')
    # Läufe mit glühenden Dornen
    for i in range(6):
        w = i / 6 * TAU + TAU / 12
        k += balken([p(0.13, w, 0.1), p(0.17, w, 0.5), p(0.17, w, 1.0)], [0.06, 0.062, 0.052], '#7a4634', GRAT, 1.0, R @ Vector(polar(1, w)), seiten=3, kappen=False)
        q = R @ Vector(polar(1, w))
        s_ = q.cross(vorn)
        b = p(0.17, w, 1.0)
        f = Form([b + vorn * 0.36, b + q * 0.085 - vorn * 0.03, b - q * 0.06 + s_ * 0.08 - vorn * 0.03, b - q * 0.06 - s_ * 0.08 - vorn * 0.03], [[0, 1, 2], [0, 2, 3], [0, 3, 1], [1, 3, 2]], '#ff5a34' if i % 2 else '#ff8a3c', weich=1)
        _aussen(f)
        f.toene = [1.1, 0.85, 1.0, 0.6]
        g.append(f)
    for y, r in ((0.58, 0.25), (0.92, 0.25)):
        k.append(dreher([(r * 0.8, y - 0.03), (r, y - 0.03), (r * 1.06, y), (r, y + 0.03), (r * 0.8, y + 0.03)], 12, GOLD, M, glanz=0.8))
    g += balken([p(0, 0, 0.2), p(0, 0, 0.7), p(0, 0, 1.05)], [0.07, 0.08, 0.004], ['#ffb03c', '#ff7a2c'], hilf=oben, kappen=False)
    # Magazin: aufrechter Fächer längs, Splitter als Rippen; so liest er sich von der Seite
    o, r, m, ab, bis = M @ Vector((0, -0.22, -0.18)), 0.74, 8, 0.42, 2.95
    k += faecher(o, vorn, oben, 0.1, r, ab, bis, m, 0.045, GR, GR, saum=KARMIN, breit=0.8, wechsel=GRH, kc=GOLD)
    z = vorn.cross(oben)
    for i in range(m + 1):
        w = ab + (bis - ab) * i / m
        d = vorn * math.cos(w) + oben * math.sin(w)
        for s in (-1, 1):
            k += feder(o + d * r * 0.62 + z * s * 0.035, o + d * r * (1.36 if i % 2 == 0 else 1.2), 0.07, z * s, '#e8604a' if i % 2 else KARMIN, bauch=0.35, knick=0.45, rand=False)
    fertig(t, st, kopfY=h + 0.06, muendung=h + 0.06 + A + 0.12, dreht=True)


def rose(liste, ort, r, kipp=0.0):
    """Gefaltete Rose: drei gegeneinander verdrehte Blattkränze."""
    o, dm = Vector((0, 0, 0)), lage(ort, (kipp, 0, 0))
    for lage_, (n, rr, ho, c) in enumerate(((5, 1.0, 0.25, '#8e2030'), (5, 0.72, 0.62, KARMIN), (3, 0.4, 0.86, '#e05444'))):
        for i in range(n):
            w = i / n * TAU + lage_ * 0.6
            a, b = Vector(polar(1, w)), Vector(polar(1, w + TAU / n * 1.15))
            v = [o + Vector((0, 0, 0)), o + a * r * rr + Vector((0, r * ho, 0)), o + (a + b).normalized() * r * rr * 1.12 + Vector((0, r * (ho + 0.18), 0)), o + b * r * rr * 0.86 + Vector((0, r * ho, 0))]
            liste += papier([dm @ p for p in v], [[0, 2, 1], [0, 3, 2]], c, '#e8705c', 0.01, [1.1, 0.88], '#ffb0a0')


# ---------- Feuerturm ----------
HEISS = ['#ffe894', '#ffd452', '#ffb42c', '#ff8c1c', '#ff6016', '#f03a12']


def zunge(leucht, punkte, breiten, ab=0, platt=0.45, hilf=(1, 0, 0)):
    """Gefaltete Flammenzunge, je Abschnitt eine Papierfarbe von heiß nach rot."""
    n = len(punkte) - 1
    leucht += balken(punkte, breiten, [HEISS[min(5, ab + round(i * (5 - ab) / max(1, n - 1)))] for i in range(n)], platt=platt, hilf=hilf, kappen=False)


def feuer(ziel, ort, H, B, reich):
    """Große S-Flamme mit Nebenzungen und losen Funken."""
    o, leucht = Vector(ort), []

    def z(p, r, ab, platt=0.5, w=0.0):
        c, s = math.cos(w), math.sin(w)
        zunge(leucht, [o + Vector((x * B * c + zz * B * s, y * H, -x * B * s + zz * B * c)) for x, y, zz in p], [q * B for q in r], ab, platt, (c, 0, -s))
    z([(0, -0.04, 0), (0.12, 0.12, 0), (0.12, 0.3, 0), (-0.14, 0.52, 0), (-0.2, 0.7, 0), (0.08, 0.92, 0), (0.24, 1.1, 0), (0.2, 1.26, 0), (-0.02, 1.4, 0)], [0.4, 0.52, 0.5, 0.42, 0.33, 0.25, 0.16, 0.08, 0.002], 1)
    z([(-0.36, -0.04, 0.05), (-0.66, 0.1, 0.08), (-0.78, 0.26, 0.05), (-0.62, 0.44, 0), (-0.66, 0.58, 0), (-0.88, 0.74, 0)], [0.2, 0.26, 0.2, 0.14, 0.085, 0.002], 2)
    z([(0.4, -0.04, 0), (0.72, 0.1, 0), (0.82, 0.26, 0), (0.66, 0.44, 0), (0.66, 0.6, 0), (0.84, 0.76, 0), (0.78, 0.92, 0)], [0.2, 0.26, 0.23, 0.17, 0.13, 0.07, 0.002], 2)
    z([(-0.02, 0.5, 0.02), (-0.4, 0.66, 0.02), (-0.5, 0.84, 0), (-0.36, 1.0, 0)], [0.1, 0.13, 0.08, 0.002], 4)
    for w, g in ((math.pi / 2, 1.0), (-math.pi / 2, 0.82)):  # vorn und hinten
        z([(0.4, -0.04, 0), (0.66, 0.1, 0), (0.7, 0.24 * g, 0), (0.5, 0.42 * g, 0), (0.52, 0.56 * g, 0), (0.68, 0.7 * g, 0)], [0.2, 0.25, 0.2, 0.13, 0.08, 0.002], 2, 0.6, w)
    # heller Kern, dicker als breit: schaut vorn und hinten heraus
    z([(0.02, -0.04, 0), (0.1, 0.14, 0), (0.09, 0.3, 0), (-0.1, 0.5, 0), (-0.14, 0.68, 0), (0.02, 0.84, 0)], [0.2, 0.25, 0.22, 0.15, 0.08, 0.002], 0, 1.5)
    if reich:
        for i in range(5):
            w = i * 2.4 + 0.5
            z([(0.52, -0.04, 0), (0.72, 0.1, 0), (0.7, 0.22, 0), (0.82, 0.36 + 0.05 * (i % 2), 0)], [0.14, 0.17, 0.1, 0.002], 3, 0.6, w)
    for i in range(2 + reich * 2):  # lose Papierfunken
        w = i * 1.9 + 0.6
        p = o + Vector((math.cos(w) * B * (0.5 + 0.1 * i), H * (0.95 + 0.14 * (i % 3)), math.sin(w) * B * 0.45))
        leucht += feder(p, p + Vector((0.05 * (-1) ** i, 0.17, 0.02)) * H, 0.035 * H, (0.3, 0, 1), HEISS[2 + i % 3], HEISS[4], rand=False)
    ziel += wehen(leucht, o, 0.9, H * 1.5)


def lotosschale(k, leucht, y, r, reich):
    """Feuerschale als Lotos: gefalzte Blätter in versetzten Reihen, innen Glut."""
    n = 8
    k.append(dreher([(0.17, y - 0.02), (0.2, y + 0.04), (0.12, y + 0.09), (0.14, y + 0.14), (r * 0.62, y + 0.2), (r * 0.9, y + 0.36), (r * 0.8, y + 0.35), (r * 0.5, y + 0.28), (0.02, y + 0.27)], n, '#6a3030', dreh0=math.pi / n))
    reihen = [(0.0, 0.42, 1.24, 0.13, 0.46, '#8a3430', '#e0913a', 0.98), (0.5, 0.34, 1.02, 0.17, 0.53, '#a8432e', '#f0b04a', 1.0)]
    if reich:
        reihen.insert(0, (0.5, 0.36, 1.42, 0.1, 0.3, '#5e2834', '#c8762e', 1.04))
    for vers, ri, ra, y0, y1, c, c2, w_ in reihen:
        for i in range(n):
            w = (i + vers) / n * TAU
            aus, quer = Vector(polar(1, w)), Vector(polar(1, w + TAU / 4))
            br = math.tan(math.pi / n) * r * w_
            a, m = aus * r * ri + Vector((0, y + y0 - 0.02, 0)), aus * r * 0.88 + Vector((0, y + y0 + (y1 - y0) * 0.42, 0))
            sp = aus * r * ra + Vector((0, y + y1, 0))
            rm = aus * r * 1.0 + Vector((0, y + y0 + (y1 - y0) * 0.3, 0))
            v = [a - quer * br * 0.45, a + quer * br * 0.45, m - quer * br, m + quer * br, sp, rm]
            k += papier(v, [[0, 5, 1], [0, 2, 5], [1, 5, 3], [2, 4, 5], [5, 4, 3]], c, c2, 0.016, [0.95, 1.1, 0.84, 1.16, 0.88], GOLD if reich else '#d89048', glanz=0.25)
    glut_ = faltrohr([(r * 0.8, y + 0.35), (r * 0.5, y + 0.42), (0.03, y + 0.47)], n, '#ff7a1e', dreh0=0.2)
    leucht.append(glut_)
    for i in range(7):  # Kohlen
        w = i * 0.9
        k.append(brocken(0.055, '#3a2028', polar(r * 0.66, w, y + 0.4), n=8, rau=0.2, weich=1))
        k[-1].toene = [1.0] * len(k[-1].f)


def feuer_turm(t, st, zw):
    k, g = t.kopf, t.kopfGlut
    if st < 2:
        h = 1.3 + st * 0.22
        rahmen(t, h, st, tuch='#a64a9c', tuch2='#6e2f78', dick=0.95 + st * 0.08)
        if not st:
            glutmagier(t, h, st)
            return
        lotosschale(k, g, 0.03, 0.72, 1)
        feuer(g, (0, 0.42, 0), 1.24, 0.64, 1)
        fertig(t, st, kopfY=h + 0.05, muendung=h + 0.9, kreist=0.8)
        return
    if zw == 'bombe':
        (atomwerfer if st > 2 else drachenkanone)(t, 1.55, st)
    else:
        (sonne if st > 2 else flammenwerfer)(t, 1.55, st)


def drachenkanone(t, h, st):
    """Höllenmörser: gedrungener Drache, der das Maul in den Himmel reißt; von oben sieht man direkt in die Glut."""
    k, g = t.kopf, t.kopfGlut
    rahmen(t, h, st, dick=1.25, breit=1.08)
    d = 1.06
    M = lage((0, 0.68, -0.02), (math.pi / 2 - 0.92, 0, 0), (1.16, 0.74, 1.16))  # kurz, dick, steil
    n = 10
    # Lafette
    k.append(dreher([(0.36, -0.05), (0.4, 0.06), (0.26, 0.12), (0.2, 0.22)], 8, DUNKEL))
    ax = 0.68
    for s in (-1, 1):
        x = 0.39 * d
        k += balken([(s * 0.2, 0.08, -0.02), (s * (x + 0.05), 0.24, -0.08), (s * (x + 0.05), ax * 0.8, -0.04), (s * (x + 0.02), ax + 0.12, 0.02)], [0.16, 0.14, 0.12, 0.06], MITTEL, GRAT, 0.42, OZ)
        k += balken([(s * (x + 0.05), 0.24, -0.1), (s * (x + 0.1), 0.42, -0.34), (s * (x + 0.02), 0.72, -0.5)], [0.07, 0.055, 0.003], MITTEL, GRAT, 0.6, OZ, kappen=False)
        k.append(siegel((s * (x + 0.105), ax, 0.0), 0.12, (s, 0, 0)))
    # Rohr: Yoshimura-Rauten in der Mitte, glatte Zonen als Ruhe
    P = '#84505a'
    k += [dreher([(0.02, -0.66 * d), (0.17 * d, -0.6 * d), (0.27 * d, -0.46 * d), (0.29 * d, -0.34 * d)], n, NACHT, M),
          dreher([(0.29 * d, -0.34 * d), (0.335 * d, -0.32 * d), (0.335 * d, -0.24 * d), (0.27 * d, -0.22 * d)], n, GOLD, M, glanz=0.8),
          faltrohr([(0.27 * d, -0.22 * d), (0.3 * d, -0.1 * d), (0.265 * d, 0.02 * d), (0.3 * d, 0.14 * d), (0.27 * d, 0.26 * d)], n, P, M),
          dreher([(0.27 * d, 0.26 * d), (0.335 * d, 0.28 * d), (0.34 * d, 0.36 * d), (0.29 * d, 0.38 * d)], n, GOLD, M, glanz=0.8),
          dreher([(0.29 * d, 0.38 * d), (0.36 * d, 0.62 * d), (0.45 * d, 0.8 * d)], n, '#5e3e50', M),
          dreher([(0.45 * d, 0.8 * d), (0.52 * d, 0.83 * d), (0.52 * d, 0.92 * d), (0.45 * d, 0.95 * d), (0.4 * d, 0.92 * d)], n, GOLD, M, glanz=0.9),
          dreher([(0.4 * d, 0.92 * d), (0.35 * d, 0.76 * d)], n, '#7a2a20', M)]
    k.append(dreher([(0.455 * d, 0.952 * d), (0.485 * d, 0.965 * d), (0.5 * d, 0.925 * d)], n, '#a8522a', M, glanz=0.5))
    for i in range(n):  # Fangzähne, oben und unten die großen
        w = (i + 0.5) / n * TAU
        lang = 0.1 + 0.13 * abs(math.sin(w)) ** 3
        a = M @ Vector(polar(0.425 * d, w, 0.93 * d))
        k += feder(a, M @ Vector(polar((0.41 - lang) * d, w, (0.95 + lang * 0.25) * d)), 0.05 * d, M.to_3x3() @ Vector((0, 1, 0)), ELFENBEIN, '#c8a070', bauch=0.2, knick=0.6)
    g += [dreher([(0.35 * d, 0.78 * d), (0.29 * d, 0.6 * d)], n, '#ff6a14', M), dreher([(0.29 * d, 0.6 * d), (0.17 * d, 0.46 * d)], n, '#ffa624', M), dreher([(0.17 * d, 0.46 * d), (0.004, 0.42 * d)], n, '#ffdc84', M)]
    # Kiemenkranz: nach hinten angelegte, gefaltete Schuppen hinter dem Goldring
    for vers, y0, y1, ra, br, c, c2 in ((0.0, 0.8, 0.36, 0.56, 0.15, '#5e3e50', KARMIN), (0.5, 0.58, 0.12, 0.52, 0.13, '#8c2430', '#d8662c')):
        for i in range(n):
            w = (i + vers) / n * TAU
            a, e = M @ Vector(polar((0.43 if y0 > 0.7 else 0.35) * d, w, y0 * d)), M @ Vector(polar(ra * d, w, y1 * d))
            k += feder(a, e, br * d, M.to_3x3() @ Vector(polar(1, w)), c, c2, bauch=0.4, knick=0.25, kc=GOLD, dicke=0.014)
    # Hörner, Brauen und Augen machen den Drachen
    for s in (-1, 1):
        p = [Vector((s * x, y_, z_)) * d for x, y_, z_ in ((0.3, 0.72, -0.34), (0.4, 0.6, -0.52), (0.52, 0.36, -0.66), (0.56, 0.08, -0.68), (0.5, -0.14, -0.8))]
        k += balken([M @ q for q in p], [0.085 * d, 0.08 * d, 0.06 * d, 0.038 * d, 0.002], ['#7a4a3a', '#a8683c', '#d8963c', GOLDH], '#ffe09a', 0.8, (0, 1, 0), kappen=False, glanz=0.5)
        k += feder(M @ (Vector((s * 0.12, 0.86, -0.5)) * d), M @ (Vector((s * 0.52, 0.56, -0.44)) * d), 0.075 * d, M.to_3x3() @ Vector((s * 0.4, 0.2, -1)), GOLD, '#a8622a', bauch=0.4, knick=0.5, glanz=0.6)
        g.append(hu([M @ (Vector((s * x, y_, z_)) * d) for x, y_, z_ in ((0.2, 0.7, -0.43), (0.42, 0.52, -0.36), (0.32, 0.56, -0.45), (0.33, 0.66, -0.4), (0.3, 0.6, -0.3))], '#ffd23c'))
        # Barteln: dünne wehende Papierstreifen
        q0 = M @ (Vector((s * 0.47, 0.84, 0.18)) * d)
        k += wehen(band([q0, q0 + Vector((s * 0.12, -0.08, -0.1)), q0 + Vector((s * 0.15, -0.22, -0.2)), q0 + Vector((s * 0.26, -0.3, -0.3)), q0 + Vector((s * 0.26, -0.42, -0.42))], [0.02, 0.035, 0.04, 0.035, 0.02], (s * 0.3, 0.6, 0.6), KARMIN, GOLD, schwanz=0.08), q0, 0.7)
    # Drachenschweif am Verschluss
    for i in range(6):
        w = i / (6) * TAU + 0.3
        a, b = M @ Vector(polar(0.24 * d, w, -0.42 * d)), M @ Vector(polar(0.42 * d, w + 0.35, (-0.86 - 0.12 * (i % 2)) * d))
        b.y = max(b.y, 0.27)  # bleibt beim Drehen über den Tellerecken
        k += feder(a, b, 0.1 * d, a - M @ Vector((0, -0.42 * d, 0)), NACHT if i % 2 else '#7a4038', KARMIN, bauch=0.35, knick=0.4, kc=GRAT)
    # Rückenkamm
    for i in range(3):
        y = (-0.16 + i * 0.13) * d
        k += feder(M @ Vector((0, y - 0.08 * d, -0.27 * d)), M @ Vector((0, y - 0.17 * d, -(0.5 - 0.03 * i) * d)), 0.05 * d, (1, 0, 0), KARMIN, '#e0702c', bauch=0.4, knick=0.6)
    # Wimpel am Mast
    f = M @ Vector((0, -0.44 * d, -0.24 * d))
    k += balken([f, f + Vector((-0.02, 0.5, -0.05)), f + Vector((-0.05, 0.86 * d, -0.12))], [0.034, 0.028, 0.02], '#7a4a3a')
    s_ = f + Vector((-0.05, 0.84 * d, -0.12))
    k += wehen(band([s_, s_ + Vector((-0.14, 0.02, -0.04)), s_ + Vector((-0.27, -0.05, 0.0)), s_ + Vector((-0.4, 0.0, -0.06)), s_ + Vector((-0.52, -0.04, -0.04))], [0.09, 0.085, 0.075, 0.065, 0.05], (0, 1, 0), KARMIN, '#7a1c2c', schwanz=0.1), s_, 1.0)
    k.append(siegel(s_ + Vector((0, 0.09, 0)), 0.05))
    fertig(t, st, kopfY=h + 0.06, muendung=h + 0.06 + ax + 0.6, dreht=True)


def glutmagier(t, h, st):
    """Kleiner Magier mit spitzem Papierhut stemmt eine Flamme, größer als er selbst."""
    k, g = t.kopf, t.kopfGlut
    T = 0.4  # Drehpunkt in Brusthöhe, dort glimmen im Spiel die Funken
    kleid, dunkel = '#8a3c86', '#4e2358'
    k.append(dreher([(0.3, -0.05), (0.34, 0.05), (0.27, 0.1), (0.02, 0.12)], 8, DUNKEL, dreh0=0.2))
    k += faecher((0, 0.24, 0), (1, 0, 0), (0, 0, 1), 0.1, 0.27, 0, TAU, 8, 0.03, kleid, dunkel, saum=GOLD, zack=0.1, breit=0.8)
    k += [dreher([(0.26, 0.1), (0.17, 0.24), (0.085, 0.38), (0.13, 0.52), (0.05, 0.6)], 8, kleid, toene=(1.12, 0.86)), seil(0.385, 0.1, 0.1, 0.022, GOLD, 10)]
    k += papier([(-0.045, 0.37, 0.095), (0.045, 0.37, 0.095), (0.07, 0.14, 0.26), (0, 0.08, 0.29), (-0.07, 0.14, 0.26)], [[0, 4, 3], [0, 3, 1], [1, 3, 2]], GOLDH, dunkel, 0.012, [1.05, 0.9, 1.1])
    kp = Vector((0, 0.68, 0.03))
    k.append(hu([kp + Vector(p) for p in ((0, 0.06, 0.08), (-0.07, 0.04, 0.05), (0.07, 0.04, 0.05), (-0.07, -0.02, 0.05), (0.07, -0.02, 0.05), (0, -0.1, 0.07), (0, 0.0, 0.1), (0, 0, -0.07), (0, -0.09, -0.02))], HAUT))
    k.append(hu([kp + Vector(p) for p in ((0, 0.02, 0.1), (-0.018, -0.03, 0.09), (0.018, -0.03, 0.09), (0, -0.03, 0.13))], '#f0b898'))
    for s in (-1, 1):
        g.append(hu([kp + Vector((s * x, y, z)) for x, y, z in ((0.016, 0.01, 0.1), (0.056, 0.026, 0.078), (0.04, 0.004, 0.09), (0.036, 0.014, 0.075))], SONNE))
    # Hut: breite Krempe, geknickter Zipfel nach hinten; darunter bleibt Platz für die Arme
    k += faecher(kp + Vector((0, 0.06, 0)), (1, 0, 0), (0, 0.4, 1), 0.07, 0.24, 0, TAU, 7, 0.018, kleid, dunkel, zack=0.12, kc=GOLD)
    k += balken([kp + Vector(p) for p in ((0, 0.05, 0), (0, 0.17, -0.05), (0.02, 0.24, -0.16), (0.04, 0.2, -0.28))], [0.105, 0.068, 0.04, 0.002], kleid, GOLD, 1.0, (1, 0, 0), kappen=False)
    # Arme mit weiten Ärmeln zur Glutschale
    for s in (-1, 1):
        k += balken([(s * 0.1, 0.52, 0.0), (s * 0.29, 0.62, 0.03), (s * 0.3, 0.8, 0.03)], [0.05, 0.06, 0.085], kleid, GOLD, hilf=OZ)
        k += balken([(s * 0.3, 0.74, 0.03), (s * 0.235, 0.985, 0.03)], [0.036, 0.03], HAUT, hilf=OZ, kappen=False)
        kleine_hand(k, (s * 0.23, 0.98, 0.03), (-s * 0.35, 1, 0), (-s, 0, 0), 0.09)
    k.append(dreher([(0.05, 0.96), (0.28, 0.99), (0.46, 1.12), (0.42, 1.12), (0.0, 1.03)], 8, NACHT, lage((0, 0, 0.03))))
    k.append(dreher([(0.455, 1.105), (0.49, 1.135), (0.41, 1.135)], 8, GOLD, lage((0, 0, 0.03)), glanz=0.8))
    feuer(g, (0, 1.12, 0.03), 0.86, 0.45, 0)
    for o in k + g:
        o.v = [p - Vector((0, T, 0)) for p in o.v]
    fertig(t, st, kopfY=h + 0.06 + T, muendung=h + 0.06 + 1.4, dreht=True)


def kleeblatt(k, g, ort, vor, r, oben=(0, 1, 0)):
    """Strahlenzeichen: dunkle Scheibe mit Goldrand, darauf drei glühende Blätter und der Kern."""
    o, z = Vector(ort), Vector(vor).normalized()
    y = Vector(oben)
    y = (y - z * y.dot(z)).normalized()
    x = y.cross(z)

    def q(rr, w, d):
        return o + (x * math.cos(w) + y * math.sin(w)) * rr + z * d
    n = 12
    f = Form([q(r, i / n * TAU, -0.1) for i in range(n)] + [q(r * 1.08, i / n * TAU, 0) for i in range(n)] + [q(r * 0.96, i / n * TAU, 0.03) for i in range(n)], [[i + j * n, (i + 1) % n + j * n, (i + 1) % n + (j + 1) * n, i + (j + 1) * n] for j in (0, 1) for i in range(n)], GOLD, weich=1, glanz=0.8)
    f.toene = [1.1, 0.9] * n
    k.append(f)
    f = Form([q(r * 0.96, i / n * TAU, 0.03) for i in range(n)], [list(range(n))], '#2c1a2a', weich=1)
    f.toene = [1.0]
    k.append(f)
    for i in range(3):
        w = i * TAU / 3 + math.pi / 2
        for a, b, tn in ((-0.5, 0.0, 1.0), (0.0, 0.5, 0.82)):  # Mittelfalz
            f = Form([q(r * 0.28, w + a, 0.036), q(r * 0.84, w + a, 0.036), q(r * 0.86, w + b, 0.036)] + [q(r * 0.28, w + b, 0.036)], [[0, 1, 2, 3]], '#ffb42c', weich=1)
            f.toene = [tn]
            g.append(f)
    f = Form([q(r * 0.19, i / 6 * TAU, 0.036) for i in range(6)] + [q(0, 0, 0.07)], [[i, (i + 1) % 6, 6] for i in range(6)], '#ffe894', weich=1)
    f.toene = [1.0, 0.9] * 3
    g.append(f)


def atomwerfer(t, h, st):
    """Atomwerfer: die Bombe selbst ist das Zeichen, fett und schwer auf der Rampe, von Drachenklauen gehalten."""
    k, g = t.kopf, t.kopfGlut
    rahmen(t, h, st, dick=1.25, breit=1.08)
    k.append(dreher([(0.36, -0.05), (0.4, 0.06), (0.26, 0.12), (0.2, 0.22)], 8, DUNKEL))
    M = lage((0, 0.92, 0.06), (math.pi / 2 - 0.5, 0, 0))
    R = M.to_3x3()
    vorn, oben = R @ Vector((0, 1, 0)), R @ Vector((0, 0, -1))
    n = 12

    def p(r, w, y):
        return M @ Vector(polar(r, w, y))
    # Bombe: große ruhige Flächen, ein Rautenband, eine Glutnaht
    k += [dreher([(0.16, -0.78), (0.24, -0.58), (0.42, -0.32)], n, '#5e3e50', M),
          faltrohr([(0.42, -0.32), (0.5, -0.17), (0.5, 0.0)], n, '#84505a', M),
          dreher([(0.5, 0.0), (0.54, 0.015), (0.54, 0.085), (0.5, 0.1)], n, GOLD, M, glanz=0.8),
          dreher([(0.5, 0.1), (0.5, 0.36)], n, NACHT, M),
          dreher([(0.5, 0.36), (0.45, 0.4), (0.45, 0.43)], n, GOLD, M, glanz=0.8),
          dreher([(0.45, 0.48), (0.46, 0.5), (0.4, 0.62), (0.3, 0.7)], n, KARMIN, M)]
    g.append(dreher([(0.44, 0.42), (0.455, 0.455), (0.44, 0.49)], n, '#ff8a1c', M))
    kleeblatt(k, g, p(0, 0, 0.73), vorn, 0.29, oben)
    for w in (-math.pi / 2, 0.06, math.pi - 0.06):  # Zeichen oben und an beiden Flanken
        aus = R @ Vector(polar(1, w))
        kleeblatt(k, g, p(0.5, w, 0.2) + aus * 0.03, aus, 0.2, vorn)
    # Leitwerk: drei große gefaltete Flossen mit Steg
    for w in (-math.pi / 2, 0.12, math.pi - 0.12):
        q = R @ Vector(polar(1, w))
        s_ = q.cross(vorn)
        a = [p(0.36, w, -0.34), p(0.7, w, -0.72), p(0.76, w, -1.14), p(0.5, w, -1.02), p(0.17, w, -0.8)]
        v = a + [(a[0] + a[2] + a[4]) / 3 + s_ * 0.05]
        k += papier(v, [[0, 1, 5], [1, 2, 5], [2, 3, 5], [3, 4, 5], [4, 0, 5]], KARMIN, KARMIN, 0.03, [1.12, 0.9, 1.05, 0.82, 0.95], GOLD)
    # Düse mit Glut
    k.append(dreher([(0.13, -0.76), (0.22, -0.92), (0.17, -0.92), (0.1, -0.8)], 8, NACHT, M))
    g.append(dreher([(0.17, -0.9), (0.1, -0.99), (0.004, -1.12)], 8, '#ff9a24', M))
    # Wiege: Wangen und vier Klauen, die sich um den Bauch legen
    k += balken([(0, 0.18, -0.02), (0, 0.32, 0.0), M @ Vector((0, 0.0, 0.44))], [0.2, 0.18, 0.2], DUNKEL, GRAT, 0.9, OZ)
    for s in (-1, 1):
        for y, r in ((-0.24, 0.5), (0.27, 0.55)):
            c = [p(r + e, math.pi / 2 - s * w, y + u) for w, e, u in ((0.0, 0.05, 0.0), (0.35, 0.07, 0.0), (0.72, 0.075, 0.01), (0.98, 0.05, 0.03), (1.18, 0.0, 0.05))]
            k += balken(c, [0.1, 0.1, 0.085, 0.055, 0.004], ['#7a4a3a', '#7a4a3a', '#a8683c', GOLDH], '#ffe09a', 0.7, vorn, kappen=False, glanz=0.4)
        for y, z in ((-0.24, -0.12), (0.27, 0.12)):  # Streben vom Drehteller in die Klauen
            k += balken([(s * 0.18, 0.06, z), p(0.6, math.pi / 2 - s * 0.6, y)], [0.07, 0.05], MITTEL, GRAT, 0.8, OZ, kappen=False)
    k += balken([p(0.56, math.pi / 2, -0.34), p(0.6, math.pi / 2, 0.0), p(0.56, math.pi / 2, 0.4)], [0.07, 0.09, 0.05], MITTEL, GRAT, 1.3, oben)
    fertig(t, st, kopfY=h + 0.06, muendung=h + 0.06 + 1.2, dreht=True)


def flammenwerfer(t, h, st):
    """Flammenwerfer: ein riesiger gefalteter Blasebalg, vorn ein Strahlenkragen, daraus die Flammenzunge."""
    k, g = t.kopf, t.kopfGlut
    rahmen(t, h, st, tuch='#e09a30', tuch2='#a8402a', dick=1.1, c='#7c4630', kc=GOLDH)
    A = 0.68
    k.append(dreher([(0.28, -0.05), (0.31, 0.05), (0.18, 0.12), (0.12, 0.3)], 8, DUNKEL))
    M = lage((0, A, 0), (math.pi / 2 - 0.16, 0, 0))
    R = M.to_3x3()
    vorn, oben = R @ Vector((0, 1, 0)), R @ Vector((0, 0, -1))

    def p(r, w, y):
        return M @ Vector(polar(r, w, y))
    n, e = 8, math.pi / 8
    # Gabel
    for s in (-1, 1):
        k += balken([(s * 0.1, 0.16, 0.0), (s * 0.3, 0.3, 0.04), p(0.24, math.pi / 2 - s * 1.45, 0.06)], [0.09, 0.085, 0.05], MITTEL, GRAT, 0.6, OZ)
    # Balg: tiefe Falten, hinten weit, jede Lage zweifarbig mit Goldkante
    m = 6
    for i in range(m):
        y0, y1 = -0.92 + i * 0.15, -0.92 + (i + 1) * 0.15
        r = 0.52 - 0.052 * i
        k += [dreher([(r * 0.62, y0), (r, (y0 + y1) / 2 - 0.012)], n, '#7a2030', M, dreh0=e), dreher([(r, (y0 + y1) / 2 - 0.012), (r * 1.02, (y0 + y1) / 2), (r, (y0 + y1) / 2 + 0.012)], n, GOLDH, M, dreh0=e, glanz=0.5),
              dreher([(r, (y0 + y1) / 2 + 0.012), (r * 0.62 - 0.03, y1)], n, '#b8442a', M, dreh0=e)]
    # Rückbrett mit Sonnensiegel und zwei Griffen
    k += [dreher([(0.002, -1.02), (0.4, -1.02), (0.46, -0.98), (0.46, -0.93), (0.3, -0.92)], n, MITTEL, M, dreh0=e), dreher([(0.46, -0.99), (0.5, -0.96), (0.46, -0.92)], n, GOLD, M, dreh0=e, glanz=0.8)]
    k.append(siegel(p(0, 0, -1.02), 0.24, -vorn))
    for s in (-1, 1):
        w = math.pi / 2 - s * math.pi / 2
        k += balken([p(0.4, w, -0.95), p(0.62, w, -1.02), p(0.74, w, -1.2), p(0.7, w, -1.36)], [0.05, 0.05, 0.042, 0.03], '#7a4a3a', GOLD, 0.8, vorn, glanz=0.3)
    # Düse
    k += [dreher([(0.2, -0.04), (0.23, 0.0), (0.17, 0.12), (0.13, 0.3), (0.15, 0.42)], n, '#8a3a34', M, dreh0=e), dreher([(0.15, 0.42), (0.23, 0.5), (0.22, 0.55), (0.15, 0.52)], n, GOLD, M, dreh0=e, glanz=0.9)]
    # Strahlenkragen
    for i in range(12):
        w = i / 12 * TAU - math.pi / 2
        aus = R @ Vector(polar(1, w))
        lang = 0.62 if i % 2 == 0 else 0.48
        if aus.y < -0.6:
            lang = min(lang, 0.42)
        k += feder(p(0.14, w, 0.12), p(lang, w, 0.3 if i % 2 == 0 else 0.22), 0.085, R @ (Vector(polar(-0.35, w)) + Vector((0, 1, 0))), GOLDH if i % 2 == 0 else '#d2451e', '#a8402a', bauch=0.55, knick=0.4, kc=GOLDH if i % 2 else '#fff0b0', glanz=0.4)
    # Flamme: große Zunge, die sich vorn aufbäumt, dazu kleinere und ein heller Kern
    fl = []

    def q(x, y, z):
        return M @ Vector((x * 1.2, 0.46 + (z - 0.46) * 1.18, -y * 1.2))
    quer = Vector((1, 0, 0))
    zunge(fl, [q(*a) for a in ((0, 0, 0.46), (0, 0.0, 0.66), (0, -0.05, 0.92), (0, 0.0, 1.18), (0, 0.16, 1.4), (0, 0.38, 1.5), (0, 0.6, 1.44))], [0.13, 0.24, 0.3, 0.27, 0.19, 0.1, 0.002], 1, 0.9, quer)
    for s in (-1, 1):
        zunge(fl, [q(*a) for a in ((s * 0.05, 0, 0.5), (s * 0.2, 0.02, 0.72), (s * 0.3, 0.02, 0.94), (s * 0.3, 0.12, 1.12), (s * 0.4, 0.26, 1.26))], [0.08, 0.13, 0.12, 0.07, 0.002], 2, 0.8, quer)
    zunge(fl, [q(*a) for a in ((0, 0.05, 0.5), (0.02, 0.2, 0.7), (-0.02, 0.27, 0.9), (0.03, 0.44, 1.02), (0, 0.62, 1.02))], [0.08, 0.12, 0.11, 0.06, 0.002], 2, 0.8, quer)
    zunge(fl, [q(*a) for a in ((0, -0.05, 0.5), (0, -0.18, 0.76), (0, -0.2, 1.0), (0, -0.12, 1.22), (0, -0.1, 1.42))], [0.08, 0.11, 0.1, 0.06, 0.002], 2, 1.2, quer)
    g += wehen(fl, q(0, 0, 0.45), 0.9)
    fertig(t, st, kopfY=h + 0.06, muendung=h + 0.06 + A + 0.12, dreht=True)


def maske(k, leucht, m, r, c=GOLD):
    """Ruhiges Sonnengesicht: Stirn, Brauen, schwere Lider, Nase, Wangen, Lippen, Kinn."""
    mitte = [(0, 0.98, 0.16), (0, 0.62, 0.44), (0, 0.3, 0.46), (0, 0.14, 0.44), (0, -0.16, 0.74), (0, -0.25, 0.48), (0, -0.37, 0.56), (0, -0.43, 0.47), (0, -0.52, 0.56), (0, -0.63, 0.43), (0, -0.8, 0.5), (0, -1.0, 0.18)]
    seite = [(0.38, 0.9, 0.14), (0.72, 0.62, 0.08), (0.92, 0.2, 0.0), (0.84, -0.32, 0.0), (0.58, -0.76, 0.06), (0.27, -0.95, 0.14), (0.13, 0.33, 0.47), (0.36, 0.46, 0.45), (0.7, 0.36, 0.2),
             (0.15, 0.1, 0.36), (0.38, 0.27, 0.32), (0.64, 0.13, 0.2), (0.38, 0.09, 0.46), (0.38, -0.02, 0.32), (0.5, -0.2, 0.44), (0.16, -0.2, 0.46), (0.13, -0.33, 0.52), (0.3, -0.43, 0.34), (0.14, -0.53, 0.5), (0.4, -0.62, 0.3), (0.2, -0.78, 0.42)]
    pkt = mitte + [(s * x, y, z) for s in (1, -1) for x, y, z in seite]
    kanten = [(i, i + 1) for i in range(len(mitte) - 1)]
    for s in (0, 1):
        o = len(mitte) + s * len(seite)
        kanten += [(o + a, o + b) for a, b in ((6, 7), (7, 8), (9, 10), (10, 11), (9, 12), (12, 11), (9, 13), (13, 11), (17, 16), (17, 18), (15, 14))] + [(6 + 0, o + 16), (7, o + 17), (8, o + 18), (4, o + 15), (2, o + 6)]
    _, _, f, _, _, _ = delaunay_2d_cdt([Vector((x, y)) for x, y, z in pkt], kanten, [], 0, 1e-6)
    v = [m @ (Vector(p) * r) for p in pkt]
    lid, mund = set(), {6, 7, 8}
    for s in (0, 1):
        o = len(mitte) + s * len(seite)
        lid |= {o + 9, o + 10, o + 11, o + 12}
        mund |= {o + 16, o + 17, o + 18}
    gruppen = {c: [], '#c8742a': [], '#b8382c': []}
    for q in f:
        q = list(q)
        gruppen['#c8742a' if set(q) <= lid else '#b8382c' if set(q) <= mund else c].append(q)
    for farb, fl in gruppen.items():
        if fl:
            o = _kurz(v, fl, farb, glanz=0.5)
            o.toene = [1.04] * len(fl)
            k.append(o)
    for s in (-1, 1):  # Glut unter den Lidern, Stirnjuwel
        leucht.append(hu([m @ (Vector((s * x, y, z)) * r) for x, y, z in ((0.15, 0.09, 0.41), (0.38, 0.06, 0.475), (0.64, 0.12, 0.25), (0.38, -0.025, 0.41), (0.38, 0.03, 0.3))], '#ffe49a'))
    leucht.append(hu([m @ (Vector(p) * r) for p in ((0, 0.8, 0.36), (-0.09, 0.62, 0.44), (0.09, 0.62, 0.44), (0, 0.46, 0.49), (0, 0.62, 0.54))], '#ff6a1e'))


def sonne(t, h, st):
    """Sonnenspiegel: goldenes Gesicht in einem Hohlspiegel, dahinter quer ein zweiter Strahlenbogen, damit auch die Schmalseite eine Sonne zeigt."""
    k, g = t.kopf, t.kopfGlut
    rahmen(t, h, st, tuch='#e09a30', tuch2='#a8402a', dick=1.1, c='#7c4630', kc=GOLDH)
    y, r = 1.14, 0.98
    M = lage((0, y, 0), (-0.2, 0, 0))
    X, Y, Z = M.to_3x3() @ Vector((1, 0, 0)), M.to_3x3() @ Vector((0, 1, 0)), M.to_3x3() @ OZ
    # Halterung: Sockel und Sichel, die die Sonne von unten fasst
    k.append(dreher([(0.28, -0.05), (0.31, 0.05), (0.16, 0.11), (0.1, 0.2), (0.13, y - r * 0.62)], 8, DUNKEL))
    for s in (-1, 1):
        w = [-(math.pi / 2) + s * x for x in (0.0, 0.35, 0.72, 1.08, 1.42)]
        k += balken([M @ Vector((math.cos(a) * r * 0.86, math.sin(a) * r * 0.86, -0.13)) for a in w], [0.1, 0.095, 0.08, 0.055, 0.003], MITTEL, GOLD, 0.55, Z, kappen=False)
    k += balken([(0, 0.15, -0.05), (0, y * 0.55, -0.2), M @ Vector((0, 0.05, -0.16))], [0.09, 0.075, 0.06], DUNKEL, GOLD, 1.0, (1, 0, 0))
    o = M @ Vector((0, 0, 0))
    # Strahlen: lang und kurz im Wechsel, zweifarbig gefaltet
    n = 16

    def frei(d):
        """So weit darf ein Strahl nach unten reichen, ohne den Teller zu treffen."""
        return (y - 0.17) / -d.y if d.y < -0.01 else 9.0

    for i in range(n):
        w = i / n * TAU + math.pi / 2
        d, q = X * math.cos(w) + Y * math.sin(w), -X * math.sin(w) + Y * math.cos(w)
        if i % 2 == 0:
            lang = min(r * (1.42 if i % 4 == 0 else 1.3), frei(d))
            if lang < r * 0.9:
                continue
            k += feder(o + d * r * 0.5 - Z * 0.03, o + d * lang, 0.125 * r, Z, '#f0a030', '#f0a030', spitze='#ffc84a', bauch=0.6, knick=0.4, kc=GOLDH)
        else:  # geschwungener Flammenstrahl
            m = min(1, frei(d) / (1.25 * r))
            p = [o + d * r * a * m + q * r * b for a, b in ((0.6, 0), (0.86, 0.05), (1.0, -0.02), (1.14, 0.03), (1.25, 0.1))]
            k += balken(p, [0.08 * r, 0.11 * r, 0.085 * r, 0.05 * r, 0.002], '#d2451e', '#ff9a3c', 0.4, q, kappen=False)
    # Rosetten: rot hinten, glühend in der Mitte, golden vorn
    k += faecher(o - Z * 0.02, X, Y, r * 0.34, r * 0.86, 0, TAU, 20, 0.04, '#c23a22', '#d8642a', saum='#ee8a2a', breit=0.72, zack=0.06, kc=GOLDH)
    g += faecher(o + Z * 0.075, X, Y, r * 0.3, r * 0.5, 0, TAU, 12, 0.03, '#ff9a24', '#ff6a14', zack=0.1, wechsel='#ffd65c')
    m = 12  # zwölf blanke Spiegelflächen, nach vorn zur Schüssel gestellt
    for i in range(m):
        w = [(i + e) / m * TAU for e in (0.04, 0.96, 0.5)]
        d = [X * math.cos(a) + Y * math.sin(a) for a in w]
        v = [o + d[1] * r * 0.5 + Z * 0.05, o + d[0] * r * 0.5 + Z * 0.05, o + d[0] * r * 0.84 + Z * 0.2, o + d[1] * r * 0.84 + Z * 0.2, o + d[2] * r * 0.66 + Z * 0.1]
        k += papier(v, [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]], '#ffeebc', '#8a3430', 0.02, [0.94, 1.06, 1.12, 0.86], GOLD, glanz=1.0)
    # Querbogen: halbe Sonne hinter dem Spiegel, längs zur Blickrichtung
    ab, bis, m = math.pi * 0.5 - 0.1, math.pi * 1.32, 7
    k += faecher(o - Z * 0.1, Z, Y, r * 0.05, r * 0.7, ab, bis, m, 0.035, '#c23a22', '#c23a22', saum='#ee8a2a', breit=0.74, kc=GOLDH)
    for i in range(m + 1):
        w = ab + (bis - ab) * i / m
        d = Z * math.cos(w) + Y * math.sin(w)
        a, b_ = o - Z * 0.1 + d * r * 0.5, o - Z * 0.1 + d * r * (1.22 if i % 2 else 1.0)
        for s in (-1, 1):
            k += feder(a + X * s * 0.035, b_, 0.095 * r, X * s, '#f0a030' if i % 2 else '#d2451e', bauch=0.55, knick=0.35, spitze='#ffc84a' if i % 2 else None, rand=False)
    # Rückseite: Kappe mit Siegel
    k.append(dreher([(0.02, -0.16), (r * 0.2, -0.13), (r * 0.36, -0.04)], 10, '#8a3430', M @ lage((0, 0, 0), (math.pi / 2, 0, 0))))
    # Gesicht
    maske(k, g, M @ lage((0, 0, 0.05)), r * 0.44)
    for i in range(8):  # schwebende Papierflammen auf dem Strahlenkranz
        w = (i + 0.5) / 8 * TAU + math.pi / 2
        d, q = X * math.cos(w) + Y * math.sin(w), -X * math.sin(w) + Y * math.cos(w)
        if frei(d) < r * 1.7:
            continue
        a = o + d * r * 1.42
        fl = []
        zunge(fl, [a, a + d * 0.07 + q * 0.02, a + d * 0.15 - q * 0.015, a + d * 0.27 + q * 0.03], [0.004, 0.05, 0.035, 0.002], 1, 0.5, q)
        g += wehen(fl, a - d * 0.1, 0.7)
    for s in (-1, 1):
        a = M @ Vector((s * r * 0.86, -0.02 * r, -0.13))
        k += wehen(quaste(a, 0.24), a, 0.6)
    fertig(t, st, kopfY=h + 0.06, muendung=h + 0.06 + y, dreht=True)


def anwenden(figuren, tuerme):
    tuerme.BAUTEN['bogen'] = bogen_turm
    tuerme.BAUTEN['feuer'] = feuer_turm
