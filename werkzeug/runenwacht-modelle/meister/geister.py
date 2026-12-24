"""Geister und Elementare: golem, magma, yeti, glutteufel, sturmritter, schemen.

Gemeinsamer Gedanke: alles ist aus Bogen gefaltet. Fels bricht in Ebenen mit hellem Grat, Fell und
Rüstung sind überlappende Faltdreiecke, Stoff ist Plissee mit andersfarbiger Rückseite.
"""
import math

from figuren import *
from formen import _newell, fasen

V = Vector


# ---------- Papierwerkstatt ----------
def richte(form):
    """Dreht alle Flächen nach außen (geschlossene Form)."""
    vol = 0.0
    for q in form.f:
        a = form.v[q[0]]
        for i in range(1, len(q) - 1):
            vol += a.dot(form.v[q[i]].cross(form.v[q[i + 1]]))
    if vol < 0:
        form.f = [list(reversed(q)) for q in form.f]
    return form


def papier(form, streu=0.09, grat=1.3, knick=0.0, ab=0.012):
    """Scharfe Ebenen mit eigenem Ton, heller Grat an den Kanten, große Flächen auf Wunsch noch einmal gefalzt."""
    v, f, toene = [], [], []
    for p, ist_grat in fasen(form):
        n = _newell(p)
        flaeche = n.length / 2
        i0 = len(v)
        v += p
        ton = grat if ist_grat else 1 + (zufall.random() - 0.5) * 2 * streu
        if knick and not ist_grat and flaeche > ab:
            m = sum(p, V((0, 0, 0))) / len(p)
            g = p[zufall.randrange(len(p))]
            v.append(m.lerp(g, 0.25) + n.normalized() * knick * math.sqrt(flaeche) * (1 if zufall.random() < 0.6 else -1))
            for k in range(len(p)):
                f.append([i0 + k, i0 + (k + 1) % len(p), len(v) - 1])
                toene.append(ton * (1.05 if k % 2 else 0.95))
        else:
            f.append(list(range(i0, i0 + len(p))))
            toene.append(ton)
    aus = Form(v, f, form.c, glanz=form.glanz, weich=1)
    aus.toene = toene
    return aus


def kreis(y, bx, bz, z=0.0, x=0.0, n=9, rau=0.0, dreh=0.0, eck=1.0):
    """Ein Ring in der x-z-Ebene, Punkt 0 vorn. eck < 1 macht ihn kastiger."""
    aus = []
    for i in range(n):
        w = (i + dreh) / n * TAU
        s, c = math.sin(w), math.cos(w)
        s, c = math.copysign(abs(s) ** eck, s), math.copysign(abs(c) ** eck, c)
        r = 1 + (zufall.random() - 0.5) * 2 * rau
        aus.append(V((x + s * bx * r, y + (zufall.random() - 0.5) * rau * bx, z + c * bz * r)))
    return aus


def haut(ringe, c, drei=True, **kw):
    """Zieht eine geschlossene Haut über Ringe mit gleich vielen Punkten."""
    n = len(ringe[0])
    v = [V(p) for r in ringe for p in r]
    f = []
    for k in range(len(ringe) - 1):
        for i in range(n):
            a, b, d, e = k * n + i, k * n + (i + 1) % n, (k + 1) * n + i, (k + 1) * n + (i + 1) % n
            if not drei:
                f.append([a, b, e, d])
            elif (i + k) % 2:
                f += [[a, b, e], [a, e, d]]
            else:
                f += [[a, b, d], [b, e, d]]
    f += [list(reversed(range(n))), [(len(ringe) - 1) * n + i for i in range(n)]]
    return richte(Form(v, f, c, **kw))


def balken(a, b, ma, mb, c, quer=(1, 0, 0), bauch=0.0, **kw):
    """Behauener Balken von a nach b, Maße (halbe Breite, halbe Tiefe) an den Enden, bauch wölbt die Mitte."""
    a, b = V(a), V(b)
    t = (b - a).normalized()
    q = V(quer) - t * V(quer).dot(t)
    q.normalize()
    u = t.cross(q)
    pkt = []
    for p, (w, d) in ((a, ma), (b, mb)):
        pkt += [p + q * sx * w + u * sy * d for sx in (-1, 1) for sy in (-1, 1)]
    if bauch:
        w, d = (ma[0] + mb[0]) / 2 * (1 + bauch), (ma[1] + mb[1]) / 2 * (1 + bauch)
        m = a.lerp(b, 0.42)
        pkt += [m + q * w, m - q * w, m + u * d, m - u * d]
    return huelle(pkt, c, **kw)


def bahn(raster, c, rueck=None, aus=(0, 0, 1), dicke=0.012, berg=1.14, tal=0.84, saum=None, saumreihen=1, rand=1.4, um=False):
    """Papierbahn aus einem Punktraster (Reihen von oben nach unten): Vorder- und Rückseite in eigener Farbe,
    Spalten wechseln zwischen Berg und Tal, helle Schnittkante. aus: wohin die Vorderseite zeigt. um: seitlich geschlossen."""
    nr, ns = len(raster), len(raster[0])
    p = [[V(q) for q in r] for r in raster]
    summe = V((0, 0, 0))
    norm = [[V((0, 0, 0)) for _ in r] for r in raster]
    for j in range(nr - 1):
        for i in range(ns - 1):
            n = (p[j + 1][i] - p[j][i + 1]).cross(p[j + 1][i + 1] - p[j][i])
            for a, b in ((j, i), (j + 1, i), (j, i + 1), (j + 1, i + 1)):
                norm[a][b] += n
            ziel = V(aus((p[j][i] + p[j + 1][i + 1]) / 2)) if callable(aus) else V(aus)
            summe.x += n.dot(ziel)
    dreh = 1 if summe.x > 0 else -1
    v = []
    for seite in (1, -1):
        for j in range(nr):
            for i in range(ns):
                n = norm[j][i] * dreh
                v.append(p[j][i] + (n.normalized() if n.length > 1e-9 else V((0, 0, 1))) * seite * dicke / 2)
    m = nr * ns
    felder = {}

    def dazu(farbe_, f, ton):
        fl, to = felder.setdefault(farbe_, ([], []))
        fl.append(f if dreh > 0 else list(reversed(f)))
        to.append(ton)

    for j in range(nr - 1):
        for i in range(ns - 1):
            a, b, d, e = j * ns + i, j * ns + i + 1, (j + 1) * ns + i, (j + 1) * ns + i + 1
            ton = (berg if i % 2 else tal) * (1.03 if j % 2 else 0.98)
            vorn = saum if saum and j >= nr - 1 - saumreihen else c
            for q in ([a, d, e], [a, e, b]) if (i + j) % 2 else ([a, d, b], [d, e, b]):
                if len({tuple(round(x, 4) for x in v[k]) for k in q}) < 3:
                    continue
                dazu(vorn, q, ton)
                dazu(rueck or c, [k + m for k in reversed(q)], (tal if i % 2 else berg) * 0.96)
    if rand:
        kanten = [((nr - 1) * ns + i, (nr - 1) * ns + i + 1) for i in range(ns - 1)]
        if not um:
            kanten += [(j * ns, (j + 1) * ns) for j in range(nr - 1)] + [((j + 1) * ns + ns - 1, j * ns + ns - 1) for j in range(nr - 1)]
        for a, b in kanten:
            if (v[a] - v[b]).length > 1e-4:
                dazu(saum or c, [a, a + m, b + m, b], rand)
    formen_ = []
    for farbe_, (fl, to) in felder.items():
        o = Form(v, fl, farbe_, weich=1)
        o.toene = to
        formen_.append(o)
    return formen_


def plissee(flaeche, falten, reihen, tiefe, c, stufen=None, **kw):
    """Plissee über einer gedachten Fläche flaeche(u, t) -> Punkt. tiefe(t) ist der Hub der Falten."""
    n = falten * 2 + 1
    raster = []
    for j in range(reihen + 1):
        t = stufen(j / reihen) if stufen else j / reihen
        r = []
        for i in range(n):
            u = i / (n - 1)
            h = 0.01
            du = V(flaeche(min(1, u + h), t)) - V(flaeche(max(0, u - h), t))
            dt = V(flaeche(u, min(1, t + h))) - V(flaeche(u, max(0, t - h)))
            nn = du.cross(dt)
            nn = nn.normalized() if nn.length > 1e-9 else V((0, 0, 1))
            r.append(V(flaeche(u, t)) + nn * tiefe(t) * (1 if i % 2 else -1))
        raster.append(r)
    return bahn(raster, c, **kw)


def schuppe(a, b, spitze, hub, c, spitzfarbe=None, anteil=0.62, hell=1.0, boden=True, sanft=1.0):
    """Faltdreieck: Mittelgrat, zwei Flanken, umgeschlagene Spitze in der Rückseitenfarbe."""
    a, b, s, h = V(a), V(b), V(spitze), V(hub)
    m = (a + b) / 2 + h * 0.35
    g = ((a + b) / 2).lerp(s, 0.42) + h
    formen_ = []

    def teil(v, f, t, farbe_):
        o = Form(v, f, farbe_, weich=1)
        o.toene = t
        formen_.append(o)

    if not spitzfarbe:
        teil([a, b, s, g, m], [[0, 2, 3], [3, 2, 1], [0, 3, 4], [4, 3, 1], [0, 1, 2]], [1.12 * hell, 0.86 * hell, 1.18 * hell, 0.93 * hell, 0.6], c)
        n = (s - a).cross(g - a)
    else:
        al, bl, gl = a.lerp(s, anteil), b.lerp(s, anteil), g.lerp(s, max(0.05, (anteil - 0.42) / 0.58))
        teil([a, b, al, bl, g, m, gl], [[0, 2, 6, 4], [4, 6, 3, 1], [0, 4, 5], [5, 4, 1], [0, 1, 3, 2]],
             [1.12 * hell, 0.86 * hell, 1.18 * hell, 0.93 * hell, 0.6], c)
        teil([al, bl, s, gl], [[0, 2, 3], [3, 2, 1], [1, 2, 0]], [1.16, 0.88, 0.7], spitzfarbe)
        n = (al - a).cross(g - a)
    for o in formen_:
        o.toene = [1 + (t - 1) * sanft for t in o.toene]
    if not boden:  # liegt auf, die Unterseite sieht niemand
        for o in formen_:
            o.f, o.toene = o.f[:-1], o.toene[:-1]
    if n.dot(h) < 0:
        for o in formen_:
            o.f = [list(reversed(q)) for q in o.f]
    return formen_


def zunge(liste, punkte, breite, farben, quer=(1, 0, 0), dick=0.42, spitz=1.5):
    """Flammenzunge: gefalzter Grat vorn und hinten, Farbe wandert von der Wurzel zur Spitze."""
    p = [V(q) for q in punkte]
    n = len(p)
    ringe = []
    for i, q in enumerate(p):
        t = (p[min(i + 1, n - 1)] - p[max(i - 1, 0)]).normalized()
        x = V(quer) - t * V(quer).dot(t)
        x = x.normalized() if x.length > 1e-6 else t.orthogonal().normalized()
        y = t.cross(x)
        s = i / (n - 1)
        w = breite * (0.55 + 1.5 * s) * (1 - s) ** 0.75 if s < 0.999 else 0.0
        w = max(w, 0.002)
        ringe.append([q + x * w, q + y * w * dick, q - x * w * 0.92, q - y * w * dick])
    for k in range(n - 1):
        s = k / max(1, n - 2) * (len(farben) - 1)
        a = min(int(s), len(farben) - 2)
        c = misch(farben[a], farben[a + 1], s - a)
        v = ringe[k] + ringe[k + 1]
        f = [[i, (i + 1) % 4, (i + 1) % 4 + 4, i + 4] for i in range(4)]
        toene = [1.14, 0.84, 1.06, 0.8]
        if k == 0:
            f.append([3, 2, 1, 0])
            toene.append(0.8)
        o = Form(v, f, c, weich=1)
        m = sum(v, V((0, 0, 0))) / 8
        if _newell([v[i] for i in f[0]]).dot(v[0] + v[1] - m * 2) < 0:
            o.f = [list(reversed(q)) for q in f]
        o.toene = toene
        liste.append(o)


def baum_aus(formen_):
    v, f = [], []
    for o in formen_:
        n = len(v)
        v += o.v
        for q in o.f:
            f += [[q[0] + n, q[i] + n, q[i + 1] + n] for i in range(1, len(q) - 1)]
    return BVHTree.FromPolygons(v, f)


def spur(baum, punkte, richt, breite, c, ab=0.008, spitz=(0.15, 0.15), schritt=0.05):
    """Band, das sich an die getroffene Oberfläche legt: Risse, Runen, Goldlinien."""
    r = V(richt).normalized()
    p = [V(q) for q in punkte]
    q = []
    for a, b in zip(p, p[1:]):
        n = max(1, math.ceil((b - a).length / schritt))
        q += [a.lerp(b, i / n) for i in range(n)]
    q.append(p[-1])
    v, n = [], len(q)
    for i, m in enumerate(q):
        t = (q[min(i + 1, n - 1)] - q[max(i - 1, 0)]).normalized()
        s = t.cross(r).normalized()
        k = i / (n - 1)
        ende = (1 - k) * spitz[0] + k * spitz[1]
        w = breite * (ende + 4 * k * (1 - k) * (1 - ende))
        for d in (-1, 1):
            ziel = m + s * w * d
            ort, nr, _, _ = baum.ray_cast(ziel - r * 2, r)
            v.append(ort + nr * ab if ort else ziel)
    f = [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(n - 1)]
    o = Form(v, f, c, weich=1)
    if sum((_newell([v[k] for k in g]) for g in f), V((0, 0, 0))).dot(r) > 0:
        o.f = [list(reversed(g)) for g in f]
    o.toene = [1.06 if i % 2 else 0.94 for i in range(len(f))]
    return o


def riss(dunkel, hell, baum, punkte, richt, breite, c, tief='#2a2030', **kw):
    """Eingetiefter Riss: dunkle Kerbe, darin das Leuchten."""
    dunkel.append(spur(baum, punkte, richt, breite * 2.1, tief, ab=0.005, **kw))
    hell.append(spur(baum, punkte, richt, breite, c, ab=0.011, **kw))


ZEICHEN = dict(
    berg=[[(-0.5, -0.5), (0, 0.5), (0.5, -0.5)], [(-0.24, -0.5), (0, -0.02), (0.24, -0.5)]],
    raute=[[(0, 0.6), (0.42, 0), (0, -0.6), (-0.42, 0), (0, 0.6)], [(0, 0.16), (0, -0.16)]],
    pfeil=[[(-0.4, 0.1), (0, 0.55), (0.4, 0.1)], [(-0.4, -0.25), (0, 0.2), (0.4, -0.25)], [(-0.4, -0.6), (0, -0.15), (0.4, -0.6)]],
    haken=[[(-0.25, 0.6), (-0.25, -0.6)], [(-0.25, 0.5), (0.35, 0.2), (-0.25, -0.1)], [(-0.25, -0.1), (0.35, -0.6)]],
)


def rune(dunkel, hell, baum, name, ort, gr, richt, c, oben=(0, 1, 0), breite=0.012, **kw):
    r = V(richt).normalized()
    x = V(oben).cross(-r).normalized()
    y = (-r).cross(x)
    for zug in ZEICHEN[name]:
        riss(dunkel, hell, baum, [V(ort) + x * a * gr + y * b * gr for a, b in zug], r, breite, c, spitz=(0.8, 0.8), **kw)


def shide(liste, ort, gr, c='#f6f0e2', glieder=4, quer=(1, 0, 0), vor=(0, 0, 1), seite=1):
    """Shide: der im Zickzack gefaltete Papierstreifen."""
    p, q, z = V(ort), V(quer).normalized(), V(vor).normalized()
    for k in range(glieder):
        b, h = gr * (0.42 + 0.05 * k), gr * 0.42
        x0 = q * seite * (gr * 0.2 * (k % 2) + gr * 0.13 * k)
        o0 = p + x0 - V((0, h * 0.86 * k, 0)) + z * gr * (0.10 * (k % 2) + 0.03 * k)
        e = [o0, o0 + q * seite * b, o0 + q * seite * (b + gr * 0.1) - V((0, h, 0)), o0 + q * seite * gr * 0.1 - V((0, h, 0))]
        v = [a + z * gr * 0.03 for a in e] + [a - z * gr * 0.03 for a in e]
        f = [[0, 3, 2, 1], [4, 5, 6, 7], [3, 7, 6, 2], [0, 4, 7, 3], [1, 2, 6, 5]]
        o = richte(Form(v, f, c, weich=1))
        o.toene = [1.3 if k % 2 else 1.08, 1.0, 1.4, 1.4, 1.4]
        liste.append(o)


def seil(punkte, r, c, zu=True, teile=26):
    """Gedrehtes Strohseil: ein Vierkant, der sich um sich selbst windet."""
    p = [V(q) for q in punkte]
    n = len(p)
    weg = []
    for k in range(teile + (0 if zu else 1)):  # gleichmäßig über den Linienzug
        s = k / teile * (n if zu else n - 1)
        i = int(s)
        a, b, d, e = (p[(i + j) % n] if zu else p[max(0, min(n - 1, i + j))] for j in (-1, 0, 1, 2))
        t = s - i
        weg.append(((b * 2) + (d - a) * t + (a * 2 - b * 5 + d * 4 - e) * t * t + (b * 3 - a - d * 3 + e) * t ** 3) / 2)
    m, v, f, toene = len(weg), [], [], []
    for i, q in enumerate(weg):
        t = ((weg[(i + 1) % m] - weg[i - 1]) if zu else (weg[min(m - 1, i + 1)] - weg[max(0, i - 1)])).normalized()
        a = V((0, 1, 0)) - t * t.y
        a.normalize()
        b = t.cross(a)
        rr = r if zu else r * (1 - 0.35 * i / (m - 1))
        for k in range(4):
            w = k / 4 * TAU + i * 0.62
            v.append(q + (a * math.cos(w) + b * math.sin(w)) * rr)
    for i in range(m if zu else m - 1):
        for k in range(4):
            x, y = i * 4 + k, i * 4 + (k + 1) % 4
            j = (i + 1) % m
            f.append([x, y, j * 4 + (k + 1) % 4, j * 4 + k])
            toene.append((1.16, 0.84, 1.06, 0.78)[k])
    o = Form(v, f, c, weich=1)
    if not zu:
        o.f += [[3, 2, 1, 0], [(m - 1) * 4 + k for k in range(4)]]
        toene += [1.1, 1.1]
    o = richte(o)
    o.toene = toene
    return o


def berg(liste, ort, r, h, c, kappe, neig=(0, 0), zacken=5, schnee=0.56, tief=0.66):
    """Gefalteter Berg: Grate und Täler laufen zum Gipfel, hohle Flanken wie beim Fuji, gezackte helle Kappe."""
    x, y, z = ort
    n = zacken * 2
    sockel, fuss, mitte, grenze, gipfel, spitze = [], [], [], [], [], []
    for i in range(n):
        w = i / n * TAU + 0.3
        q = r * (1 if i % 2 == 0 else tief) * (0.9 + zufall.random() * 0.2)
        d = V((math.sin(w), 0, math.cos(w)))
        s = schnee * (0.8 if i % 2 == 0 else 1.18) * (0.94 + zufall.random() * 0.12)

        def ring_(t, weit):
            return V((x + neig[0] * t, y + h * t, z + neig[1] * t)) + d * q * weit
        sockel.append(V((x, y - r * 0.55, z + r * 0.25)) + d * q * 0.62)
        fuss.append(ring_(0, 1))
        mitte.append(ring_(0.3, 0.62))
        grenze.append(ring_(s, 0.44 - (s - 0.5) * 0.55))
        spitze.append(ring_(s, 0.44 - (s - 0.5) * 0.55) + d * r * 0.035 + V((0, -0.012, 0)))
        gipfel.append(ring_(1 if i % 2 == 0 else 0.93, 0.07))
    for ringe, farbe_ in (([sockel, fuss, mitte, grenze], c), ([spitze, gipfel], kappe)):
        o = haut(ringe, farbe_, drei=False)
        o.weich = 1
        o.toene = [(1.16 if i % 2 else 0.8) * (1 + 0.05 * k) for k in range(len(ringe) - 1) for i in range(n)] + [0.5, 1.2]
        liste.append(o)


def kiefer(liste, ort, h, c, stamm=AST, neig=0.0):
    """Winzige Faltkiefer: drei gefaltete Schirme auf krummem Stamm."""
    x, y, z = ort
    liste.append(stab([(x, y - h * 0.1, z), (x + neig * h * 0.4, y + h * 0.4, z), (x + neig * h, y + h * 0.9, z)], [h * 0.06, h * 0.045, h * 0.02], stamm, n=4))
    for k in range(3):
        t = 0.32 + k * 0.25
        m = V((x + neig * h * t, y + h * t, z))
        r = h * (0.36 - k * 0.09)
        ring_ = [m + V((math.sin(i / 8 * TAU + k) * r * (1 if i % 2 else 0.68), (-0.05 if i % 2 else 0.03) * h, math.cos(i / 8 * TAU + k) * r * (1 if i % 2 else 0.68))) for i in range(8)]
        o = Form(ring_ + [m + V((neig * h * 0.1, h * 0.34, 0)), m], [[i, (i + 1) % 8, 8] for i in range(8)] + [[(i + 1) % 8, i, 9] for i in range(8)], c, weich=1)
        o = richte(o)
        o.toene = [1.16 if i % 2 else 0.82 for i in range(8)] + [0.6] * 8
        liste.append(o)


def torii(liste, ort, h, dreh=0.0, neig=0.0, c='#c8402c'):
    """Kleines Schreintor."""
    teile = [stab([(s * h * 0.36, 0, 0), (s * h * 0.3, h * 0.84, 0)], [h * 0.06, h * 0.05], c, n=6) for s in (-1, 1)]
    teile.append(klotz(c, (0, h * 0.58, 0, h * 0.4, h * 0.035), (0, h * 0.66, 0, h * 0.4, h * 0.035)))
    for s in (-1, 1):
        teile.append(huelle([(0, h * 0.82, z) for z in (-h * 0.06, h * 0.06)] + [(0, h * 0.92, z) for z in (-h * 0.08, h * 0.08)] +
                            [(s * h * 0.52, h * 0.88, z) for z in (-h * 0.06, h * 0.06)] + [(s * h * 0.6, h * 1.02, z) for z in (-h * 0.08, h * 0.08)], '#3a2630'))
    liste += [o.um(ort, (0, dreh, neig)) for o in teile]


def platten(form, c, seite, spalt=0.02, hoch=0.03, tief=0.04, weg=None, streu=0.12):
    """Zerlegt eine Haut in einzelne Schollen mit Fugen. Durch die Fugen scheint der Kern."""
    aus = []
    oben, fo, to, wand, fw, tw = [], [], [], [], [], []
    for q in form.f:
        p = [form.v[i] for i in q]
        n = _newell(p)
        if n.length < 1e-6:
            continue
        flaeche = n.length / 2
        n.normalize()
        m = sum(p, V((0, 0, 0))) / len(p)
        if weg and weg(m, n):
            continue
        h = hoch * (0.3 + zufall.random())
        eng = [a + (m - a).normalized() * min(spalt * 1.3, (m - a).length * 0.4) for a in p]
        kante = [a + n * h * 0.55 for a in eng]
        dach = [a.lerp(m, 0.16) + n * h for a in eng]
        k = len(p)
        i0 = len(wand)
        wand += [a - n * tief for a in eng] + kante
        for i in range(k):
            fw.append([i0 + i, i0 + (i + 1) % k, i0 + k + (i + 1) % k, i0 + k + i])
            tw.append(1.0)
        i0 = len(oben)
        oben += kante + dach + [m + n * (h + math.sqrt(flaeche) * 0.07 * (zufall.random() * 2 - 0.6))]
        ton = 1 + (zufall.random() - 0.5) * 2 * streu
        for i in range(k):
            fo.append([i0 + i, i0 + (i + 1) % k, i0 + k + (i + 1) % k, i0 + k + i])
            to.append(1.42)
            fo.append([i0 + k + i, i0 + k + (i + 1) % k, i0 + 2 * k])
            to.append(ton * (1.08 if i % 2 else 0.92))
    for v, f, t, farbe_ in ((oben, fo, to, c), (wand, fw, tw, seite)):
        o = Form(v, f, farbe_, weich=1)
        o.toene = t
        aus.append(o)
    return aus


def schrumpf(form, um, c):
    """Der glühende Kern unter den Schollen."""
    k = form.kopie()
    n = [V((0, 0, 0)) for _ in k.v]
    for q in k.f:
        nn = _newell([k.v[i] for i in q])
        for i in q:
            n[i] += nn
    k.v = [p - a.normalized() * um if a.length > 1e-9 else p for p, a in zip(k.v, n)]
    k.c = c
    k.weich = 1
    k.toene = [1 + (zufall.random() - 0.5) * 0.3 for _ in k.f]
    return k


def ohne_grat(form, streu=0.1):
    """Kleine Teile: ebene Flächen ohne gebrochene Kante, spart Dreiecke."""
    form.weich = 1
    form.toene = [1 + (zufall.random() - 0.5) * 2 * streu for _ in form.f]
    return form


def wachse(formen_, mitte, s):
    m = V(mitte)
    for o in formen_:
        o.v = [m + (p - m) * s for p in o.v]


def knicke(formen_, punkt, dreh):
    """Dreht Teile um ein Gelenk."""
    m = lage(punkt, dreh) @ Matrix.Translation(-V(punkt))
    for o in formen_:
        o.v = [m @ p for p in o.v]


def wirf(liste, formen_, ort):
    liste += [o.um(ort) for o in formen_]


def kurve(punkte, teile):
    """Weicher Linienzug durch die Punkte (Catmull-Rom)."""
    p = [V(q) for q in punkte]
    aus = []
    for k in range(teile + 1):
        s = k / teile * (len(p) - 1)
        i = min(int(s), len(p) - 2)
        t = s - i
        b, d = p[i], p[i + 1]
        a = p[i - 1] if i else b * 2 - d
        e = p[i + 2] if i + 2 < len(p) else d * 2 - b
        aus.append(((b * 2) + (d - a) * t + (a * 2 - b * 5 + d * 4 - e) * t * t + (b * 3 - a - d * 3 + e) * t ** 3) / 2)
    return aus


def rippenhorn(punkte, r, c, spitze_c=None, teile=9, n=5, ende=0.004, rille=0.86):
    """Horn mit gefalteten Wachstumsringen."""
    weg = kurve(punkte, teile)
    aus = []
    schnitt = round(teile * 0.68) if spitze_c else teile
    rad = [(r + (ende - r) * (i / teile) ** 1.15) * (1 if i % 2 == 0 else rille) for i in range(teile + 1)]
    for a, b, farbe_ in ((0, schnitt, c), (schnitt, teile, spitze_c)):
        if a == b:
            continue
        o = stab(weg[a:b + 1], rad[a:b + 1], farbe_, n=n, weich=1)
        o.toene = [(1.16 if i % 2 else 0.84) * (1.06 if k % 2 else 0.95) for i in range(b - a) for k in range(n)] + [1, 1]
        aus.append(o)
    return aus


def band(punkte, breiten, c, rueck=None, quer=(1, 0, 0), knick=0.3, aus=(0, 0, -1), teile=8, **kw):
    """Langes Papierband mit Mittelfalz entlang einer Kurve."""
    weg = kurve(punkte, teile)
    q0 = V(quer).normalized()
    raster = []
    for i, p in enumerate(weg):
        t = (weg[min(i + 1, teile)] - weg[max(i - 1, 0)]).normalized()
        q = q0 - t * q0.dot(t)
        q.normalize()
        s = i / teile * (len(breiten) - 1)
        k = min(int(s), len(breiten) - 2)
        w = breiten[k] + (breiten[k + 1] - breiten[k]) * (s - k)
        nn = q.cross(t)
        if nn.dot(V(aus)) < 0:
            nn = -nn
        raster.append([p - q * w, p + nn * w * knick, p + q * w])
    return bahn(raster, c, rueck=rueck, aus=aus, **kw)


def klinge(punkte, breiten, c, hoch=(0, 1, 0), dick=0.3):
    """Klinge mit Rautenschnitt entlang eines Linienzugs, auch im Zickzack."""
    h = V(hoch).normalized()
    p = [V(q) for q in punkte]
    acht = (p[-1] - p[0]).normalized()
    quer = acht.cross(h).normalized()
    ringe = [[q + h * w, q + quer * w * dick, q - h * w, q - quer * w * dick] for q, w in zip(p, breiten)]
    o = haut(ringe, c, drei=False)
    o.weich = 1
    o.toene = [((1.18, 0.86, 0.8, 1.1)[i]) * (1.06 if k % 2 else 0.96) for k in range(len(p) - 1) for i in range(4)] + [1, 1]
    return o


def waben(stufe, abbild, wackel=0.12):
    """Fünf- und Sechsecke rund um einen Körper: Basaltsäulen, abbild(Richtung) -> Punkt."""
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=stufe, radius=1)
    bm.verts.ensure_lookup_table()
    bm.faces.ensure_lookup_table()
    v = []
    for q in bm.faces:
        d = q.calc_center_median() + V([(zufall.random() - 0.5) * 2 * wackel for _ in range(3)])
        v.append(V(abbild(d.normalized())))
    f = []
    for e in bm.verts:
        um, k = [], e.link_loops[0]
        for _ in e.link_loops:
            um.append(k.face.index)
            k = k.link_loop_prev.link_loop_radial_next
        f.append(um)
    bm.free()
    return richte(Form(v, f, '#ffffff'))


def zug(profil, t):
    """Lineare Zwischenwerte aus einer Liste gleich langer Tupel."""
    s = max(0, min(0.9999, t)) * (len(profil) - 1)
    i = int(s)
    return [a + (b - a) * (s - i) for a, b in zip(profil[i], profil[i + 1])]


def neige(f, punkt, dreh):
    """Verlagert das Gewicht: der ganze Rumpf kippt über der Hüfte, das Schultergelenk wandert mit."""
    knicke(f.r + f.g, punkt, dreh)
    alt = V(f.meta['arm'])
    neu = lage(punkt, dreh) @ (alt - V(punkt))
    for o in f.ga:
        o.v = [p + neu - alt for p in o.v]
    f.meta['arm'] = [round(x, 4) for x in neu]


def pfanne(r, c, n=7, tief=-0.05, ab=()):
    """Bein, das oben als Kugel im Gelenk sitzt: dreht sich in der Hüfte, ohne sie zu durchstoßen."""
    ringe = [(math.sin(w) * r, math.cos(w) * r) for w in (0.75, 0.25, -0.25)]
    return haut([kreis(y, b, b, 0, n=n) for y, b in ringe] + [kreis(y, bx, bz, z, n=n) for y, bx, bz, z in ab], c)


# ---------- Golem: der heilige Fels mit dem Berg auf dem Rücken ----------
def steinhand(liste, w, s, c, d, gr=0.1, glut=None):
    """Schwere Steinhand: Ballen, drei Finger aus je zwei Blöcken, Daumen."""
    w = V(w)
    liste.append(papier(balken(w + V((0, gr * 0.5, 0)), w + V((0, -gr * 0.95, gr * 0.35)), (gr * 0.95, gr * 0.8), (gr * 1.3, gr * 0.72), c, bauch=0.12)))
    for k in (-1, 0, 1):
        a = w + V((k * gr * 0.86, -gr * 0.75, gr * 0.42))
        b = a + V((k * gr * 0.1, -gr * 0.85, gr * 0.5))
        e = b + V((-k * gr * 0.12, -gr * 0.8, -gr * 0.35))
        liste.append(papier(balken(a, b, (gr * 0.36, gr * 0.42), (gr * 0.42, gr * 0.46), c)))
        kuppe = balken(b + V((0, gr * 0.12, 0)), e, (gr * 0.38, gr * 0.4), (gr * 0.24, gr * 0.24), d)
        if glut is None:
            liste.append(papier(kuppe))
        else:
            glut.append(ohne_grat(kuppe, 0.15))
    a = w + V((-s * gr * 0.95, -gr * 0.1, gr * 0.5))
    b = a + V((-s * gr * 0.3, -gr * 0.8, gr * 0.5))
    liste.append(papier(balken(a, b, (gr * 0.36, gr * 0.38), (gr * 0.4, gr * 0.4), c)))
    kuppe = balken(b, b + V((s * gr * 0.25, -gr * 0.65, gr * 0.12)), (gr * 0.36, gr * 0.36), (gr * 0.2, gr * 0.2), d)
    if glut is None:
        liste.append(papier(kuppe))
    else:
        glut.append(ohne_grat(kuppe, 0.15))


def steinfaust(liste, w, s, c, d, gr=0.1, glut=None):
    """Geballte Steinfaust: Block, vier eingerollte Fingerblöcke, Daumen quer. glut: Farbe zwischen den Fingern."""
    w = V(w)
    e = lambda x, y, z: w + V((x, y, z)) * gr
    liste.append(papier(balken(e(0, 0.5, 0), e(0, -1.25, 0.1), (gr * 0.95, gr * 0.85), (gr * 1.25, gr * 0.9), c, bauch=0.1), streu=0.05))
    if glut is not None:
        glut.append(ohne_grat(balken(e(0, -0.4, 0.95), e(0, -1.2, 0.95), (gr * 1.1, gr * 0.22), (gr * 1.05, gr * 0.22), d), 0.15))
    for k in range(4):
        x = (k - 1.5) * 0.64
        liste.append(papier(balken(e(x, -0.12, 0.92), e(x, -0.98, 1.12), (gr * 0.27, gr * 0.34), (gr * 0.29, gr * 0.36), c), streu=0.05))
        liste.append(papier(balken(e(x, -1.0, 1.1), e(x * 0.96, -1.55, 0.5), (gr * 0.28, gr * 0.32), (gr * 0.24, gr * 0.26), c if glut is not None else d), streu=0.05))
    liste.append(papier(balken(e(-s * 1.2, -0.35, 0.35), e(-s * 0.95, -1.0, 1.3), (gr * 0.36, gr * 0.36), (gr * 0.32, gr * 0.32), c), streu=0.05))


def golem():
    H, S, D, T = '#c2bdc8', '#777089', '#544c68', '#2a2236'  # hell: Schultern, Fäuste, Brust. mittel: Rumpf. dunkel: Beine, Gesicht
    LICHT, MOOS = '#8af0ff', '#8a9a3a'
    f = Figur(gross=1.55, beinX=0.2, beinY=0.44, arm=[0.55, 1.05, 0.02], schwung=0.45)
    n = 9
    leib_ = papier(haut([kreis(0.40, 0.17, 0.15, 0.0, n=n, rau=0.05), kreis(0.54, 0.25, 0.2, 0.02, n=n, rau=0.05), kreis(0.70, 0.27, 0.22, 0.03, n=n, rau=0.05),
                         kreis(0.88, 0.42, 0.32, 0.06, n=n, rau=0.06, eck=0.85), kreis(1.06, 0.5, 0.36, 0.03, n=n, rau=0.05, eck=0.8), kreis(1.24, 0.38, 0.32, -0.04, n=n, rau=0.05)], S), knick=0.0)
    f.r.append(leib_)
    # zwei Brustplatten, überlappend wie ein gefalteter Kragen
    brust = []
    for s in (-1, 1):
        brust.append(papier(huelle([(s * 0.015, 1.02, 0.44), (s * 0.02, 0.8, 0.42), (s * 0.2, 0.73, 0.36), (s * 0.38, 0.86, 0.29), (s * 0.4, 1.06, 0.27), (s * 0.24, 1.17, 0.32),
                                    (s * 0.18, 0.95, 0.46), (s * 0.1, 0.9, 0.2), (s * 0.3, 1.0, 0.15)], H), streu=0.04))
    f.r += brust
    # Berg auf dem Rücken
    berg(f.r, (-0.1, 1.08, -0.17), 0.5, 0.98, '#625c80', '#fffaf2', (-0.12, -0.14), 5)
    berg(f.r, (0.25, 1.1, -0.2), 0.27, 0.42, '#565072', '#f6f0f0', (0.05, -0.08), 4)
    # Pilgerweg im Zickzack den Berg hinauf, darunter das Bergzeichen: der Rücken erzählt weiter
    berge = baum_aus(f.r[-4:])
    for p in ([(-0.3, 1.02, 0), (0.0, 1.13, 0), (-0.32, 1.27, 0), (-0.06, 1.4, 0), (-0.26, 1.52, 0), (-0.13, 1.62, 0)],):
        f.r.append(spur(berge, p, (0, 0, 1), 0.014, '#d8c8b4', ab=0.008, spitz=(1, 0.4), schritt=0.04))
    # Kopf: Steinmaske tief zwischen den Schultern
    ky, kz = 1.25, 0.42
    k0, g0 = len(f.r), len(f.g)
    f.r.append(papier(haut([kreis(ky - 0.13, 0.19, 0.16, kz - 0.18, n=6), kreis(ky + 0.04, 0.13, 0.11, kz - 0.1, n=6)], D)))
    f.r.append(papier(huelle([(s * 0.13, ky + 0.13, kz - 0.06) for s in (-1, 1)] + [(s * 0.17, ky + 0.0, kz - 0.02) for s in (-1, 1)] + [(s * 0.12, ky - 0.14, kz + 0.02) for s in (-1, 1)] +
                             [(s * 0.1, ky + 0.02, kz + 0.1) for s in (-1, 1)] + [(0, ky + 0.19, kz - 0.06), (0, ky, kz - 0.25), (0, ky - 0.1, kz + 0.12)], D)))
    for s in (-1, 1):
        f.r.append(papier(huelle([(s * 0.0, ky + 0.045, kz + 0.17), (s * 0.0, ky + 0.12, kz + 0.12), (s * 0.12, ky + 0.09, kz + 0.14), (s * 0.19, ky + 0.12, kz + 0.02), (s * 0.12, ky + 0.17, kz + 0.02), (s * 0.18, ky + 0.06, kz + 0.0), (0, ky + 0.1, kz)], H)))  # Braue
        f.r.append(papier(huelle([(s * 0.05, ky - 0.045, kz + 0.14), (s * 0.13, ky - 0.0, kz + 0.1), (s * 0.17, ky - 0.05, kz + 0.02), (s * 0.12, ky - 0.13, kz + 0.06), (s * 0.05, ky - 0.09, kz + 0.13), (s * 0.08, ky - 0.05, kz)], H)))  # Wange
        f.g.append(huelle([(s * 0.035, ky + 0.022, kz + 0.115), (s * 0.115, ky + 0.052, kz + 0.105), (s * 0.12, ky + 0.02, kz + 0.1), (s * 0.06, ky - 0.002, kz + 0.12), (s * 0.08, ky + 0.02, kz + 0.05)], LICHT))
    f.r.append(papier(huelle([(-0.022, ky + 0.07, kz + 0.14), (0.022, ky + 0.07, kz + 0.14), (-0.042, ky - 0.05, kz + 0.16), (0.042, ky - 0.05, kz + 0.16), (0, ky - 0.03, kz + 0.215), (0, ky, kz)], H)))  # Nase
    f.r.append(papier(huelle([(-0.11, ky - 0.13, kz + 0.1), (0.11, ky - 0.13, kz + 0.1), (-0.08, ky - 0.2, kz + 0.1), (0.08, ky - 0.2, kz + 0.1), (0, ky - 0.12, kz + 0.17), (0, ky - 0.2, kz + 0.16), (0, ky - 0.16, kz)], '#746c86')))  # Kiefer
    bart = []
    for i in range(3):  # Moosbart
        x = (i - 1) * 0.075
        l = 0.25 - abs(i - 1) * 0.08
        bart += schuppe((x + 0.05, ky - 0.155, kz + 0.14 - abs(x) * 0.5), (x - 0.05, ky - 0.155, kz + 0.14 - abs(x) * 0.5), (x * 1.2, ky - 0.17 - l, kz + 0.13 - abs(x) * 0.4), (0, 0, 0.035), MOOS, '#c2c85a')
    f.r += wehen(bart, (0, ky - 0.15, kz + 0.12), 0.25)
    knicke(f.r[k0:] + f.g[g0:], (0, ky - 0.1, kz - 0.15), (0.04, -0.2, -0.16))  # Blick bleibt auf dem Weg, Kopf gegen die Schulter geneigt
    # Schreinseil um die Hüfte, Shide daran
    um = [V((math.sin(i / 10 * TAU) * 0.29, 0.67 + math.cos(i / 10 * TAU) * -0.03, 0.03 + math.cos(i / 10 * TAU) * 0.26)) for i in range(10)]
    f.r.append(seil(um, 0.042, '#dcbc7c', teile=30))
    streifen = []
    for x, z, s in ((-0.1, 0.33, -1), (0.1, 0.33, 1)):
        shide(streifen, (x - s * 0.05, 0.635, z), 0.19, c='#ffffff', seite=s, glieder=3)
    f.r += wehen(streifen, [(-0.1, 0.63, 0.33), (0.1, 0.63, 0.33)], 0.6)
    # Risse und Runen
    b = baum_aus(brust + [leib_])
    rune(f.r, f.g, b, 'berg', (0.24, 0.94, 0), 0.2, (0, 0, -1), LICHT, breite=0.016, tief=T)
    for zug_, br in (([(-0.36, 1.12, 0), (-0.27, 1.03, 0), (-0.3, 0.96, 0), (-0.17, 0.87, 0), (-0.2, 0.8, 0), (-0.09, 0.74, 0)], 0.019), ([(-0.3, 0.96, 0), (-0.37, 0.88, 0), (-0.35, 0.82, 0)], 0.011)):
        riss(f.r, f.g, b, zug_, (0, 0, -1), br, LICHT, tief=T)

    def arm_(liste, s):
        t = [papier(huelle([(s * -0.14, 0.12, 0.13), (s * -0.12, 0.14, -0.14), (s * 0.12, 0.2, -0.1), (s * 0.13, 0.19, 0.1), (s * 0.24, 0.04, 0.1), (s * 0.24, 0.05, -0.12), (s * 0.16, -0.16, 0.12), (s * 0.15, -0.15, -0.12),
                            (s * -0.1, -0.14, 0.1), (s * -0.1, -0.13, -0.1), (s * 0.02, 0.02, 0.2), (s * 0.02, 0.02, -0.2)], H), streu=0.05),
             papier(balken((s * 0.06, -0.08, 0), (s * 0.13, -0.4, 0.0), (0.12, 0.125), (0.1, 0.11), D)),
             papier(huelle([(s * 0.03, -0.32, 0.1), (s * 0.05, -0.33, -0.12), (s * 0.24, -0.29, -0.1), (s * 0.26, -0.3, 0.08), (s * 0.36, -0.48, 0.06), (s * 0.33, -0.5, -0.12), (s * -0.03, -0.52, 0.1), (s * 0.0, -0.5, -0.1),
                            (s * 0.27, -0.74, 0.12), (s * 0.26, -0.73, -0.03), (s * 0.05, -0.74, 0.12), (s * 0.06, -0.73, -0.03), (s * 0.17, -0.46, 0.2), (s * 0.15, -0.5, -0.18)], H), streu=0.05)]
        (steinhand if s < 0 else steinfaust)(t, (s * 0.165, -0.76, 0.06), s, H, H if s < 0 else S, 0.115 if s < 0 else 0.135)
        b = baum_aus([t[2]])
        g = []
        rune(t, g, b, 'raute' if s < 0 else 'pfeil', (s * 0.2, -0.52, 0.1), 0.19, (-s * 0.35, 0, -1), LICHT, breite=0.016, tief=T)
        j = len(t)
        for i in range(5):  # Moospolster fließt über die Schulter
            w = i / 5 * TAU + 0.3
            d, q = V((math.sin(w), 0, math.cos(w))), V((math.cos(w), 0, -math.sin(w)))
            m = V((s * 0.03, 0.2, 0))
            t += schuppe(m - q * 0.09 + d * 0.015, m + q * 0.09 + d * 0.015, m + d * (0.19 + 0.05 * (i % 2)) - V((0, 0.06 + 0.06 * (i % 2), 0)), d * 0.01 + V((0, 0.03, 0)), MOOS, '#c2c85a')
        # links hängt die Hand schwer nach vorn über dem Boden, rechts ist die Faust geballt und angewinkelt
        knicke(t[2:j] + g, (s * 0.13, -0.36, 0), (-0.52, 0.12, -0.05) if s < 0 else (-0.85, -0.25, 0))
        liste += t
        return g

    links = []
    g = arm_(links, -1)
    wirf(f.r, links, (-0.55, 1.05, 0.02))
    wirf(f.g, g, (-0.55, 1.05, 0.02))
    g = arm_(f.a, 1)
    wirf(f.ga, g, f.meta['arm'])
    for h, x, z, n_ in ((0.5, 0.36, -0.12, -0.4), (0.32, 0.45, -0.18, -0.8)):
        f.r.append(kristall_k(h * 0.2, h, '#7ad8f4', (x + 0.03, 1.27, z), (-0.35, 0, n_)))
    # Moos, Kiefern und ein Schreintor auf der linken Schulter
    torii(f.r, (-0.58, 1.25, 0.03), 0.27, 0.35, 0.05)
    kiefer(f.r, (0.36, 1.18, 0.1), 0.32, '#7f9440', neig=0.2)
    f.b += [papier(pfanne(0.13, D, ab=((-0.14, 0.125, 0.13, 0.03), (-0.24, 0.1, 0.1, 0.03))), streu=0.05),
            papier(huelle([(-0.1, -0.13, 0.1), (0.1, -0.13, 0.1), (0, -0.04, 0.14), (0, -0.15, 0.21), (0, -0.26, 0.17), (-0.07, -0.21, 0.14), (0.07, -0.21, 0.14), (0, -0.14, 0)], S)),
            papier(haut([kreis(-0.18, 0.1, 0.1, 0.03, n=7), kreis(-0.28, 0.15, 0.135, 0.02, n=7, rau=0.04), kreis(-0.44, 0.175, 0.155, 0.02, n=7)], S), streu=0.05)]
    for k in (-1, 0, 1):
        f.b.append(papier(huelle([(k * 0.105 + x, -0.44, z) for x in (-0.05, 0.05) for z in (0.08, 0.22 - abs(k) * 0.02)] + [(k * 0.105 + x, -0.35, 0.1) for x in (-0.045, 0.045)] + [(k * 0.105, -0.37, 0.2)], S)))
    neige(f, (0, 0.5, 0), (0.05, 0.16, 0.11))
    return f


# ---------- Magma: ein Vulkan auf zwei Beinen ----------
def magma():
    F1, F2, WAND = '#544050', '#6c4c52', '#d24a18'
    GELB, OR, RO = '#ffb932', '#ff861e', '#e0401a'
    f = Figur(gross=1.3, beinX=0.2, beinY=0.4, arm=[0.44, 0.97, 0.02], schwung=0.45)
    profil = [(0.3, 0.1, 0.0), (0.36, 0.3, 0.02), (0.5, 0.45, 0.06), (0.68, 0.48, 0.08), (0.86, 0.42, 0.04), (1.04, 0.32, -0.02), (1.2, 0.24, -0.06), (1.34, 0.2, -0.08), (1.36, 0.02, -0.08)]

    def berg_(d):
        y, r, z = zug(profil, 0.5 + math.asin(max(-1, min(1, d.y))) / math.pi)
        q = math.hypot(d.x, d.z) or 1
        return (d.x / q * r, y, d.z / q * r * 0.9 + z)
    k = waben(2, berg_)
    maul = lambda m, n: (abs(m.x) < 0.27 and 0.5 < m.y < 0.72 and m.z > 0.2) or m.y > 1.3
    f.r += platten(k, F1, WAND, 0.02, 0.035, 0.05, weg=maul)
    f.g.append(schrumpf(k, 0.02, OR))
    # Kraterrand: aufgefaltete Zacken
    for i in range(8):
        w = i / 8 * TAU + 0.2
        d, q = V((math.sin(w), 0, math.cos(w))), V((math.cos(w), 0, -math.sin(w)))
        m = V((0, 1.27, -0.08)) + d * 0.2
        h = 0.14 + zufall.random() * 0.12
        f.r.append(papier(huelle([m - q * 0.09 - V((0, 0.06, 0)), m + q * 0.09 - V((0, 0.06, 0)), m + d * 0.05 - V((0, 0.05, 0)), m - q * 0.05 + d * 0.05 + V((0, h * 0.6, 0)), m + q * 0.04 + d * 0.07 + V((0, h, 0)),
                                  m - d * 0.05 + V((0, h * 0.2, 0))], F2 if i % 2 else F1)))
    # Feuer im Krater, vom Lauf nach hinten gezogen
    feuer = []
    for x, z, h, b, s in ((0, -0.06, 0.62, 0.085, 1), (-0.1, -0.02, 0.42, 0.065, -1), (0.1, -0.05, 0.46, 0.065, 1), (0.03, 0.05, 0.32, 0.055, -1), (-0.03, -0.17, 0.36, 0.06, 1)):
        zunge(feuer, kurve([(x, 1.22, z), (x * 1.5 + s * 0.05, 1.22 + h * 0.38, z), (x * 1.6 - s * 0.05, 1.22 + h * 0.72, z - 0.08), (x * 2 + s * 0.07, 1.22 + h, z - 0.2)], 5), b, (GELB, OR, RO))
    f.g += wehen(feuer, (0, 1.26, -0.06), 0.8)
    # Lavaläufe über die Schollen
    b = baum_aus([k])
    for pkt, br in (([(-0.12, 1.3, 0), (-0.15, 1.12, 0), (-0.11, 0.98, 0)], 0.03), ([(0.14, 1.3, 0), (0.17, 1.16, 0), (0.22, 1.03, 0), (0.2, 0.93, 0)], 0.034)):
        f.g.append(spur(b, pkt, (0, 0, -1), br, GELB, ab=0.05, spitz=(1, 0.5)))
    for x, l in ((-0.09, 0.13), (0.12, 0.09)):  # Lava tropft über die Lippe
        zunge(f.g, [(x, 0.51, 0.55), (x * 1.05, 0.5 - l * 0.4, 0.575), (x * 1.05, 0.5 - l, 0.545)], 0.022, (GELB, OR))
    # Gesicht: schwere Brauen, Schlitzaugen, breites Maul mit Steinzähnen
    for s in (-1, 1):
        f.r.append(papier(huelle([(s * 0.02, 0.86, 0.56), (s * 0.02, 0.94, 0.5), (s * 0.2, 0.98, 0.46), (s * 0.33, 1.02, 0.32), (s * 0.3, 0.9, 0.36), (s * 0.16, 0.89, 0.53), (s * 0.1, 0.9, 0.3)], F2)))
        f.r.append(papier(huelle([(s * 0.1, 0.73, 0.5), (s * 0.2, 0.8, 0.5), (s * 0.34, 0.78, 0.4), (s * 0.36, 0.64, 0.38), (s * 0.27, 0.68, 0.46), (s * 0.2, 0.72, 0.3)], F2)))
        f.r.append(huelle([(s * 0.05, 0.86, 0.505), (s * 0.3, 0.93, 0.4), (s * 0.29, 0.8, 0.42), (s * 0.08, 0.78, 0.49), (s * 0.17, 0.85, 0.3)], '#1e1018'))
        f.g.append(huelle([(s * 0.075, 0.845, 0.52), (s * 0.24, 0.9, 0.455), (s * 0.22, 0.835, 0.47), (s * 0.13, 0.81, 0.51), (s * 0.15, 0.85, 0.54), (s * 0.16, 0.85, 0.4)], GELB))
    f.r.append(papier(huelle([(-0.05, 0.74, 0.54), (0.05, 0.74, 0.54), (0, 0.86, 0.55), (0, 0.76, 0.62), (0, 0.8, 0.4)], F2)))
    f.r.append(papier(huelle([(s * 0.26, 0.55, 0.42) for s in (-1, 1)] + [(s * 0.3, 0.48, 0.4) for s in (-1, 1)] + [(s * 0.14, 0.5, 0.58) for s in (-1, 1)] + [(s * 0.12, 0.4, 0.5) for s in (-1, 1)] + [(0, 0.42, 0.3)], F2)))
    for i, x in enumerate((-0.2, -0.1, 0.0, 0.1, 0.2)):
        z = 0.53 - x * x * 2.2
        f.r.append(ohne_grat(huelle([(x - 0.035, 0.735, z - 0.02), (x + 0.035, 0.735, z - 0.02), (x, 0.735, z + 0.03), (x, 0.735, z - 0.05), (x, 0.645 - 0.02 * (i % 2 == 0), z)], '#d8c0a8')))
    for i, x in enumerate((-0.15, -0.05, 0.05, 0.15)):
        z = 0.54 - x * x * 2.2
        f.r.append(ohne_grat(huelle([(x - 0.04, 0.5, z - 0.02), (x + 0.04, 0.5, z - 0.02), (x, 0.5, z + 0.03), (x, 0.5, z - 0.05), (x, 0.61 + 0.025 * (abs(x) > 0.1), z)], '#d8c0a8')))

    def arm_(liste, licht, s):
        liste.append(papier(huelle([(s * a, b_, c) for a, b_, c in ((-0.1, 0.1, 0.1), (-0.08, 0.12, -0.12), (0.12, 0.16, 0.0), (0.2, 0.02, 0.1), (0.2, 0.02, -0.1), (0.1, -0.13, 0.1), (0.1, -0.13, -0.1), (-0.06, -0.1, 0), (0.05, 0.02, 0.16))], F1), knick=0.03))
        for x, h, w in ((0.0, 0.17, -0.1), (0.09, 0.26, -0.45), (0.17, 0.17, -0.9)):  # Basaltnadeln
            q = V((-math.sin(w) * s, math.cos(w), -0.25))
            liste.append(ohne_grat(stab([V((s * x, 0.06, 0)), V((s * x, 0.06, 0)) + q * h * 0.6, V((s * x, 0.06, 0)) + q * h], [0.055, 0.045, 0.012], F2, n=5)))
        licht.append(stab([(s * 0.06, -0.05, 0), (s * 0.13, -0.22, 0.0), (s * 0.18, -0.36, 0.04)], [0.09, 0.055, 0.09], OR, n=6))
        for t in (0.3, 0.62):
            m = V((s * 0.06, -0.05, 0)).lerp(V((s * 0.18, -0.34, 0.03)), t)
            liste.append(papier(balken(m + V((0, 0.045, 0)), m - V((0, 0.045, 0)), (0.095, 0.09), (0.08, 0.08), F1)))
        achse = V((s * 0.12, -1, 0.22)).normalized()
        q, u = V((1, 0, 0)), V((1, 0, 0)).cross(achse)
        o = V((s * 0.21, -0.5, 0.07))
        kern = waben(1, lambda d: o + achse * d.y * 0.22 + (q * d.x + u * d.z) * (0.17 + 0.03 * d.y), 0.1)
        liste += platten(kern, F1, WAND, 0.02, 0.035, 0.05)
        licht.append(schrumpf(kern, 0.02, OR))
        w = o + achse * 0.24
        (steinhand if s < 0 else steinfaust)(liste, (w.x, w.y, w.z), s, F2, OR, 0.105 if s < 0 else 0.125, glut=licht)
    links, lg = [], []
    arm_(links, lg, -1)
    knicke(links[6:] + lg[1:], (-0.18, -0.34, 0.03), (-0.4, 0.1, -0.1))
    wirf(f.r, links, (-0.44, 0.97, 0.02))
    wirf(f.g, lg, (-0.44, 0.97, 0.02))
    g = []
    arm_(f.a, g, 1)
    knicke(f.a[6:] + g[1:], (0.18, -0.34, 0.03), (-0.95, -0.2, 0))  # Faust angewinkelt
    wirf(f.ga, g, f.meta['arm'])
    f.b += [ohne_grat(pfanne(0.12, F1, ab=((-0.12, 0.115, 0.115, 0.02), (-0.2, 0.09, 0.09, 0.03)))),
            papier(haut([kreis(-0.13, 0.1, 0.1, 0.03, n=6), kreis(-0.24, 0.145, 0.13, 0.02, n=6, rau=0.05), kreis(-0.4, 0.16, 0.145, 0.02, n=6)], F2))]
    for k in (-1, 0, 1):
        f.b.append(papier(huelle([(k * 0.1 + x, -0.4, z) for x in (-0.045, 0.045) for z in (0.07, 0.21 - abs(k) * 0.02)] + [(k * 0.1 + x, -0.31, 0.1) for x in (-0.035, 0.035)], F1)))
    neige(f, (0, 0.42, 0), (0.03, 0.13, 0.1))
    return f


# ---------- Yeti: Gebetsberg aus gefaltetem Fell, Unterarme wie Lawinen ----------
def yeti():
    W, B1, B2, HT, HT2 = '#fbfcff', '#cddff8', '#8fb4e4', '#7088bc', '#4a5c92'
    f = Figur(gross=1.35, beinX=0.18, beinY=0.5, arm=[0.48, 1.1, 0.02], schwung=0.42)
    profil = [(0.5, 0.17, 0.15, 0.0), (0.58, 0.28, 0.25, 0.02), (0.74, 0.32, 0.28, 0.05), (0.92, 0.41, 0.34, 0.06), (1.1, 0.46, 0.36, 0.02), (1.28, 0.37, 0.32, -0.05), (1.42, 0.12, 0.12, -0.1)]

    def fell(u, v, ab=0.0):
        y, bx, bz, z = zug(profil, v)
        w = u * TAU
        return V((math.sin(w) * (bx + ab), y, math.cos(w) * (bz + ab) + z))
    f.r.append(haut([[fell(i / 12, k / 6) for i in range(12)] for k in range(7)], B1, drei=False))
    for j, (v, n, lang) in enumerate(((0.32, 11, 0.32), (0.54, 10, 0.34), (0.76, 10, 0.36), (0.97, 9, 0.38))):  # wenige, große Fellblätter
        for i in range(n):
            u = (i + 0.5 * (j % 2)) / n
            if min(u, 1 - u) < (0.0, 0.2, 0.21, 0.2)[j] or j > 1 and abs(u % 0.5 - 0.25) < 0.05:  # Platz für Gesicht, Bauchfalten und Achseln
                continue
            d = 0.6 / n
            lg = lang * (0.92 + zufall.random() * 0.25)
            m = fell(u, v)
            aussen = V((m.x, 0.02, m.z + 0.03)).normalized()
            f.r += wehen(schuppe(fell(u - d, v, -0.02), fell(u + d, v, -0.02), fell(u + 0.008, max(0, v - lg), 0.075 if j else 0.12) - V((0, 0.1 if j == 0 else 0, 0)), aussen * 0.075, misch(B1, W, min(1, (j + 1) / 2)), B2, anteil=0.76, sanft=0.8), [fell(u - d, v), fell(u, v), fell(u + d, v)], 0.3)
    lamellen(f.r, (0, 0.95, 0.45), (0, -0.2, 1), (1, 0, 0), 0.29, 0.17, 3, (W, '#dfe9fb'), B2, weit=0.0, bogen_=0.38, wuchs=-0.14)
    # Mähne: aufgestellte Blätter vom Nacken über den Rücken
    maehne = []
    for yy, zz, h, b_ in ((1.36, 0.1, 0.27, 0.1), (1.4, -0.08, 0.36, 0.13), (1.32, -0.25, 0.36, 0.13), (1.14, -0.34, 0.3, 0.11)):
        ri = V((0, 1.0, -0.75 if zz > -0.2 else -1.3)).normalized()
        for s in (-1, 1):
            m = V((s * b_ * 0.55, yy, zz))
            a = m + ri * h + V((s * b_ * 0.9, 0, 0))
            for p0, p1, r0, r1, farbe_ in ((m, m.lerp(a, 0.66), b_ * 0.95, b_ * 0.42, W), (m.lerp(a, 0.66), a, b_ * 0.42, 0.003, B2)):
                o = stab([p0, p1], [r0, r1], farbe_, n=4, weich=1)
                o.toene = [1.12, 0.9, 1.0, 0.84, 1, 1]
                o.f, o.toene = o.f[:4], o.toene[:4]
                maehne.append(o)
    f.r += wehen(maehne, [(0, 1.36, 0.1), (0, 1.4, -0.08), (0, 1.32, -0.25), (0, 1.14, -0.34)], 0.3)
    for s in (-1, 1):  # Eiszapfen wachsen aus den Schulterblättern
        for x, h, w in ((0.17, 0.5, 0.35), (0.28, 0.36, 0.7), (0.12, 0.3, 0.15)):
            f.r.append(kristall_k(0.06 + h * 0.05, h, '#8edcff', (s * x, 1.24, -0.28), (-0.7, 0, -s * w)))
    # Kopf: vorgeschoben, dunkles Gesicht
    y, z = 1.13, 0.4
    k0, g0 = len(f.r), len(f.g)
    f.r.append(papier(huelle([(s * 0.12, y + 0.13, z) for s in (-1, 1)] + [(s * 0.15, y, z + 0.02) for s in (-1, 1)] + [(s * 0.12, y - 0.13, z + 0.03) for s in (-1, 1)] + [(s * 0.08, y + 0.02, z + 0.1) for s in (-1, 1)] +
                             [(0, y + 0.17, z), (0, y, z - 0.2), (0, y - 0.15, z + 0.08)], HT2)))
    for s in (-1, 1):
        f.r.append(papier(huelle([(0, y + 0.05, z + 0.17), (0, y + 0.12, z + 0.13), (s * 0.12, y + 0.1, z + 0.14), (s * 0.18, y + 0.14, z + 0.03), (s * 0.17, y + 0.07, z + 0.03), (s * 0.08, y + 0.16, z + 0.06), (0, y + 0.1, z)], HT)))
        f.r.append(papier(huelle([(s * 0.04, y - 0.05, z + 0.15), (s * 0.11, y - 0.005, z + 0.12), (s * 0.165, y - 0.04, z + 0.05), (s * 0.13, y - 0.1, z + 0.08), (s * 0.05, y - 0.09, z + 0.15), (s * 0.08, y - 0.05, z)], HT)))
        f.g.append(ohne_grat(huelle([(s * 0.035, y + 0.016, z + 0.125), (s * 0.118, y + 0.054, z + 0.112), (s * 0.12, y + 0.015, z + 0.105), (s * 0.06, y - 0.01, z + 0.135), (s * 0.08, y + 0.02, z + 0.05)], '#7af0ff')))
        f.r.append(papier(huelle([(s * 0.055, y - 0.14, z + 0.15), (s * 0.105, y - 0.14, z + 0.13), (s * 0.08, y - 0.14, z + 0.18), (s * 0.095, y - 0.0, z + 0.19)], '#fff6e4')))  # Hauer
        weg = [(s * 0.12, y + 0.13, z - 0.02), (s * 0.27, y + 0.23, z - 0.08), (s * 0.38, y + 0.12, z - 0.06), (s * 0.37, y - 0.03, z + 0.05), (s * 0.3, y - 0.06, z + 0.16), (s * 0.33, y + 0.05, z + 0.27)]
        f.r += rippenhorn(weg, 0.08, '#6c6484', '#f4e6cc', teile=11, n=6)
    f.r.append(papier(huelle([(-0.03, y + 0.05, z + 0.14), (0.03, y + 0.05, z + 0.14), (-0.05, y - 0.045, z + 0.16), (0.05, y - 0.045, z + 0.16), (0, y - 0.01, z + 0.2), (0, y, z)], HT2)))
    f.r.append(papier(huelle([(s * 0.12, y - 0.12, z + 0.1) for s in (-1, 1)] + [(s * 0.09, y - 0.125, z + 0.17) for s in (-1, 1)] + [(s * 0.07, y - 0.2, z + 0.13) for s in (-1, 1)] + [(0, y - 0.16, z)], HT)))
    bart = []
    for i in range(5):  # Eisbart
        x = (i - 2) * 0.052
        bart += schuppe((x + 0.036, y - 0.17, z + 0.15 - abs(x) * 0.6), (x - 0.036, y - 0.17, z + 0.15 - abs(x) * 0.6), (x * 1.25, y - 0.34 + abs(x) * 0.7, z + 0.15 - abs(x) * 0.5), (0, 0, 0.03), W, B2)
    f.r += wehen(bart, (0, y - 0.17, z + 0.12), 0.25)
    for i in range(7):  # Fellkranz ums Gesicht
        w = (i / 6 - 0.5) * 3.7
        d, q = V((math.sin(w), math.cos(w), 0)), V((math.cos(w), -math.sin(w), 0))
        m = V((0, y + 0.03, z - 0.01)) + d * 0.13
        f.r += schuppe(m - q * 0.075, m + q * 0.075, m + d * 0.2 + V((0, 0, -0.05)), (0, 0, 0.05), W, B1, anteil=0.7)
    wachse(f.r[k0:] + f.g[g0:], (0, y - 0.05, z - 0.1), 1.32)

    def arm_(liste, s):
        fa, fb, h = V((s * 0.13, -0.24, -0.02)), V((s * 0.19, -0.48, 0.06)), V((s * 0.2, -0.68, 0.11))
        liste.append(stab([(0, 0.02, 0), fa, fb], [0.14, 0.165, 0.2], B1, n=7, weich=60))
        n0 = len(liste)
        faust(liste, h, 0.25, HT, None, vor=(0, -1, 0.35), hoch=(s * 0.5, 0.2, 1), daumen=s)
        for o in liste[n0:]:  # auch die Faust ist gefaltet, nicht geknetet
            ohne_grat(o, 0.07)
        p = kurve([(0, 0.12, 0), fa, fb], 20)
        for j, (t, r, lang) in enumerate(((0.8, 0.172, 0.27), (0.45, 0.148, 0.29), (0.08, 0.115, 0.3))):
            i0 = int(t * 20)
            m = p[i0]
            ax = (p[i0 + 1] - p[i0 - 1]).normalized()
            q = (V((1, 0, 0)) - ax * ax.x).normalized()
            u = ax.cross(q)
            n = 8 if j < 2 else 7
            for i in range(n):
                w, d = (i + 0.5 * (j % 2)) / n * TAU, 2.6 / n

                def ri(a, rr):
                    return q * math.cos(a) * rr + u * math.sin(a) * rr
                liste += wehen(schuppe(m + ri(w - d, r), m + ri(w + d, r), m + ri(w, r * 1.52) + ax * lang * (0.9 + zufall.random() * 0.2), ri(w, 0.06), W, B2 if j < 1 else B1, anteil=0.74, sanft=0.55), [m + ri(w - d, r), m + ri(w, r), m + ri(w + d, r)], 0.35)
        liste.append(ohne_grat(brocken(0.145, HT2, h + V((-s * 0.1, -0.1, 0.02)), n=12, rau=0.05)))  # Handfläche füllt die Faust
    links = []
    arm_(links, -1)
    knicke(links, (0, 0, 0), (-0.22, 0, -0.06))
    wirf(f.r, links, (-0.48, 1.1, 0.02))
    arm_(f.a, 1)
    # Rotes Gebetsseil mit Glocke
    um = [fell(i / 10, 0.66, 0.075 + 0.055 * max(0, -math.cos(i / 10 * TAU))) + V((0, 0.06 - 0.22 * max(0, math.cos(i / 10 * TAU)) ** 1.5, 0)) for i in range(10)]
    f.r.append(seil(um, 0.034, '#c8342c', teile=22))
    f.r += [papier(brocken(0.075, GOLD, (0, 0.71, 0.5), n=14, rau=0.02, glanz=0.9)), ohne_grat(huelle([(-0.055, 0.69, 0.55), (0.055, 0.69, 0.55), (0, 0.68, 0.582), (0, 0.7, 0.582)], '#3a2020'))]
    # Beine: Fellhosen, breite Tatzen
    f.b.append(ohne_grat(pfanne(0.13, B2, ab=((-0.2, 0.125, 0.125, 0.04), (-0.44, 0.08, 0.08, -0.01)))))
    for j, (yy, r, l) in enumerate(((-0.17, 0.108, 0.22), (-0.03, 0.112, 0.24))):
        for i in range(7):
            w, d = (i + 0.5 * j) / 7 * TAU, 0.31 * TAU / 4
            r_ = lambda a, rr, h: V((math.sin(a) * rr, h, math.cos(a) * rr + 0.03))
            f.b += schuppe(r_(w - d, r, yy), r_(w + d, r, yy), r_(w, r * 1.5, yy - l), r_(w, 0.04, 0) - V((0, 0, 0.03)), W if j else B1, B1 if j else B2, anteil=0.7, sanft=0.6)
    f.b.append(papier(huelle([(-0.09, -0.5, -0.11), (0.09, -0.5, -0.11), (-0.13, -0.5, 0.1), (0.13, -0.5, 0.1), (-0.07, -0.37, -0.06), (0.07, -0.37, -0.06), (-0.08, -0.41, 0.1), (0.08, -0.41, 0.1)], HT)))
    for k in (-1, 0, 1):
        f.b += [papier(huelle([(k * 0.085 + x, -0.5, zz) for x in (-0.042, 0.042) for zz in (0.06, 0.18)] + [(k * 0.085 + x, -0.42, 0.09) for x in (-0.035, 0.035)] + [(k * 0.085, -0.44, 0.17)], HT)),
                zacke((k * 0.088, -0.47, 0.17), (k * 0.1, -0.5, 0.26), 0.024, '#fff6e4', n=4)]
    neige(f, (0, 0.55, 0), (0.02, 0.1, 0.06))
    return f


# ---------- Glutteufel: kleiner Leib, Feuermähne wie ein Kometenschweif ----------
def glutteufel():
    H1, H2, DK = '#d2452a', '#a82c28', '#561c28'
    GELB, OR, RO = '#ffb932', '#ff861e', '#e23a1a'
    f = Figur(gross=0.95, beinX=0.1, beinY=0.5, arm=[0.15, 0.8, 0.06], schwung=0.85)
    f.b += [glied([(0, 0.03, 0), (0, -0.2, 0.13)], [0.06, 0.026], H2), papier(huelle([(-0.03, -0.17, 0.13), (0.03, -0.17, 0.13), (0, -0.13, 0.145), (0, -0.23, 0.15), (0, -0.18, 0.19), (0, -0.2, 0.09)], DK)), glied([(0, -0.19, 0.125), (0, -0.37, -0.07)], [0.03, 0.022], '#7c2430'), glied([(0, -0.36, -0.07), (0, -0.47, 0.02)], [0.026, 0.024], DK),
            zacke((0, -0.35, -0.07), (0, -0.34, -0.17), 0.022, DK)]
    for k in (-1, 0, 1):
        f.b.append(stab([(k * 0.012, -0.465, 0.01), (k * 0.045, -0.462, 0.09), (k * 0.06, -0.5, 0.17)], [0.024, 0.021, 0.002], DK))
    bb = baum_aus(f.b[:1])
    for zug_ in ([(0.0, -0.02, 0), (-0.025, -0.07, 0), (0.005, -0.09, 0), (-0.01, -0.15, 0)],):  # Glutader am Schenkel
        f.b.append(spur(bb, zug_, (0, 0, -1), 0.009, '#ffa030', ab=0.005))
    # Oberschenkel: überlappende Glutschuppen nach außen, dazu Goldreif und Glutader
    for i, (yy, zz, br, l) in enumerate(((-0.12, 0.078, 0.034, 0.075), (-0.075, 0.048, 0.04, 0.08), (-0.03, 0.02, 0.044, 0.085))):
        f.b += schuppe((0.012 + br * 0.2, yy, zz + br), (0.012 + br * 0.2, yy, zz - br), (0.062 - i * 0.002, yy - l, zz + l * 0.5), (0.028, 0, 0), ('#e2622c', '#c23a28', H1)[i], '#ffc84a')
    f.b.append(ring(0.034, 0.008, GOLD, (0, -0.176, 0.116), (0.55, 0, 0), n=8, m=4, glanz=0.9))
    # Leib in S-Linie: Becken zurück, Brust vor
    f.r.append(papier(haut([kreis(0.43, 0.05, 0.045, -0.05, n=8), kreis(0.51, 0.125, 0.085, -0.04, n=8), kreis(0.6, 0.066, 0.05, -0.02, n=8), kreis(0.71, 0.12, 0.09, 0.05, n=8), kreis(0.82, 0.135, 0.085, 0.07, n=8), kreis(0.9, 0.05, 0.045, 0.09, n=8)], H1)))
    f.r.append(glied([(0, 0.86, 0.07), (0, 0.98, 0.14)], [0.055, 0.045], H1))
    bb = baum_aus([f.r[0]])  # Glutadern auf der Brust
    for zug_, br in (([(-0.05, 0.84, 0), (0.01, 0.76, 0), (-0.02, 0.7, 0), (0.015, 0.62, 0), (0, 0.56, 0)], 0.011), ([(0.01, 0.76, 0), (0.07, 0.8, 0)], 0.008), ([(-0.02, 0.7, 0), (-0.075, 0.71, 0)], 0.008)):
        f.g.append(spur(bb, zug_, (0, 0, -1), br, GELB, ab=0.009))
    # Kopf
    y, z, g = 1.04, 0.2, 0.17
    r0, g0 = len(f.r), len(f.g)
    f.r.append(papier(huelle([(0, y + g * 0.85, z - 0.03), (0, y + g * 0.2, z - g)] + [(s * a * g, y + b * g, z + c * g) for s in (-1, 1) for a, b, c in
               ((0.55, 0.75, 0.1), (0.95, 0.3, -0.1), (1.0, -0.05, 0.25), (0.62, -0.5, 0.45), (0.2, -0.78, 0.72), (0.4, 0.3, 0.75), (0.45, -0.1, 0.85))], H1)))
    bk = baum_aus([f.r[r0]])
    for s in (-1, 1):
        for dy in (0, 0.17):  # Kriegsbemalung auf den Wangen
            f.r.append(spur(bk, [(s * g * 0.36, y - g * (0.16 + dy), 0), (s * g * 0.88, y + g * (0.0 - dy * 0.9), 0)], (0, 0, -1), 0.009, '#ffb84a', ab=0.006, spitz=(0.2, 0.6)))
        f.r.append(papier(huelle([(s * 0.01, y + g * 0.12, z + g * 1.0), (s * 0.015, y + g * 0.4, z + g * 0.8), (s * g * 0.55, y + g * 0.55, z + g * 0.75), (s * g * 1.02, y + g * 0.66, z + g * 0.1), (s * g * 0.6, y + g * 0.34, z + g * 0.86), (s * g * 0.4, y + g * 0.4, z + g * 0.3)], H2)))
        f.r.append(huelle([(s * g * 0.12, y + g * 0.14, z + g * 0.86), (s * g * 0.85, y + g * 0.42, z + g * 0.52), (s * g * 0.8, y + g * 0.02, z + g * 0.6), (s * g * 0.3, y - g * 0.04, z + g * 0.87), (s * g * 0.5, y + g * 0.1, z + g * 0.3)], '#2a0c14'))
        f.g.append(huelle([(s * g * 0.2, y + g * 0.12, z + g * 0.93), (s * g * 0.76, y + g * 0.36, z + g * 0.66), (s * g * 0.7, y + g * 0.08, z + g * 0.72), (s * g * 0.4, y + g * 0.02, z + g * 0.9), (s * g * 0.48, y + g * 0.18, z + g * 0.94), (s * g * 0.5, y + g * 0.15, z + g * 0.4)], GELB))
        # Ohren: gefaltete Tüten
        f.r += schuppe((s * g * 0.86, y + g * 0.3, z - 0.02), (s * g * 0.86, y - g * 0.25, z + 0.0), (s * g * 2.5, y + g * 0.72, z - 0.14), (0, 0, 0.045), H1, DK, 0.72)
        # Hörner
        f.r += rippenhorn([(s * g * 0.5, y + g * 0.66, z + 0.05), (s * g * 1.05, y + g * 1.25, z + 0.07), (s * g * 1.0, y + g * 1.95, z + 0.02), (s * g * 0.55, y + g * 2.35, z + 0.06)], 0.038, DK, '#f0d8a8', teile=8, n=5)
    f.r.append(papier(huelle([(-0.022, y + g * 0.1, z + g * 0.9), (0.022, y + g * 0.1, z + g * 0.9), (0, y - g * 0.22, z + g * 1.45), (0, y - g * 0.3, z + g * 0.9), (0, y + g * 0.3, z + g * 0.88)], H1)))  # Hakennase
    mund = [(-0.72, -0.12, 0.58), (-0.45, -0.38, 0.72), (0, -0.48, 0.86), (0.45, -0.38, 0.72), (0.72, -0.12, 0.58)]
    unten = [(-0.4, -0.52, 0.68), (0, -0.66, 0.82), (0.4, -0.52, 0.68)]
    zu = lambda p, a=0.0: V((p[0] * g, y + p[1] * g, z + p[2] * g + a))
    f.g.append(huelle([zu(p, 0.016) for p in mund + unten] + [zu(p, -0.03) for p in unten], OR))
    for i, x in enumerate((-0.46, -0.24, 0.0, 0.24, 0.46)):  # Zähne im Grinsen
        yy, zz = y + g * (-0.47 + abs(x) * 0.34), z + g * (0.88 - abs(x) * 0.32) + 0.016
        f.r.append(huelle([(x * g - 0.012, yy, zz), (x * g + 0.012, yy, zz), (x * g, yy - (0.05 if i % 2 else 0.032), zz - 0.004), (x * g, yy, zz + 0.012)], '#fff0d8'))
    f.r.append(  # Ohrring
        ring(0.03, 0.007, GOLD, (g * 1.75, y + g * 0.2, z - 0.06), (0, 0, 1.2), n=8, m=4, glanz=0.9))
    # Feuermähne
    feuer, wurzeln = [], []
    for x, y1, zz, h, b in ((0, 0.1, -0.5, 0.62, 0.1), (-0.08, 0.02, -0.42, 0.44, 0.085), (0.08, 0.04, -0.46, 0.52, 0.085), (-0.05, 0.02, -0.62, 0.24, 0.08), (0.05, 0.0, -0.66, 0.34, 0.08), (0, -0.04, -0.52, 0.06, 0.07), (0, 0.1, -0.2, 0.52, 0.07), (-0.1, 0.06, -0.16, 0.34, 0.055), (0.1, 0.06, -0.2, 0.4, 0.055)):
        a = V((x * 0.9, y + g * 0.55 + y1 * 0.3, z - 0.04))
        dreh = 0.06 if x <= 0 else -0.06
        wurzeln.append(a)
        zunge(feuer, kurve([a, a + V((x * 0.8, h * 0.42, zz * 0.2)), a + V((x * 1.6 + dreh, h * 0.62, zz * 0.62)), a + V((x * 2.2 - dreh, h, zz))], 6), b, (GELB, OR, RO), quer=(1, 0, 0), dick=0.6)
    f.g += wehen(feuer, wurzeln, 0.85)
    knicke(f.r[r0:] + f.g[g0:], (0, y - g * 0.5, z), (0.08, -0.12, 0.13))  # schiefer Kopf, frecher Blick
    # Schwingen: kleine Fächer
    for s in (-1, 1):
        a = V((s * 0.05, 0.84, -0.03))
        n = 7
        innen_, aussen_ = [], []
        for i in range(n):
            w = 1.15 - i / (n - 1) * 1.75
            r = (0.5 if i % 2 == 0 else 0.35) * (1 - 0.05 * i)
            innen_.append(a + V((s * math.cos(w) * 0.03, math.sin(w) * 0.03, 0)))
            aussen_.append(a + V((s * math.cos(w) * r, math.sin(w) * r, -0.16 - (0.05 if i % 2 else 0.0))))
        mitte_ = [p.lerp(q, 0.55) + V((0, 0, 0.03 if i % 2 == 0 else -0.02)) for i, (p, q) in enumerate(zip(innen_, aussen_))]
        f.r += bahn([innen_, mitte_, aussen_], '#8c2430', rueck='#e8702a', aus=(0, 0, -1), rand=1.6)
        for i in (0, 2, 4):
            f.r.append(stab([innen_[i], mitte_[i], aussen_[i]], [0.014, 0.01, 0.003], DK, n=3))
    # Schwanz mit Pfeilspitze
    weg = kurve([(0, 0.48, -0.1), (0.03, 0.34, -0.26), (0.12, 0.34, -0.42), (0.16, 0.52, -0.46), (0.1, 0.62, -0.54)], 8)
    f.r.append(stab(weg, [0.034, 0.03, 0.026, 0.023, 0.02, 0.018, 0.016, 0.014, 0.012], H2, n=5))
    f.r.append(papier(huelle([(0.1, 0.6, -0.54), (0.17, 0.62, -0.53), (0.02, 0.63, -0.56), (0.06, 0.77, -0.6), (0.1, 0.65, -0.52), (0.09, 0.65, -0.58)], DK)))
    # Schurz aus Flammenpapier
    schurz = []
    for w, l in ((0, 0.27), (-0.75, 0.2), (0.75, 0.2), (math.pi, 0.22), (2.3, 0.17), (-2.3, 0.17)):
        d, q = V((math.sin(w), 0, math.cos(w))), V((math.cos(w), 0, -math.sin(w)))
        m = V((0, 0.53, -0.04)) + V((d.x * 0.12, 0, d.z * 0.09))
        schurz += schuppe(m - q * 0.06, m + q * 0.06, m + d * 0.09 - V((0, l, 0)), d * 0.03, '#e8782a', '#ffc84a')
    f.r += wehen(schurz, [(math.sin(k) * 0.12, 0.53, math.cos(k) * 0.09 - 0.04) for k in range(7)], 0.35)
    f.r.append(leib(DK, [(0.51, 0.125, 0.09, -0.04), (0.535, 0.135, 0.098, -0.04), (0.56, 0.105, 0.08, -0.035)], n=8))
    f.r.append(papier(huelle([(-0.035, 0.53, 0.05), (0.035, 0.53, 0.05), (0, 0.575, 0.045), (0, 0.485, 0.055), (0, 0.53, 0.085)], GOLD, glanz=0.8)))
    # linke Hand hält eine Flamme
    lk = []
    h = V((-0.17, -0.2, 0.26))
    lk += [glied([(0, 0, 0), (-0.13, -0.24, 0.05)], [0.038, 0.024], H2), glied([(-0.13, -0.24, 0.05), h], [0.026, 0.02], '#7c2430'), zacke((-0.13, -0.23, 0.04), (-0.17, -0.27, -0.05), 0.02, DK)]
    hand(lk, h, (-0.1, 0.1, 1), (0, 1, 0.1), '#7c2430', g=0.085, kruemm=0.5, daumen=1, nagel=DK)
    wirf(f.r, lk, (-0.15, 0.8, 0.06))
    o = V((-0.15, 0.8, 0.06)) + h + V((-0.01, 0.045, 0.07))
    glut = []
    zunge(glut, kurve([o, o + V((0.04, 0.09, 0)), o + V((-0.03, 0.17, -0.01)), o + V((0.02, 0.27, -0.05))], 5), 0.05, (GELB, OR, RO))
    zunge(glut, kurve([o + V((0.02, 0, 0)), o + V((0.07, 0.07, 0)), o + V((0.05, 0.16, -0.03))], 4), 0.032, (GELB, OR, RO))
    f.g += wehen(glut, o, 0.6)
    # rechter Arm mit Dreizack
    ax = V((0.12, 1, 0.12)).normalized()
    p = V((0.15, -0.3, 0.17))
    w = griff(f.a, p, ax, (-1, 0, -0.6), 0.017, '#7c2430', g=0.085, nagel=DK)
    f.a += [glied([(0, 0, 0), (0.12, -0.26, -0.02)], [0.038, 0.024], H2), glied([(0.12, -0.26, -0.02), w], [0.026, 0.02], '#7c2430'), zacke((0.12, -0.25, -0.02), (0.17, -0.28, -0.1), 0.02, DK)]
    f.a.append(stab([p - ax * 0.42, p - ax * 0.1, p + ax * 0.42], [0.01, 0.016, 0.016], '#3a1a22', n=5))
    f.a.append(papier(huelle([p + ax * 0.4 + V((x, 0, 0)) for x in (-0.03, 0.03)] + [p + ax * 0.4 + V((0, 0, x)) for x in (-0.03, 0.03)] + [p + ax * 0.46, p + ax * 0.37], GOLD, glanz=0.8)))
    k = p + ax * 0.43
    q = (V((1, 0, 0)) - ax * ax.x).normalized()
    for s in (-1, 1):
        f.a.append(klinge([k, k + q * s * 0.11 + ax * 0.03, k + q * s * 0.12 + ax * 0.14, k + q * s * 0.075 + ax * 0.27], [0.014, 0.022, 0.024, 0.002], '#6a2a2a', hoch=q))
    kl = [k, k + ax * 0.1, k + ax * 0.2, k + ax * 0.36]
    t = klinge(kl, [0.016, 0.04, 0.03, 0.002], OR, hoch=q)
    wirf(f.ga, [t], f.meta['arm'])
    return f


# ---------- Sturmritter: Lanze aus einem gefalteten Blitz ----------
def lamellen(liste, mitte, aussen, quer, breit, lang, reihen, farben, saum, weit=0.03, bogen_=0.25, wuchs=0.08):
    """Überlappende Panzerbahnen mit Mittelgrat, jede mit Goldsaum."""
    m, d, q = V(mitte), V(aussen).normalized(), V(quer).normalized()
    ab = q.cross(d)
    if ab.y > 0:
        ab = -ab
    for k in range(reihen - 1, -1, -1):
        oben_ = m + ab * lang * k * 0.72 + d * weit * k
        r = []
        for t in (0, 0.78, 1):
            b = breit * (1 + wuchs * k) * (0.92 + 0.08 * t)
            r.append([oben_ + ab * lang * (t + (0.12 * t if x == 0 else 0)) + q * x * b + d * (weit * 1.1 * t - bogen_ * breit * abs(x)) for x in (-1, 0, 1)])
        liste += bahn(r, farben[k % len(farben)], rueck='#2a2c48', aus=d, dicke=0.016, saum=saum, berg=1.12, tal=0.9)


def sturmritter():
    ST, ST2, DK, IND, IND2 = '#9cacd8', '#6f7fb4', '#343a60', '#3d4ba6', '#93a8f4'
    BL, WEISS = '#ffb21e', '#ffeaa8'
    f = Figur(gross=1.22, beinX=0.13, beinY=0.66, arm=[0.25, 1.08, 0.0], schwung=0.55)
    # Beine: Schiene, Kniescheibe, spitzer Schuh
    f.b += [glied([(0, 0.02, 0), (0, -0.3, 0.05), (0, -0.6, -0.01)], [0.07, 0.036, 0.024], DK),
            papier(haut([kreis(-0.6, 0.046, 0.054, 0.0, n=6), kreis(-0.47, 0.064, 0.074, 0.012, n=6), kreis(-0.36, 0.074, 0.08, 0.035, n=6)], ST, glanz=0.7)),
            papier(huelle([(-0.06, -0.3, 0.08), (0.06, -0.3, 0.08), (0, -0.18, 0.09), (0, -0.4, 0.12), (0, -0.29, 0.165), (0, -0.3, 0.02)], ST, glanz=0.8)),
            papier(huelle([(-0.05, -0.66, -0.07), (0.05, -0.66, -0.07), (-0.055, -0.66, 0.06), (0.055, -0.66, 0.06), (0, -0.66, 0.22), (0, -0.62, 0.11), (-0.04, -0.56, -0.03), (0.04, -0.56, -0.03), (0, -0.56, 0.055)], ST2, glanz=0.7)),
            leib(GOLD, [(-0.385, 0.074, 0.08, 0.035), (-0.365, 0.084, 0.092, 0.037), (-0.345, 0.072, 0.078, 0.04)], n=6, glanz=0.8, weich=20)]
    # Brustpanzer mit Mittelgrat, darüber ein zweiter Bogen als Kragenplatte
    panzer = papier(haut([kreis(0.72, 0.11, 0.09, 0, n=8), kreis(0.8, 0.125, 0.11, 0.0, n=8), kreis(0.95, 0.2, 0.17, 0.02, n=8), kreis(1.07, 0.23, 0.165, 0.01, n=8), kreis(1.16, 0.13, 0.11, 0.0, n=8)], ST, glanz=0.8))
    f.r += [leib(DK, [(0.58, 0.06, 0.05, 0), (0.66, 0.13, 0.095, 0), (0.76, 0.11, 0.085, 0)], n=8), panzer]
    b = baum_aus([panzer])
    f.r += [spur(b, [(-0.2, 1.05, 0), (-0.1, 0.99, 0), (0, 0.9, 0), (0.1, 0.99, 0), (0.2, 1.05, 0)], (0, 0, -1), 0.013, GOLD, spitz=(0.5, 0.5)), spur(b, [(-0.13, 0.86, 0), (0, 0.8, 0), (0.13, 0.86, 0)], (0, 0, -1), 0.01, GOLD, spitz=(0.5, 0.5))]
    f.r.append(papier(huelle([(-0.05, 0.98, 0.17), (0.05, 0.98, 0.17), (0, 1.05, 0.16), (0, 0.9, 0.17), (0, 0.98, 0.225), (0, 0.98, 0.1)], GOLD, glanz=0.9)))
    f.g.append(ohne_grat(huelle([(-0.026, 0.98, 0.2), (0.026, 0.98, 0.2), (0, 1.018, 0.195), (0, 0.938, 0.2), (0, 0.98, 0.245), (0, 0.98, 0.15)], BL)))
    # Rock aus Panzerbahnen
    for k in range(7):
        w = (k + 0.5) / 7 * TAU
        d = V((math.sin(w), 0.5, math.cos(w)))
        lamellen(f.r, (math.sin(w) * 0.11, 0.775, math.cos(w) * 0.095), d, (math.cos(w), 0, -math.sin(w)), 0.07, 0.12, 2, (ST, IND), GOLD, weit=0.016)
    f.r.append(seil([(math.sin(i / 8 * TAU) * 0.13, 0.775, math.cos(i / 8 * TAU) * 0.115) for i in range(8)], 0.026, '#a8324a', teile=18))
    schaerpe = band([(-0.02, 0.77, 0.14), (-0.05, 0.66, 0.2), (-0.03, 0.55, 0.2), (-0.07, 0.42, 0.21)], [0.02, 0.034, 0.04, 0.03], '#a8324a', rueck='#e8a040', teile=4, aus=(0, 0, 1))
    schaerpe += band([(0.015, 0.77, 0.14), (0.06, 0.68, 0.19), (0.04, 0.6, 0.19), (0.08, 0.5, 0.19)], [0.02, 0.03, 0.034, 0.026], '#8e2740', rueck='#e8a040', teile=4, aus=(0, 0, 1))
    f.r += wehen(schaerpe, (0, 0.77, 0.14), 0.6)
    # Kopf: Halsberge, Maske, gefalteter Helm
    y, z = 1.31, 0.05
    f.r.append(papier(haut([kreis(1.12, 0.12, 0.11, 0.0, n=6), kreis(1.22, 0.075, 0.07, 0.02, n=6)], IND)))
    k0, g0 = len(f.r), len(f.g)
    f.r.append(papier(huelle([(s * 0.085, y + 0.05, z + 0.05) for s in (-1, 1)] + [(s * 0.09, y - 0.03, z + 0.05) for s in (-1, 1)] + [(s * 0.035, y - 0.13, z + 0.1) for s in (-1, 1)] + [(0, y + 0.03, z + 0.13), (0, y - 0.05, z + 0.17), (0, y - 0.02, z - 0.08), (0, y + 0.06, z + 0.1)], '#5a2438', glanz=0.4)))
    f.r.append(ohne_grat(huelle([(-0.045, y - 0.085, z + 0.13), (0.045, y - 0.085, z + 0.13), (-0.03, y - 0.105, z + 0.125), (0.03, y - 0.105, z + 0.125), (0, y - 0.09, z + 0.165)], '#1a0c18')))
    for s in (-1, 1):
        f.r.append(ohne_grat(huelle([(s * 0.008, y + 0.03, z + 0.12), (s * 0.095, y + 0.055, z + 0.075), (s * 0.085, y - 0.005, z + 0.085), (s * 0.02, y - 0.02, z + 0.143), (s * 0.05, y, z + 0.03)], '#170b18')))
        f.g.append(ohne_grat(huelle([(s * 0.018, y + 0.01, z + 0.14), (s * 0.084, y + 0.042, z + 0.094), (s * 0.076, y + 0.008, z + 0.1), (s * 0.034, y - 0.01, z + 0.138), (s * 0.05, y, z + 0.06)], WEISS)))
        f.r += schuppe((s * 0.012, y - 0.05, z + 0.17), (s * 0.02, y - 0.085, z + 0.155), (s * 0.14, y - 0.1, z + 0.12), (0, 0.01, 0.02), '#f0ece0')  # Bart der Maske
    kuppel = []
    m = 16
    for r_, yy in ((0.13, 0.045), (0.135, 0.1), (0.1, 0.185), (0.035, 0.24)):
        kuppel.append([V((math.sin(i / m * TAU) * r_ * (1.06 if i % 2 else 0.94), y + yy, z - 0.01 + math.cos(i / m * TAU) * r_ * 1.15 * (1.06 if i % 2 else 0.94))) for i in range(m)])
    o = haut(kuppel, ST, drei=False, glanz=0.8)
    o.weich = 1
    o.toene = [1.16 if i % 2 else 0.8 for _ in range(3) for i in range(m)] + [0.5, 1.1]
    f.r += [o, papier(brocken(0.036, GOLD, (0, y + 0.25, z - 0.01), n=10, rau=0.0, glanz=0.9))]
    f.r.append(papier(huelle([(s * a, y + b_, z + c) for s in (-1, 1) for a, b_, c in ((0.135, 0.05, 0.05), (0.135, 0.075, 0.04), (0.07, 0.055, 0.18), (0.07, 0.08, 0.155), (0.0, 0.05, 0.215), (0.0, 0.085, 0.17))], GOLD, glanz=0.8)))  # Schirm
    for k in range(3):  # Nackenschutz
        n = 9
        r = []
        for t in (0, 0.72, 1):
            r.append([V((math.sin(w) * (0.13 + k * 0.036 + t * 0.055), y + 0.055 - k * 0.05 - t * 0.062, z - 0.01 + math.cos(w) * (0.14 + k * 0.034 + t * 0.055))) for w in [math.pi + (i / (n - 1) - 0.5) * 3.9 for i in range(n)]])
        f.r += bahn(r, (ST, IND, ST2)[k], rueck=DK, aus=lambda p: V((p.x, 0.02, p.z - z)), saum=GOLD, dicke=0.014)
    for s in (-1, 1):  # Helmzier: zwei goldene Blitze
        f.r.append(klinge([(s * 0.02, y + 0.09, z + 0.18), (s * 0.15, y + 0.18, z + 0.18), (s * 0.13, y + 0.26, z + 0.17), (s * 0.28, y + 0.37, z + 0.14), (s * 0.25, y + 0.45, z + 0.12), (s * 0.36, y + 0.66, z + 0.06)],
                          [0.024, 0.046, 0.044, 0.044, 0.036, 0.002], GOLD, hoch=(-s * 0.75, 0.66, 0), dick=0.4))
    f.g.append(ohne_grat(huelle([(-0.03, y + 0.1, z + 0.195), (0.03, y + 0.1, z + 0.195), (0, y + 0.15, z + 0.19), (0, y + 0.06, z + 0.2), (0, y + 0.1, z + 0.225), (0, y + 0.1, z + 0.16)], WEISS)))
    knicke(f.r[k0:] + f.g[g0:], (0, y - 0.1, 0), (0.06, 0.16, 0))
    # Umhang, vom Wind zur Seite gezogen
    def wurf(u, t):
        w = (u - 0.5) * (2.0 - 0.3 * t)
        r = 0.19 + 0.24 * t
        zack = 1 - 0.13 * abs(math.sin(u * math.pi * 3.5 + 0.4))
        return (math.sin(w) * r * (1 + 0.5 * t) - 0.26 * t * t, 1.14 - 0.98 * t * (zack if t > 0.95 else 1) + 0.05 * math.sin(t * 4), -0.04 - math.cos(w) * r * 0.75 - 0.32 * t ** 1.4 - 0.06 * math.sin(t * 5 + u * 3))

    def reihe(j):  # letzte Reihe schmal: nur ein dünner Goldsaum
        return (0, 0.17, 0.35, 0.54, 0.74, 0.94, 1)[round(j * 6)]
    umhang = plissee(lambda u, t: wurf(u, t), 6, 6, lambda t: 0.008 + 0.035 * t, IND, rueck=IND2, aus=(0, 0, -1), saum=GOLD, stufen=reihe)
    # Donnerwappen auf dem Rücken: Ring und Blitz, mit dem Tuch verwebt
    bu = baum_aus(umhang)
    mx, my = -0.1, 0.72
    for zug_, br, c in (([(mx + math.sin(i / 14 * TAU) * 0.18, my + math.cos(i / 14 * TAU) * 0.2, 0) for i in range(15)], 0.02, '#c4d0ff'),
                        ([(mx + 0.07, my + 0.15, 0), (mx - 0.06, my - 0.01, 0), (mx + 0.06, my + 0.02, 0), (mx - 0.07, my - 0.16, 0)], 0.021, GOLD)):
        umhang.append(spur(bu, zug_, (0, 0, 1), br, c, ab=0.016, spitz=(1, 1) if c != GOLD else (0.9, 0.2), schritt=0.02))
    f.r += wehen(umhang, [(x, 1.14, -0.15) for x in (-0.16, -0.08, 0, 0.08, 0.16)], 0.8)
    for s in (-1, 1):
        f.r.append(papier(brocken(0.04, GOLD, (s * 0.15, 1.14, 0.07), n=10, rau=0.0, glanz=0.9)))

    def schulter(liste, s):
        liste.append(papier(huelle([(s * a, b_, c) for a, b_, c in ((-0.06, 0.05, 0.07), (-0.06, 0.05, -0.07), (0.03, 0.125, 0.0), (0.1, 0.07, 0.12), (0.1, 0.07, -0.12), (0.14, 0.04, 0), (0, -0.03, 0.09), (0, -0.03, -0.09))], ST, glanz=0.8)))
        lamellen(liste, (s * 0.09, 0.075, 0), (s * 0.86, 0.5, 0), (0, 0, 1), 0.14, 0.13, 4, (ST, IND, ST2), GOLD, weit=0.018, bogen_=0.35, wuchs=0.12)
    lk = []
    schulter(lk, -1)
    lk += [glied([(0, 0, 0), (-0.14, -0.24, -0.08), (-0.08, -0.42, 0.1)], [0.054, 0.036, 0.028], DK), papier(balken((-0.138, -0.26, -0.05), (-0.085, -0.4, 0.085), (0.05, 0.05), (0.038, 0.038), ST, glanz=0.8))]
    faust(lk, (-0.07, -0.455, 0.135), 0.058, DK, vor=(0.1, -0.7, 0.7), hoch=(-1, 0.2, 0.3), daumen=-1)
    wirf(f.r, lk, (-0.25, 1.08, 0))
    # rechter Arm und die übergroße Lanze
    schulter(f.a, 1)
    ax = V((0.42, 0.34, 1)).normalized()  # nach außen gestellt, damit der Blitz auch von vorn zu lesen ist
    p = V((0.13, -0.36, 0.1))
    w = griff(f.a, p, ax, (-0.35, 1, 0), 0.03, ST2, g=0.115)
    f.a += [glied([(0, 0, 0), (0.17, -0.2, -0.08), w], [0.054, 0.036, 0.028], DK), papier(balken((0.165, -0.21, -0.05), V((0.165, -0.21, -0.05)).lerp(w, 0.8), (0.05, 0.05), (0.038, 0.038), ST, glanz=0.8))]
    f.a.append(stab([p - ax * 0.55, p - ax * 0.2, p + ax * 0.4], [0.018, 0.028, 0.03], '#4a2a34', n=6))
    f.a.append(klinge([p - ax * 0.74, p - ax * 0.6, p - ax * 0.52], [0.002, 0.045, 0.02], ST, dick=0.8))
    for t in (-0.18, 0.26):
        f.a.append(stab([p + ax * t, p + ax * (t + 0.035)], [0.04, 0.04], GOLD, n=6, glanz=0.8))
    hoch = (V((-0.35, 1, 0)) - ax * ax.dot(V((-0.35, 1, 0)))).normalized()
    a = p + ax * 0.38
    for s in (-1, 1):  # Parierflügel
        f.a.append(klinge([a, a + hoch * s * 0.12 + ax * 0.02, a + hoch * s * 0.17 + ax * 0.16], [0.03, 0.035, 0.002], GOLD, hoch=ax, dick=0.6))
    f.a.append(papier(huelle([a - ax * 0.06, a + hoch * 0.07, a - hoch * 0.07, a + ax * 0.12, a + V((0.05, 0, 0)), a - V((0.05, 0, 0))], GOLD, glanz=0.8)))
    zack = ((0.03, 0), (0.32, 0.1), (0.26, -0.06), (0.62, 0.06), (0.55, -0.09), (1.18, 0.0))
    for farbe_, br, dick in ((BL, (0.06, 0.13, 0.14, 0.11, 0.11, 0.002), 0.3), (WEISS, (0.02, 0.05, 0.055, 0.045, 0.045, 0.002), 1.0)):
        f.ga.append(klinge([a + ax * x + hoch * h for x, h in zack], br, farbe_, hoch=hoch, dick=dick).um(f.meta['arm']))
    st = []
    shide(st, a - hoch * 0.05 - ax * 0.04, 0.13, c='#ffffff', quer=-ax, vor=(1, 0, 0))
    f.a += wehen(st, a - hoch * 0.05, 0.6)
    return f


# ---------- Schemen: leere Kapuze, ein Mantel wie Rauch, die Seele als Laterne ----------
def schemen():
    L1, L2, RS, DK, W = '#7a3a90', '#4a2166', '#d07ab8', '#241034', '#f2ece4'
    SE = '#7af4ff'
    f = Figur(gross=1.15, beinX=0, beinY=0, arm=[0.19, 1.1, 0.12])
    # Kapuze: nach vorn aufgerissen, hinten zu einem langen Zipfel gefaltet
    def ring_(cy, cz, bx, by, kipp=0.0, schirm=0.0, n=10):
        r = []
        for i in range(n + 1):
            w = i / n * TAU + math.pi
            c = math.cos(w)
            r.append(V((math.sin(w) * bx * (1.06 if i % 2 else 0.94), cy + c * by * (1.0 if c > 0 else 0.92), cz + kipp * c + schirm * max(0, c) ** 3)))
        return r
    kap = [ring_(1.46, -0.78, 0.004, 0.004), ring_(1.53, -0.52, 0.05, 0.06), ring_(1.5, -0.28, 0.14, 0.16), ring_(1.4, -0.06, 0.23, 0.26), ring_(1.36, 0.16, 0.25, 0.29, 0.03, 0.1), ring_(1.36, 0.21, 0.225, 0.262, 0.045, 0.17)]
    kapuze = bahn(kap, L1, rueck=DK, aus=lambda p: V((p.x, p.y - 1.42, 0.0)), saum=RS, um=True, rand=1.3)
    o = next(o for o in kapuze if o.c == L1)  # zwei Falten je Seite in hellerem Papier, laufen zum Zipfel aus
    streif = [min(k % 11 for k in q) in (3, 6) and max(q) < 66 for q in o.f]
    hell = Form(o.v, [q for q, x in zip(o.f, streif) if x], '#b85cb4', weich=1)
    hell.toene = [t for t, x in zip(o.toene, streif) if x]
    o.toene, o.f = [t for t, x in zip(o.toene, streif) if not x], [q for q, x in zip(o.f, streif) if not x]
    kapuze.append(hell)
    # dunkler Grund, schließt den Durchblick zwischen Maske und Kapuze
    kapuze.append(huelle([(math.sin(i / 10 * TAU) * 0.212, 1.392 + math.cos(i / 10 * TAU) * 0.238, -0.045) for i in range(10)] + [(0, 1.42, -0.2)], '#12061c', weich=1))
    f.r += wehen(kapuze, [(x, 1.4, z) for x in (-0.2, 0, 0.2) for z in (0, 0.2)], 0.45, reich=1.0)
    f.r.append(huelle([(math.sin(i / 8 * TAU) * 0.18, 1.36 + math.cos(i / 8 * TAU) * 0.22, 0.0) for i in range(8)] + [(0, 1.36, -0.1)], '#12061c'))
    # Maske aus weißem Papier
    y, z = 1.34, 0.12
    f.r.append(papier(huelle([(s * a, y + b_, z + c) for s in (-1, 1) for a, b_, c in ((0.05, 0.16, 0.02), (0.11, 0.08, 0.02), (0.115, -0.01, 0.02), (0.075, -0.11, 0.03), (0.03, -0.18, 0.05), (0.055, 0.08, 0.075), (0.06, -0.04, 0.085))] + [(0, y + 0.02, z + 0.1), (0, y - 0.12, z + 0.09)], W), streu=0.05))
    f.r.append(papier(huelle([(-0.012, y + 0.05, z + 0.09), (0.012, y + 0.05, z + 0.09), (-0.022, y - 0.045, z + 0.1), (0.022, y - 0.045, z + 0.1), (0, y - 0.035, z + 0.135), (0, y, z + 0.05)], W)))
    for s in (-1, 1):
        f.r.append(huelle([(s * 0.018, y - 0.002, z + 0.106), (s * 0.055, y + 0.05, z + 0.1), (s * 0.106, y + 0.062, z + 0.04), (s * 0.095, y + 0.008, z + 0.06), (s * 0.055, y - 0.012, z + 0.1), (s * 0.06, y + 0.02, z)], '#160a20'))
        f.g.append(huelle([(s * 0.03, y + 0.006, z + 0.112), (s * 0.058, y + 0.036, z + 0.108), (s * 0.092, y + 0.044, z + 0.066), (s * 0.06, y + 0.006, z + 0.108), (s * 0.06, y + 0.02, z + 0.03)], SE))
        f.r.append(huelle([(s * 0.02, y + 0.075, z + 0.09), (s * 0.06, y + 0.115, z + 0.07), (s * 0.055, y + 0.095, z + 0.08), (s * 0.03, y + 0.09, z + 0.04)], '#3a1a3a'))
        f.r.append(huelle([(s * 0.085, y - 0.03, z + 0.066), (s * 0.075, y - 0.075, z + 0.065), (s * 0.066, y - 0.04, z + 0.09), (s * 0.07, y - 0.05, z + 0.03)], '#c83a5a'))
    f.r.append(huelle([(-0.045, y - 0.088, z + 0.07), (0.045, y - 0.088, z + 0.07), (0, y - 0.112, z + 0.108), (0, y - 0.098, z + 0.112), (0, y - 0.1, z + 0.04)], '#8a1e3a'))
    f.r.append(huelle([(0, y + 0.15, z + 0.05), (-0.014, y + 0.115, z + 0.07), (0.014, y + 0.115, z + 0.07), (0, y + 0.085, z + 0.092), (0, y + 0.115, z + 0.03)], '#c8342c'))
    # Mantel
    def mantel(u, t):
        w = (u - 0.5) * (4.9 - 1.7 * t)
        r = 0.16 + 0.15 * math.sin(min(1, t * 1.5) * 1.5) - 0.06 * t
        lang = 1.0 * (1 - 0.3 * abs(math.sin(u * math.pi * 4.5)) * t ** 3) * (0.8 + 0.2 * math.cos(w * 0.8))
        return (math.sin(w) * r * (1.15 + 0.25 * t), 1.2 - lang * t, 0.03 - math.cos(w) * r - 0.5 * t ** 1.6)
    stoff = plissee(mantel, 11, 6, lambda t: 0.006 + 0.026 * t, L1, rueck=L2, aus=lambda p: V((p.x, 0, p.z + 0.1)), saum=RS, stufen=lambda t: (0, 0.17, 0.35, 0.54, 0.74, 0.93, 1)[round(t * 6)])
    f.r += wehen(stoff, [(math.sin(w) * 0.17, 1.2, 0.03 - math.cos(w) * 0.17) for w in (-2, -1, 0, 1, 2)], 0.7)
    # Schweife: vier lange Sicheln
    for x, y0, h, l, b, c in ((-0.16, 1.18, 0.16, 1.0, 0.13, L2), (0.16, 1.16, 0.1, 0.92, 0.12, L2), (-0.07, 1.26, 0.22, 1.12, 0.1, L1), (0.09, 1.24, 0.17, 1.06, 0.1, L1)):
        s = -1 if x < 0 else 1
        f.r += wehen(band([(x, y0, -0.12), (x * 1.5, y0 + h, -0.42), (x * 2.1 + s * 0.03, y0 - 0.12, -0.74), (x * 2.4 + s * 0.06, y0 - 0.55, -0.86), (x * 2.2, y0 - l, -0.72)], [0.05, b, b, b * 0.6, 0.003], c, rueck=RS, quer=(1, 0.25 * -s, 0), teile=8, knick=0.35, aus=(0, 0.7, -1)), (x, y0, -0.12), 1.0)
    # Rippen und Seelenflamme
    f.r.append(stab([(0, 1.3, 0.07), (0, 0.98, 0.0), (0, 0.72, -0.06), (0, 0.5, -0.16)], [0.03, 0.026, 0.022, 0.004], '#c8b8cc', n=5))
    for k in range(4):
        yy, b_ = 1.07 - k * 0.07, 0.115 - k * 0.012
        for s in (-1, 1):
            f.r.append(stab([(0, yy + 0.02, 0.0), (s * b_, yy + 0.01, 0.03), (s * b_ * 0.9, yy - 0.02, 0.12), (s * 0.02, yy - 0.045, 0.155)], [0.014, 0.014, 0.012, 0.006], '#d8cad8', n=4))
    seele = []
    zunge(seele, kurve([(0, 0.8, 0.05), (0.03, 0.9, 0.07), (-0.02, 0.99, 0.07), (0.015, 1.1, 0.06)], 5), 0.055, (W, SE, '#3a8aff'), dick=0.8)
    f.g += wehen(seele, (0, 0.8, 0.05), 0.3)

    def arm_(liste, h, ell):
        h, e = V(h), V(ell)
        liste.append(glied([e * 0.5, e, h], [0.02, 0.022, 0.016], '#8a7898'))
        # weiter Ärmel, nach unten aufgefächert
        weg = [V((0, 0.02, 0)), e, e.lerp(h, 0.62)]
        raster = []
        for j, (t, r) in enumerate(((0, 0.06), (0.5, 0.075), (1, 0.12))):
            m = weg[j]
            ax = (weg[min(2, j + 1)] - weg[max(0, j - 1)]).normalized()
            q = ax.orthogonal().normalized()
            q = (V((1, 0, 0)) - ax * ax.x).normalized()
            u = ax.cross(q)
            zeile = []
            for i in range(13):
                w = i / 12 * TAU
                rr = r * (1.12 if i % 2 else 0.88)
                d = q * math.cos(w) + u * math.sin(w)
                zeile.append(m + d * rr + V((0, -1, 0)) * max(0, -d.y) * 0.2 * t * t)
            raster.append(zeile)
        liste += bahn(raster, L2, rueck='#93478c', aus=lambda p: p - min((weg[0].lerp(weg[1], i / 5) if i < 6 else weg[1].lerp(weg[2], i / 5 - 1) for i in range(11)), key=lambda q: (q - p).length), um=True, saum=RS)
    lk = []
    h = V((-0.12, -0.16, 0.36))
    arm_(lk, h, (-0.13, -0.2, 0.1))
    hand(lk, h, (0.05, 0.12, 1), (0.1, -1, 0.1), '#b8a8c4', g=0.095, kruemm=0.42, zahl=4, daumen=1, spreiz=1.7, nagel='#2a1430')
    wirf(f.r, lk, (-0.19, 1.1, 0.12))
    # rechter Arm hält die Papierlaterne an einem Stab
    ax = V((0.05, 0.25, 1)).normalized()
    p = V((0.13, -0.18, 0.3))
    w = griff(f.a, p, ax, (-0.3, 0.6, -0.4), 0.014, '#b8a8c4', g=0.08, nagel='#2a1430')
    arm_(f.a, w, (0.13, -0.2, 0.06))
    weg = kurve([p - ax * 0.16, p + ax * 0.2, p + ax * 0.4 + V((0, 0.05, 0)), p + ax * 0.48 + V((0, -0.01, 0))], 6)
    f.a.append(stab(weg, [0.013] * 5 + [0.01, 0.006], '#5a2a34', n=5))
    o = weg[-1] - V((0, 0.05, 0))
    f.a.append(stab([weg[-1], o], 0.005, '#e8d8a0', n=3))
    n = 10
    for yy, r0, r1 in ((-0.012, 0.05, 0.035), (-0.262, 0.035, 0.05)):
        f.a.append(papier(haut([kreis(o.y + yy - 0.014, r0, r0, o.z, o.x, n=8), kreis(o.y + yy + 0.014, r1, r1, o.z, o.x, n=8)], DK)))
    lat = [kreis(o.y - 0.02 - k * 0.0285, r * (1.08 if k % 2 else 0.92), r * (1.08 if k % 2 else 0.92), o.z, o.x, n=n) for k, r in enumerate((0.04, 0.075, 0.095, 0.105, 0.105, 0.105, 0.095, 0.075, 0.04))]
    q = haut(lat, SE, drei=False)
    q.weich = 1
    q.toene = [(1.16 if k % 2 else 0.8) for k in range(8) for _ in range(n)] + [1, 1]
    f.ga.append(q.um(f.meta['arm']))
    q.f, licht_f, q.toene, licht_t = q.f[:20] + q.f[60:], q.f[20:60], q.toene[:20] + q.toene[60:], q.toene[20:60]
    hell = Form(q.v, licht_f, '#a8f8ff', weich=1)
    hell.toene = licht_t
    f.ga.append(hell)
    for i in range(11):  # Gebetskette
        w = (i / 10 - 0.5) * 3.6
        f.r.append(ohne_grat(brocken(0.03 if i != 5 else 0.045, GOLD if i % 5 == 0 else '#b8303a', (math.sin(w) * 0.17, 1.13 - math.cos(w * 0.8) * 0.045, 0.05 + math.cos(w) * 0.12), n=8, rau=0.0, glanz=0.8)))
    f.a += wehen(band([o - V((0, 0.27, 0)), o - V((0.02, 0.36, 0.01)), o - V((-0.01, 0.46, 0.03))], [0.016, 0.022, 0.026], '#c8342c', quer=(1, 0, 0), teile=3, aus=(0, 0, 1)), o - V((0, 0.27, 0)), 0.7)
    return f


def anwenden(figuren, tuerme):
    for fn in (golem, magma, yeti, glutteufel, sturmritter, schemen):
        figuren.GEGNER[fn.__name__] = fn
