"""Brom (krieger) und Lyra (waldlaeuferin), aus Faltflächen gebaut: Plissee, eingeschlagene Säume, versetzte Dreiecksbänder."""
from figuren import *

LICHT_HOCH = Vector((-0.35, 0.8, 0.5)).normalized()
HAUTB1, HAUTB2 = '#e29a76', '#c2644c'  # Brom: hell oben, gerötet an Ellbogen und Knöcheln
RAND_GOLD = '#dc9632'


# ---------- Faltwerkzeug ----------
def falten(v, f, c, geschlossen=True, streu=0.05, **kw):
    """Form mit messerscharfen Falten. Geschlossene Körper zeigen von selbst nach außen."""
    v = [Vector(p) for p in v]
    f = [list(q) for q in f]
    if geschlossen:
        m = sum(v, Vector()) / len(v)
        raum = 0.0
        for q in f:
            for j in range(1, len(q) - 1):
                raum += (v[q[0]] - m).dot((v[q[j]] - m).cross(v[q[j + 1]] - m))
        if raum < 0:
            f = [list(reversed(q)) for q in f]
    form = Form(v, f, c, weich=1, **kw)
    form.toene = []
    for q in f:
        n = Vector()
        for j in range(1, len(q) - 1):
            n += (v[q[j]] - v[q[0]]).cross(v[q[j + 1]] - v[q[0]])
        n = n.normalized() if n.length > 1e-12 else Vector((0, 1, 0))
        form.toene.append(0.94 + 0.16 * n.dot(LICHT_HOCH) + (zufall.random() - 0.5) * streu)
    return form


def scharf(form, streu=0.05):
    """Vorhandene Form (etwa huelle) mit flachen Faltflächen."""
    return falten(form.v, form.f, form.c, glanz=form.glanz, streu=streu)


def h(punkte, c, **kw):
    return scharf(huelle(punkte, c, **kw))


def male(form, fn, stufen=7):
    """Farbe je Faltfläche: fn(Mitte) liefert (Farbe a, Farbe b, Anteil). Der Lichtverlauf bleibt der des ganzen Körpers."""
    gruppen = {}
    for i, q in enumerate(form.f):
        a, b, t = fn(sum((form.v[k] for k in q), Vector()) / len(q))
        c = misch(a, b, round(max(0, min(1, t)) * stufen) / stufen)
        gruppen.setdefault(c, []).append(i)
    aus = []
    for c, liste in gruppen.items():
        k = Form(form.v, [form.f[i] for i in liste], c, glanz=form.glanz, weich=1)
        k.toene = [form.toene[i] for i in liste]
        aus.append(k)
    return aus


def kurve(punkte, m=3):
    """Weicher Zug durch die Punkte. Liefert auch Zahlenreihen."""
    zahl = not hasattr(punkte[0], '__len__')
    p = [Vector((q, 0, 0)) if zahl else Vector(q) for q in punkte]
    aus = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(0, i - 1)], p[i], p[i + 1], p[min(len(p) - 1, i + 2)]
        for k in range(m):
            t = k / m
            aus.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    aus.append(p[-1])
    return [q.x for q in aus] if zahl else aus


def gerade(werte, m=3):
    aus = []
    for a, b in zip(werte, werte[1:]):
        aus += [a + (b - a) * k / m for k in range(m)]
    return aus + [werte[-1]]


def rahmen(p, hoch):
    """Je Punkt: Richtung, Quere, Höhe. hoch gibt an, wohin die Oberseite anfangs zeigt."""
    aus, n = [], Vector(hoch)
    for i in range(len(p)):
        t = (p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]).normalized()
        n = n - t * n.dot(t)
        if n.length < 1e-5:
            n = t.orthogonal()
        n.normalize()
        aus.append((t, t.cross(n), n))
    return aus


def schwung(punkte, breiten, dicken, c, hoch=(0, 0, 1), m=3, **kw):
    """Gefalzte Klinge mit Mittelgrat: Haarsträhnen, Bart, Hörner, Bogenarme."""
    p, b, d = kurve(punkte, m), gerade(breiten, m), gerade(dicken, m)
    v, f = [], []
    for (t, q, n), o, bb, dd in zip(rahmen(p, hoch), p, b, d):
        v += [o + q * bb, o + n * dd, o - q * bb, o - n * dd * 0.6]
    for k in range(len(p) - 1):
        for i in range(4):
            a, e = k * 4 + i, k * 4 + (i + 1) % 4
            f += [[a, e, e + 4], [a, e + 4, a + 4]] if i % 2 else [[a, e, a + 4], [e, e + 4, a + 4]]
    f += [[3, 2, 1, 0], [len(v) - 4 + i for i in range(4)]]
    return falten(v, f, c, **kw)


def wulst(punkte, radien, c, n=9, m=2, hoch=(0, 0, 1), form=None, streu=0.0, **kw):
    """Körper aus versetzten Dreiecksbändern (Yoshimura-Falz): Muskeln, Beine, Ärmel. form(Lauf, Winkel) prägt Muskeln."""
    p, r = kurve(punkte, m), kurve(radien, m)
    v, f = [], []
    for k, ((t, q, nn), o, rr) in enumerate(zip(rahmen(p, hoch), p, r)):
        for i in range(n):
            w = (i + 0.5 * (k % 2)) / n * TAU
            x = rr * (form(k / (len(p) - 1), w) if form else 1) * (1 + (zufall.random() - 0.5) * streu)
            v.append(o + (nn * math.cos(w) + q * math.sin(w)) * x)
    for k in range(len(p) - 1):
        for i in range(n):
            a, b, u, w = k * n + i, k * n + (i + 1) % n, (k + 1) * n + i, (k + 1) * n + (i + 1) % n
            f += [[a, b, u], [b, w, u]] if k % 2 == 0 else [[a, w, u], [a, b, w]]
    f += [list(reversed(range(n))), [len(v) - n + i for i in range(n)]]
    return falten(v, f, c, **kw)


def platte(fn, us, vs, c, rand=None, seiten='lrou', br=(0.1, 0.1), hub=0.008, dicke=0.012, ruck=None, zentrum=(0, 0, 0), glanz=0.0, randglanz=0.7):
    """Gefaltetes Blatt fn(u, v): eingeschlagener, erhabener Saum, andersfarbige Rückseite, helle Schnittkante."""
    us = [i / us for i in range(us + 1)] if isinstance(us, int) else list(us)
    vs = [i / vs for i in range(vs + 1)] if isinstance(vs, int) else list(vs)
    if rand:
        us = sorted(set(us) | ({br[0]} if 'l' in seiten else set()) | ({1 - br[0]} if 'r' in seiten else set()))
        vs = sorted(set(vs) | ({br[1]} if 'o' in seiten else set()) | ({1 - br[1]} if 'u' in seiten else set()))
    nu, nv = len(us), len(vs)
    P = [[Vector(fn(u, w)) for u in us] for w in vs]
    N = []
    for j in range(nv):
        N.append([])
        for i in range(nu):
            n = (P[j][min(i + 1, nu - 1)] - P[j][max(i - 1, 0)]).cross(P[min(j + 1, nv - 1)][i] - P[max(j - 1, 0)][i])
            N[-1].append(n.normalized() if n.length > 1e-12 else None)
        for i in range(nu):  # entartete Ecken nehmen die Nachbarrichtung
            if N[-1][i] is None:
                N[-1][i] = next((x for x in N[-1] if x is not None), Vector((0, 0, 1)))
    z = Vector(zentrum)
    if sum((P[j][i] - z).dot(N[j][i]) for j in range(nv) for i in range(nu)) < 0:
        N = [[-n for n in r] for r in N]
        wende = True
    else:
        wende = False

    def saum(i, j):
        if not rand or not (0 <= i < nu - 1 and 0 <= j < nv - 1):
            return False
        return (('l' in seiten and us[i + 1] <= br[0] + 1e-6) or ('r' in seiten and us[i] >= 1 - br[0] - 1e-6) or
                ('o' in seiten and vs[j + 1] <= br[1] + 1e-6) or ('u' in seiten and vs[j] >= 1 - br[1] - 1e-6))

    v, teile = [], {'f': [], 'r': [], 'b': [], 'k': []}

    def pkt(i, j, o):
        v.append(P[j][i] + N[j][i] * o)
        return len(v) - 1

    def flaeche(art, q, um=False):
        teile[art].append(list(reversed(q)) if um != wende else q)

    for j in range(nv - 1):
        for i in range(nu - 1):
            s = saum(i, j)
            ho = hub if s else 0.0
            e = [pkt(i, j, ho), pkt(i + 1, j, ho), pkt(i + 1, j + 1, ho), pkt(i, j + 1, ho)]
            b = [pkt(i, j, -dicke), pkt(i + 1, j, -dicke), pkt(i + 1, j + 1, -dicke), pkt(i, j + 1, -dicke)]
            dreieck = ([0, 1, 2], [0, 2, 3]) if (i + j) % 2 else ([0, 1, 3], [1, 2, 3])
            for t in dreieck:
                flaeche('r' if s else 'f', [e[k] for k in t])
                flaeche('b', [b[k] for k in t], um=True)
            for k, (di, dj) in enumerate(((0, -1), (1, 0), (0, 1), (-1, 0))):
                a, c2 = e[k], e[(k + 1) % 4]
                aussen = not (0 <= i + di < nu - 1 and 0 <= j + dj < nv - 1)
                if aussen:
                    flaeche('k', [a, b[k], b[(k + 1) % 4], c2])
                elif s and not saum(i + di, j + dj):
                    ii = [i, i + 1, i + 1, i]
                    jj = [j, j, j + 1, j + 1]
                    x, y = pkt(ii[k], jj[k], 0), pkt(ii[(k + 1) % 4], jj[(k + 1) % 4], 0)
                    flaeche('r', [a, x, y, c2])
    farben = {'f': c, 'r': rand or c, 'b': ruck or misch(c, '#000000', 0.25), 'k': misch(rand or c, '#fff0d0', 0.22)}
    aus = []
    for art, f in teile.items():
        if f:
            aus.append(falten(v, f, farben[art], geschlossen=False, glanz=randglanz if art in 'rk' and rand else glanz))
    return aus


def netzgitter(G, glatt=False):
    """Blattfunktion aus einem Gitter gesetzter Punkte (Zeilen = v)."""
    G = [[Vector(p) for p in z] for z in G]
    nz, ns = len(G) - 1, len(G[0]) - 1

    def fn(u, v):
        x, y = min(u * ns, ns - 1e-9), min(v * nz, nz - 1e-9)
        i, j = int(x), int(y)
        a, b = x - i, y - j
        return (G[j][i] * (1 - a) + G[j][i + 1] * a) * (1 - b) + (G[j + 1][i] * (1 - a) + G[j + 1][i + 1] * a) * b
    return fn


def bahn(weg, breiten, c, ruck, saum=None, quer=(1, 0, 0), falz=3, tiefe=0.03, zipfel=0.3, nu=6, nv=7, br=(0.09, 0.05), dreh=0.0, seiten='lru', hinten=True):
    """Stoffbahn im Plissee, folgt dem Weg, endet im Schwalbenschwanz. dreh verwindet sie zum Ende hin."""
    p, b = kurve(weg, 6), gerade(breiten, 6)
    L = len(p) - 1
    q0 = Vector(quer).normalized()

    def fn(u, v):
        s = 2 * u - 1
        x = v * (1 - zipfel * (1 - abs(s)) * v ** 2) * L
        i = min(int(x), L - 1)
        o = p[i].lerp(p[i + 1], x - i)
        t = (p[min(i + 2, L)] - p[max(i - 1, 0)]).normalized()
        q = Matrix.Rotation(dreh * v, 3, t) @ q0
        q = (q - t * q.dot(t)).normalized()
        n = t.cross(q)
        w = b[i] + (b[i + 1] - b[i]) * (x - i)
        zick = abs(((u * falz) % 1) * 2 - 1) - 0.5
        return o + q * s * w + n * zick * tiefe * (0.35 + v) * min(1, w / 0.05)
    mitte = p[L // 2] + (Vector((0, 0, 1)) if hinten else Vector((0, 0, -1)))
    us = sorted(set([i / nu for i in range(nu + 1)] + [i / (2 * falz) for i in range(2 * falz + 1)]))
    return platte(fn, us, nv, c, saum, seiten, br, 0.004, 0.009, ruck, zentrum=mitte)


def zopf(punkte, radien, c, c2, m=.66, hoch=(0, 0, 1)):
    """Geflochtener Zopf aus schräg gegeneinander liegenden Faltkörpern."""
    p0, r0 = kurve(punkte, 8), gerade(radien, 8)
    p, r, weg = [p0[0]], [r0[0]], 0.0
    for i in range(1, len(p0)):  # Glieder in gleichem Abstand, passend zur Dicke
        weg += (p0[i] - p0[i - 1]).length
        if weg >= r0[i] * m:
            p.append(p0[i])
            r.append(r0[i])
            weg = 0.0
    aus = []
    for k, ((t, q, n), o, rr) in enumerate(zip(rahmen(p, hoch), p, r)):
        s = -1 if k % 2 else 1
        mitte = o + q * s * rr * 0.34
        d = (t * 0.95 - q * s * 0.55).normalized()
        e = d.cross(n)
        aus.append(h([mitte - d * rr * 1.25, mitte + d * rr * 1.3, mitte + e * rr * 0.8 - d * rr * 0.3, mitte - e * rr * 0.8 + d * rr * 0.25,
                      mitte + n * rr * 0.8, mitte - n * rr * 0.65], c if s > 0 else c2))
    return aus


def raute(ort, n, hoch, b, l, d, c, **kw):
    """Flacher Siegelstein auf einer Fläche."""
    o, n = Vector(ort), Vector(n).normalized()
    u = (Vector(hoch) - n * Vector(hoch).dot(n)).normalized()
    q = u.cross(n)
    return h([o + u * l, o - u * l, o + q * b, o - q * b, o + n * d, o - n * d * 0.5], c, **kw)


def reif(ort, achse, r, hoehe, c, n=8, dick=0.18, **kw):
    """Facettierter Reif um eine Achse, mit Grat."""
    o, a = Vector(ort), Vector(achse).normalized()
    q = a.orthogonal().normalized()
    w = a.cross(q)
    v, f = [], []
    for k, (y, rr) in enumerate(((-0.5, r * 0.96), (0, r * (1 + dick)), (0.5, r * 0.96))):
        for i in range(n):
            x = (i + 0.5 * (k % 2)) / n * TAU
            v.append(o + a * y * hoehe + (q * math.cos(x) + w * math.sin(x)) * rr)
    for i in range(n):
        j = (i + 1) % n
        f += [[i, j, n + i], [j, n + j, n + i], [n + i, n + j, 2 * n + j], [n + i, 2 * n + j, 2 * n + i]]
    f += [list(reversed(range(n))), [2 * n + i for i in range(n)]]
    kw.setdefault('glanz', 0.7)
    return falten(v, f, c, **kw)


def maske(reihen, c):
    """Kopf aus Reihen (Höhe, [(x, z) von vorn Mitte bis hinten Mitte]), gespiegelt."""
    v, f, k = [], [], len(reihen[0][1])
    n = 2 * k - 2
    for y, halb in reihen:
        v += [(x, y, z) for x, z in halb] + [(-x, y, z) for x, z in halb[-2:0:-1]]
    for j in range(len(reihen) - 1):
        for i in range(n):
            a, b = j * n + i, j * n + (i + 1) % n
            links = i >= k - 1
            f += [[a, b, a + n], [b, b + n, a + n]] if ((i if not links else n - 1 - i) + j) % 2 != links else [[a, b, b + n], [a, b + n, a + n]]
    f += [list(range(n)), list(reversed(range(len(v) - n, len(v))))]
    return falten(v, f, c)


def setze(ziel, teile, ort, dreh=(0, 0, 0), g=1.0):
    """Baugruppe im eigenen Maß an ihren Platz stellen. Geteilte Eckenlisten werden nur einmal bewegt."""
    fertig = {}
    m = lage(ort, dreh, (g, g, g))
    for o in teile:
        if id(o.v) not in fertig:
            fertig[id(o.v)] = [m @ p for p in o.v]
        o.v = fertig[id(o.v)]
        ziel.append(o)


def hautfarbe(rot, weite, a=HAUTB1, b=HAUTB2):
    """Rötung um gesetzte Punkte herum."""
    rot = [Vector(p) for p in rot]
    return lambda p: (a, b, max(0, 1 - min((p - q).length for q in rot) / weite) * 0.85 + (zufall.random() - 0.5) * 0.12)


# ---------- Auflagen: gefaltete Stege, die jeder Facette folgen ----------
def haut(teile):
    """Oberfläche fertiger Formen, auf die sich Stege legen lassen."""
    v, f = [], []
    for o in teile:
        n = len(v)
        v += o.v
        f += [[i + n for i in q] for q in o.f]
    return BVHTree.FromPolygons(v, f)


def steg(baum, punkte, b, c, richt=None, hoehe=.006, schritt=.035, spitz=(1, 1), kern=None, **kw):
    """Faltsteg entlang der Punkte auf einer Oberfläche. richt: von dort wird aufgelegt, sonst auf den nächsten Punkt. kern: Körpermitte."""
    p = [Vector(q) for q in punkte]
    if richt is not None:
        richt = Vector(richt).normalized()
    lauf = []
    for a, e in zip(p, p[1:]):
        k = max(1, math.ceil((e - a).length / schritt))
        lauf += [a.lerp(e, i / k) for i in range(k)]
    lauf.append(p[-1])

    def leg(q):
        if richt is not None:
            t = baum.ray_cast(q + richt * 2, -richt)
            if t[0] is None:
                t = baum.find_nearest(q)
            return t[0], t[1] if t[1].dot(richt) > 0 else -t[1]
        t = baum.find_nearest(q)
        n = t[1]
        if (t[0] - kern if kern else q - t[0]).dot(n) < -1e-4:
            n = -n
        return t[0], n
    orte = [leg(q) for q in lauf]
    v, m = [], len(orte)
    for i, (o, n) in enumerate(orte):
        n = (n + orte[max(0, i - 1)][1] + orte[min(m - 1, i + 1)][1]).normalized()
        t = (orte[min(m - 1, i + 1)][0] - orte[max(0, i - 1)][0]).normalized()
        q = t.cross(n).normalized()
        w = b * (spitz[0] if i == 0 else spitz[1] if i == m - 1 else 1)
        ecke = []
        for sg in (1, -1):
            r, rn = leg(o + q * w * sg)
            if (r - o).length > w * 2.5:  # über die Kante gefallen
                r = o + q * w * sg
            ecke.append(r + n * .0015)
        v += [ecke[0], o + n * hoehe, ecke[1], o - n * min(hoehe, .005)]  # flach unten, sonst schaut er durch dünnes Tuch
    f = []
    for k in range(m - 1):
        for i in range(4):
            a, e = k * 4 + i, k * 4 + (i + 1) % 4
            f += [[a, e, e + 4], [a, e + 4, a + 4]]
    f += [[3, 2, 1, 0], [len(v) - 4 + i for i in range(4)]]
    return falten(v, f, c, **kw)


def siegel(teile, baum, mitte, richt, hoch, g, zuege, b, c, **kw):
    """Zeichen aus Linienzügen (Feld -1..1) auf eine Oberfläche legen."""
    o, r = Vector(mitte), Vector(richt).normalized()
    u = Vector(hoch)
    u = (u - r * u.dot(r)).normalized()
    q = u.cross(r)
    for z in zuege:
        teile.append(steg(baum, [o + (q * x + u * y) * g for x, y in z], b, c, r, **kw))


RAUTE = [(0, 1), (.62, 0), (0, -1), (-.62, 0), (0, 1)]
TATAU = dict(
    rekrut=[[(-.5, .5), (0, .9), (.5, .5)], [(-.5, .1), (0, .5), (.5, .1)]],
    veteran=[RAUTE, [(-.3, 0), (0, .45), (.3, 0), (0, -.45), (-.3, 0)], [(.62, .62), (1, 0), (.62, -.62)], [(-.62, .62), (-1, 0), (-.62, -.62)]],
    berserker=[[(-.15, 1.1), (.18, .35), (-.12, .1), (.2, -1.1)], [(.35, .95), (.62, .3), (.38, .05), (.62, -.7)], [(-.6, .95), (-.3, .3), (-.55, .05), (-.3, -.7)], [(.85, .6), (1.05, .1), (.88, -.25)], [(-1.0, .6), (-.78, .1), (-.95, -.25)]],
    waechter=[RAUTE, [(0, .62), (0, -.62)], [(-.34, .3), (0, 0), (.34, .3)], [(.4, .85), (1, .3), (1, -.3), (.4, -.85)], [(-.4, .85), (-1, .3), (-1, -.3), (-.4, -.85)]])
AUGE_Z = [[(-1, 0), (-.55, .42), (0, .58), (.55, .42), (1, 0), (.55, -.42), (0, -.58), (-.55, -.42), (-1, 0)]]


def narbe(teile, baum, a, b, br, richt=None, naht=3):
    """Helle Narbe mit Quernähten."""
    a, b = Vector(a), Vector(b)
    teile.append(steg(baum, [a, a.lerp(b, .5), b], br, '#f6c8aa', richt, br * .5, spitz=(.1, .1)))
    d = (b - a).normalized()
    q = d.cross(Vector(richt or (0, 0, 1))).normalized()
    for i in range(naht):
        m = a.lerp(b, (i + 1) / (naht + 1))
        teile.append(steg(baum, [m - q * br * 3 - d * br * .6, m + q * br * 3 + d * br * .6], br * .5, '#a4503e', richt, br * .5, spitz=(.2, .2)))


def spindel(a, b, r, c, bauch=(0, 0, 0), n=7):
    """Muskelstrang: tritt aus dem Arm, läuft an beiden Enden aus."""
    a, b, k = Vector(a), Vector(b), Vector(bauch)
    return wulst([a, a.lerp(b, .22) + k * .7, a.lerp(b, .5) + k, a.lerp(b, .78) + k * .7, b], [r * .2, r * .8, r, r * .72, r * .15], c, n=n, m=1, hoch=k if k.length else (0, 0, 1))


# ---------- Hände ----------
def finger_f(wurzel, richt, beuge, laenge, dick, kruemm, c, glieder=3, n=5):
    """Finger als gefaltete Röhre mit Knöcheln."""
    p, d, b = Vector(wurzel), Vector(richt).normalized(), Vector(beuge)
    pkt, rad = [p.copy()], [dick]
    for i, anteil in enumerate((0.42, 0.33, 0.25)[:glieder]):
        q = b - d * b.dot(d)
        if i and q.length > 1e-6:
            d = (d * math.cos(kruemm) + q.normalized() * math.sin(kruemm)).normalized()
        l = laenge * anteil
        pkt += [p + d * l * 0.5, p + d * l]
        rad += [dick * (0.78 - i * 0.1), dick * (0.98 - i * 0.18)]
        p = p + d * l
    rad[-1] = dick * 0.4
    return wulst(pkt, rad, c, n=n, m=1, hoch=b)


def hand_f(liste, wurzel, vor, innen, c, g, kruemm=0.3, daumen=1, spreiz=1.0):
    """Schlanke offene Hand mit vier Fingern und Daumen, jeder etwas anders gebeugt."""
    w, v = Vector(wurzel), Vector(vor).normalized()
    i = Vector(innen)
    i = (i - v * i.dot(v)).normalized()
    q = v.cross(i)
    pkt = []
    for l, b, d in ((-0.1, 0.2, 0.17), (0.4, 0.44, 0.2), (0.85, 0.46, 0.12)):
        for sq in (-1, 1):
            pkt += [w + v * g * l + q * sq * g * b + i * g * d * 0.7, w + v * g * l + q * sq * g * b * 0.7 - i * g * d]
    liste.append(h(pkt, c))
    for k, (l, kr) in enumerate(((1.0, 0.7), (1.22, 1.0), (1.16, 1.25), (0.88, 1.5))):
        a = (k - 1.5) / 1.5 * daumen * -1
        liste.append(finger_f(w + v * g * (0.8 - 0.08 * a * a) + q * a * g * -0.36 * -1, v + q * a * 0.2 * spreiz, i, g * l, g * 0.13, kruemm * kr, c))
    liste.append(finger_f(w + v * g * 0.2 + q * daumen * g * 0.32, v * 0.6 + q * daumen * 0.75 + i * 0.4, i - q * daumen, g * 0.85, g * 0.15, kruemm, c, 2))


def griff_f(liste, punkt, achse, zur_hand, r, c, g, dreh=1):
    """Hand um einen Schaft, vier Finger laufen herum. Gibt das Handgelenk zurück."""
    p, a = Vector(punkt), Vector(achse).normalized()
    b = Vector(zur_hand)
    b = (b - a * b.dot(a)).normalized()
    q = a.cross(b) * dreh
    d = g * 0.15

    def um(w, y, rand=0.0):
        return p + a * y + (b * math.cos(w) + q * math.sin(w)) * (r + d * 0.8 + rand)
    pkt = []
    for y in (-0.5, 0.5):
        for w in (-0.6, 0.1, 0.8):
            pkt += [um(w, y * g), um(w, y * g * 0.8, g * 0.28)]
    pkt += [um(0.1, -0.2 * g, g * 0.5), um(0.1, 0.2 * g, g * 0.5)]
    liste.append(h(pkt, c))
    for k in range(4):
        y = (k - 1.5) * g * 0.27
        liste.append(wulst([um(0.6 + j * 0.66, y) for j in range(6)], [d, d * 1.12, d * 0.86, d, d * 0.76, d * 0.35], c, n=5, m=1, hoch=a))
    liste.append(wulst([um(-0.3, g * 0.4), um(-1.1, g * 0.52), um(-1.9, g * 0.42), um(-2.4, g * 0.3)], [d * 1.2, d * 1.05, d * 0.85, d * 0.3], c, n=5, m=1, hoch=a))
    return p + b * (r + g * 0.5)


def faust_f(liste, ort, r, vor, hoch, daumen=1, a=HAUTB1, b=HAUTB2):
    """Geballte Faust: Sehnen, vier Finger mit Knöchelkappen, schlanken Gliedern und Nägeln, Daumen quer davor."""
    o, v = Vector(ort), Vector(vor).normalized()
    u = Vector(hoch)
    u = (u - v * u.dot(v)).normalized()
    q = v.cross(u) * daumen

    def p(x, y, z):
        return o + (v * x + u * y + q * z) * r
    farbe_h = hautfarbe([p(.5, .85, z) for z in (-.6, -.2, .2, .6)] + [p(1.25, .15, z) for z in (-.6, -.2, .2, .6)], r * .42, a, b)
    pkt = []
    for x, br, oben, unten in ((-.95, .46, .4, -.4), (-.5, .72, .56, -.56), (.1, .82, .6, -.58), (.4, .78, .5, -.4)):
        for s in (-1, 1):
            pkt += [p(x, oben, s * br * .6), p(x, oben * .4, s * br), p(x, unten * .4, s * br), p(x, unten, s * br * .6)]
    liste += male(h(pkt, a), farbe_h)
    # Tal zwischen den Fingern bleibt dunkel
    liste.append(h([p(x, y, z * .7) for x, y in ((.1, .5), (.5, .52), (.94, .2), (.92, -.3), (.6, -.45), (.1, -.4)) for z in (-1, 1)], '#8e4236'))
    for k in range(4):
        z = (k - 1.5) * .41
        l = (.95, 1.03, 1.0, .9)[k]
        tiefer = (-.03, .03, .0, -.07)[k]
        # (x, y, Breite, Dicke): Knöchel breit und hoch, Glieder dazwischen schmal
        zug = [(-.05, .52, .7, .1), (.26, .6, .82, .15), (.46, .58, 1.1, .3), (.64, .5, .84, .17), (.86, .34, .8, .17), (1.0, .17, 1.08, .28),
               (1.04, -.03, .84, .16), (1.0, -.2, .82, .16), (.93, -.36, 1.02, .22), (.78, -.48, .84, .15), (.58, -.5, .6, .1)]
        zug = [(x * (l if x > .3 else 1), y + tiefer, br, d) for x, y, br, d in zug]
        v2, f2, w = [], [], .2
        for i, (x, y, br, d) in enumerate(zug):
            x0, y0 = zug[max(0, i - 1)][:2]
            x1, y1 = zug[min(len(zug) - 1, i + 1)][:2]
            t = Vector((x1 - x0, y1 - y0)).normalized()
            nx, ny = -t.y, t.x  # der Zug läuft im Uhrzeigersinn, außen ist links
            for zz, dd in ((-w * br, 0), (-w * br * .62, d * .8), (0, d * 1.1), (w * br * .62, d * .8), (w * br, 0), (w * br * .6, -d * .8), (-w * br * .6, -d * .8)):
                v2.append(p(x + nx * dd, y + ny * dd, z + zz))
        for i in range(len(zug) - 1):
            for e in range(7):
                a0, a1 = i * 7 + e, i * 7 + (e + 1) % 7
                f2 += [[a0, a1, a1 + 7], [a0, a1 + 7, a0 + 7]] if (i + e) % 2 else [[a0, a1, a0 + 7], [a1, a1 + 7, a0 + 7]]
        f2 += [list(reversed(range(7))), [len(v2) - 7 + e for e in range(7)]]
        liste += male(falten(v2, f2, a, streu=.03), farbe_h)
        # Nagel auf dem Endglied
        n0, n1 = zug[8], zug[10]
        t = Vector((n1[0] - n0[0], n1[1] - n0[1])).normalized()
        nx, ny = -t.y, t.x
        liste.append(h([p(n0[0] + t.x * s1 + nx * d, n0[1] + t.y * s1 + ny * d, z + zz) for s1, d, zz in ((.08, .2, -.1), (.08, .2, .1), (.3, .17, -.11), (.3, .17, .11), (.36, .13, 0), (.2, .25, 0), (.2, .05, 0))], '#f8dcc4'))
        # Sehne vom Handgelenk zum Knöchel
        liste.append(schwung([p(-.72, .47, z * .55), p(-.2, .6, z * .85), p(.36, .64, z)], [.035 * r, .06 * r, .04 * r], [.03 * r, .06 * r, .05 * r], a, hoch=u, m=1))
    daum = [p(-.62, -.08, .6), p(-.2, -.24, .92), p(.2, -.36, 1.0), p(.52, -.46, .92), p(.84, -.58, .66), p(1.08, -.62, .42), p(1.2, -.6, .16), p(1.2, -.56, -.06)]
    liste += male(wulst(daum, [x * r for x in (.3, .3, .24, .29, .2, .25, .2, .08)], a, n=7, m=1, hoch=u, form=lambda _, w: 1 + .1 * math.cos(2 * w)), hautfarbe([daum[3], daum[5]], r * .4, a, b))
    liste.append(h([p(1.36, -.52, .24), p(1.36, -.68, .24), p(1.4, -.6, .04), p(1.33, -.5, .02), p(1.33, -.68, .02), p(1.26, -.58, -.06), p(1.43, -.6, .14), p(1.2, -.6, .12)], '#f8dcc4'))


# ---------- Beine ----------
def stelze(f, x, y, weit, c, metall, r, sohle, knieplatte=True):
    """Schlankes Bein, gespiegelt gesetzt: leicht ausgestellt, Kniescheibe, Stulpe, spitzer Faltschuh."""
    f.meta.update(beinX=x, beinY=y, beinSpiegel=True)
    kn, fu = Vector((weit * 0.42, -y * 0.47, 0.035)), Vector((weit, -y + 0.1, -0.02))
    f.b += [wulst([(0, 0.03, 0), (weit * 0.2, -y * 0.2, 0.026), kn, (weit * 0.76, -y * 0.7, -0.012), fu], [r * 1.35, r * 1.12, r * 0.72, r * 0.78, r * 0.5], c, n=6, m=2)]
    if knieplatte:
        f.b.append(h([kn + Vector(p) * r for p in ((0, 1.5, 0.7), (0, -1.7, 0.5), (0.95, 0.1, 0.3), (-0.95, 0.1, 0.3), (0, 0.2, 1.75), (0, 0, -0.2))], metall, glanz=0.6))
    # Stulpe: umgeschlagener Papierkragen mit Zacken
    v, f2 = [], []
    for k in range(8):
        w = k / 8 * TAU
        v += [fu + Vector((math.cos(w) * r * 0.85, -0.012, math.sin(w) * r * 0.85)), fu + Vector((math.cos(w) * r * 1.5, 0.042 + 0.018 * (k % 2), math.sin(w) * r * 1.5))]
    for k in range(8):
        a, b = 2 * k, 2 * ((k + 1) % 8)
        f2 += [[a, a + 1, b + 1], [a, b + 1, b]]
    f2 += [[2 * k for k in range(8)], [2 * k + 1 for k in reversed(range(8))]]
    f.b.append(falten(v, f2, metall, glanz=0.4))
    b = fu.x
    vor = Vector((0.32, 0, 1)).normalized()
    q = Vector((vor.z, 0, -vor.x))

    def s(l, br, ho):
        return Vector((b, -y, -0.02)) + vor * l + q * br + Vector((0, ho, 0))
    f.b.append(h([s(-0.05, -r, 0), s(-0.05, r, 0), s(0.09, r * 1.25, 0), s(0.09, -r * 1.25, 0), s(-0.035, -r * 0.8, 0.1), s(-0.035, r * 0.8, 0.1), s(0.035, 0, 0.105), s(0.12, 0, 0.045)], sohle))
    f.b.append(h([s(0.07, r * 1.28, 0), s(0.07, -r * 1.28, 0), s(0.225, 0, 0.012), s(0.225, 0, 0), s(0.085, 0, 0.074), s(0.06, 0, 0.0)], metall, glanz=0.5))


# ---------- Brom ----------
KOPF_B = [
    (1.02, [(0, .3), (.1, .28), (.2, .22), (.32, .1), (.38, -.05), (.36, -.25), (.22, -.45), (0, -.5)]),
    (.78, [(0, .7), (.14, .69), (.3, .62), (.5, .44), (.62, .1), (.6, -.3), (.36, -.66), (0, -.76)]),
    (.44, [(0, .9), (.14, .98), (.34, .95), (.6, .72), (.76, .3), (.74, -.2), (.46, -.7), (0, -.86)]),
    (.2, [(0, .9), (.13, .78), (.32, .68), (.56, .6), (.74, .34), (.76, -.15), (.46, -.66), (0, -.82)]),
    (-.06, [(0, .95), (.16, .86), (.36, .9), (.66, .72), (.8, .34), (.74, -.1), (.42, -.58), (0, -.74)]),
    (-.38, [(0, .95), (.14, .95), (.3, .84), (.54, .6), (.68, .3), (.66, -.1), (.36, -.5), (0, -.64)]),
    (-.8, [(0, .9), (.16, .86), (.3, .74), (.46, .5), (.54, .2), (.5, -.1), (.3, -.4), (0, -.5)])]


def brom_kopf(f, rang, weg, ort, g, stoff, licht, bl):
    """Kahler Schädel mit Haarschweif, Zornbrauen, Knollennase und Bart im Plissee."""
    B1, B2, B3 = '#ee6a1c', '#c83e14', '#ff8c2c'
    t = (rang - 1) / 4
    k = male(maske(KOPF_B, HAUTB1), hautfarbe([(0, .1, 1.2), (.62, -.1, .75), (-.62, -.1, .75), (.8, .1, 0), (-.8, .1, 0)], 0.55))
    k += male(h([(0, .4, .9), (0, .16, 1.1), (0, -.12, 1.42), (0, -.28, 1.2), (.24, -.2, 1.06), (-.24, -.2, 1.06), (.2, -.04, 1.16), (-.2, -.04, 1.16), (.12, .24, .84), (-.12, .24, .84), (.16, -.24, .9), (-.16, -.24, .9)], HAUTB1),
              hautfarbe([(0, -.14, 1.4)], 0.5))
    for s in (-1, 1):
        k += [h([(s * .17, .1, .8), (s * .6, .25, .63), (s * .38, .33, .74), (s * .4, .04, .8), (s * .37, .18, .9), (s * .38, .18, .5)], '#f6ecdc'),
              h([(s * (.33 + math.cos(w) * .095), .19 + math.sin(w) * .1, .885 - abs(math.cos(w)) * 0.02) for w in (0, 1.05, 2.1, 3.14, 4.19, 5.24)] + [(s * .33, .19, .93), (s * .33, .19, .8)], '#3e8a5a'),
              h([(s * (.33 + a), .19 + b, .925) for a, b in ((-.035, 0), (.035, 0), (0, .06), (0, -.06))] + [(s * .33, .19, .95)], '#1a0c10'),
              # Oberlid und Tränensack
              h([(s * .13, .2, .88), (s * .64, .36, .64), (s * .38, .36, .95), (s * .36, .24, .95), (s * .38, .46, .84), (s * .2, .3, .9)], '#c86e52'),
              schwung([(s * .16, .06, .87), (s * .38, -.02, .93), (s * .62, .12, .72)], [.02, .06, .01], [.02, .05, .01], '#d07e62', m=1),
              # Braue: dicker gefalteter Balken, außen aufgeschwungen
              schwung([(s * .04, .3, 1.06), (s * .34, .47, 1.08), (s * .66, .68, .84), (s * .98, .98, .56)], [.1, .17, .15, .01], [.09, .1, .08, .01], B2, m=2),
              # Ohr
              h([(s * .72, .24, .1), (s * .72, -.22, .1), (s * 1.02, .42, -.14), (s * 1.0, .02, -.06), (s * .74, .02, -.12), (s * .86, .06, .1)], HAUTB2),
              reif((s * .92, -.16, .02), (1, 0, 0), .09, .05, GOLD, n=6)]
        # Schnauzbart: zwei Schwünge je Seite
        k += [schwung([(s * .03, -.3, 1.16), (s * .34, -.42, 1.16), (s * .74, -.42, .92), (s * 1.12, -.12, .66)], [.1, .19, .14, .005], [.09, .13, .09, .005], B3, hoch=(0, .4, 1)),
              schwung([(s * .04, -.42, 1.1), (s * .3, -.62, 1.14), (s * .6, -.78, .98), (s * .9, -.72, .8)], [.08, .16, .12, .005], [.08, .12, .08, .005], B1, hoch=(0, .4, 1)),
              # Backenbart läuft vom Ohr in den Bart
              schwung([(s * .74, .26, .34), (s * .8, -.24, .5), (s * .74, -.9, .72), (s * .5, -1.5, 1.0)], [.09, .24, .3, .02], [.06, .12, .12, .01], B2, hoch=(s, 0, .5)),
              schwung([(s * .74, -.3, .3), (s * .92, -.8, .36), (s * .98, -1.3, .5), (s * 1.12, -1.62, .66)], [.1, .22, .16, .005], [.05, .1, .08, .005], B1, hoch=(s, 0, .4))]
    k.append(h([(-.13, -.52, 1.02), (.13, -.52, 1.02), (0, -.46, 1.08), (0, -.6, 1.06), (0, -.52, .9)], '#5a1a1c'))
    # Bart im Plissee: Berg- und Talfalten laufen zusammen
    ringe = [(-.36, .72, .34, .62), (-.8, .9, .46, .72), (-1.35, .84, .5, .84), (-1.9, .6, .42, .96), (-2.35, .34, .3, 1.04), (-2.66, .17, .17, 1.06)]
    ringe = [(-.36 + (y + .36) * bl, bx, bz, .62 + (z - .62) * min(1, bl)) for y, bx, bz, z in ringe]
    v, fl, n = [], [], 18
    for j, (y, bx, bz, z) in enumerate(ringe):
        for i in range(n):
            w = i / n * TAU + math.pi / 2
            e = 1.07 if i % 2 == 0 else 0.86
            v.append((math.cos(w) * bx * e, y - (0.09 if i % 2 == 0 else 0) * (j > 0), math.sin(w) * bz * e + z))
    for j in range(len(ringe) - 1):
        for i in range(n):
            a, b = j * n + i, j * n + (i + 1) % n
            fl += [[a, b, b + n], [a, b + n, a + n]] if i % 2 else [[a, b, a + n], [b, b + n, a + n]]
    fl += [list(range(n)), list(reversed(range(len(v) - n, len(v))))]
    k += male(falten(v, fl, B1), lambda p: (B3, B2, (-p.y - .3) / 2.4 / bl + (zufall.random() - .5) * .35))
    # Haarschweif: Knoten, dann drei Federn aus rotem Papier nach hinten
    rot, rot2 = ('#d22a2a', '#8e1626') if weg != 'waechter' else (stoff, misch(stoff, '#101830', .4))
    k += [reif((0, 1.06, -.12), (0, 1, -.35), .24, .2, GOLD, n=8), reif((0, 1.2, -.18), (0, 1, -.35), .19, .14, rot2, n=8, glanz=0)]
    la = (.62, 1.0, 1.3, 1.55, 1.8)[rang - 1]
    schweif = []
    for x, ho, lang, br, c in ((0, 1.0, 1.0, .42, rot), (.16, .8, .8, .34, rot2), (-.18, .72, .72, .32, rot), (.05, .5, .58, .26, rot2), (-.3, 1.15, .9, .24, rot2))[:rang]:
        schweif.append(schwung([(0, 1.18, -.16), (x * .5 - .22, 1.2 + .66 * ho * la, -.36), (x - .8 * lang, 1.16 + .8 * ho * la, -.8 * lang * la), (x * 1.6 - 1.5 * lang * la, .95 + .3 * ho, -1.35 * lang * la), (x * 2 - 1.95 * lang * la, .3 + .1 * ho, -1.6 * lang * la)],
                               [.1, .28 * br / .42, br * la ** .5, br * .62 * la ** .5, .005], [.1, .12, .1, .06, .004], c, hoch=(0, 1, .4), m=3))
    k += wehen(schweif, (0, 1.2, -.2), .8)
    if weg == 'berserker':  # Kriegsbemalung quer übers Gesicht
        for s in (-1, 1):
            k.append(h([(s * .3, -.02, .955), (s * .72, .1, .72), (s * .7, -.1, .72), (s * .32, -.14, .95), (s * .5, -.02, .88)], '#a81a20'))
    if weg == 'waechter' and rang >= 4:  # Stirnreif mit Stein
        for s in (-1, 1):
            k.append(schwung([(0, .62, .93), (s * .4, .66, .84), (s * .7, .6, .4), (s * .74, .5, -.2)], [.09, .07, .06, .04], [.05, .05, .05, .04], GOLD, glanz=.7, hoch=(0, 0, 1)))
        stein = [raute((0, .7, .96), (0, .1, 1), (0, 1, 0), .13, .2, .12, licht)]
        setze(f.g, stein, ort, (-.12, .24, 0), g)
    setze(f.r, k, ort, (-.12, .24, 0), g)


def schulterplatte(liste, an, g, c, rand, r=1.2, th=(130, -8), spitz=26, psi=78, nu=6, nv=4, hoch=0.0, seiten='lru', ruck=None):
    """Gewölbte Platte über der Schulter, unten zur Spitze gefaltet, mit goldenem Saum."""
    def fn(u, v):
        s = 2 * u - 1
        th1 = th[1] - spitz * (1 - abs(s))
        a = math.radians(th[0] + (th1 - th[0]) * v)
        p = math.radians(psi * s * ((0.96 + 0.16 * v) if s > 0 else (0.72 + 0.28 * v)))  # vorn weiter herumgezogen
        rr = g * r * (1 + 0.1 * v * v + (0.035 if round(u * nu) % 2 else 0) * v)
        return an((0.6 * g + math.cos(a) * math.cos(p) * rr), 0.06 * g + hoch * g + math.sin(a) * math.cos(p) * rr * 0.96, math.sin(p) * rr * 0.98 - 0.04 * g)
    liste += platte(fn, nu, nv, c, rand, seiten, (0.1, 0.13), g * 0.05, g * 0.06, ruck, zentrum=an(0.6 * g, 0, 0), glanz=0.25)
    return fn


def faecher(ort, dreh, r0, r1, winkel, n, c, c2, saum, spitz=0.12):
    """Klappfächer: Berg- und Talfalten in zwei Tönen, gezackter Goldsaum."""
    k = 2 * n

    def fn(u, v):
        a = math.radians(winkel * (u - .5))
        i = round(u * k)
        r = r0 + (r1 * (1 + (spitz if i % 2 else 0)) - r0) * v
        return (math.sin(a) * r, math.cos(a) * r, (.045 if i % 2 else -.045) * r1 * (.25 + v))
    teile = platte(fn, k, [0, .55], c, None, dicke=.01, ruck=c2, zentrum=(0, r1 * .5, -1))
    teile += platte(lambda u, v: fn(u, .52 + .36 * v), k, 1, c2, None, dicke=.01, ruck=c, zentrum=(0, r1 * .5, -1))
    teile += platte(lambda u, v: fn(u, .86 + .14 * v), k, 1, saum, None, dicke=.014, ruck=saum, zentrum=(0, r1 * .5, -1), glanz=.7)
    aus = []
    setze(aus, teile, ort, dreh)
    return aus


def fellkragen(ort, rx, rz, l, c, c2, n=13):
    """Kragen aus gefalteten Büscheln in zwei Lagen."""
    aus = []
    for lage_, (h0, la, farbe_) in enumerate(((0, 1.0, c2), (.03, .8, c))):
        for i in range(n):
            w = (i + .5 * lage_) / n * TAU
            if -.9 < math.sin(w) and math.sin(w) > .8:  # vorn Platz für den Bart
                continue
            d = Vector((math.cos(w), 0, math.sin(w)))
            q = Vector((-d.z, 0, d.x))
            p = Vector(ort) + Vector((d.x * rx, h0, d.z * rz))
            ll = l * la * (.85 + zufall.random() * .35)
            aus.append(h([p - d * l * .3 + Vector((0, .03, 0)), p + q * l * .36, p - q * l * .36, p + d * ll * .5 + Vector((0, l * .3, 0)), p + d * ll + Vector((0, -l * .45, 0)) + q * l * .15, p + d * ll * .3 - Vector((0, l * .25, 0))], farbe_))
    return aus


def rune(teile, ort, n, hoch, g, zeichen, c):
    """Eingeprägte, leuchtende Rune aus Faltstegen."""
    o, n = Vector(ort), Vector(n).normalized()
    u = Vector(hoch)
    u = (u - n * u.dot(n)).normalized()
    q = u.cross(n)
    for x0, y0, x1, y1 in zeichen:
        a, b = o + (q * x0 + u * y0) * g, o + (q * x1 + u * y1) * g
        e = (b - a).normalized().cross(n) * g * .13
        d = (b - a).normalized() * g * .1
        teile.append(h([a - d, b + d, a + e, a - e, b + e, b - e, a + n * g * .13, b + n * g * .13, a - n * g * .1, b - n * g * .1], c))


ZEICHEN = dict(berserker=[(-.4, -.8, 0, .8), (0, .8, .4, -.8), (-.55, .1, .55, .1)], waechter=[(-.5, .7, .5, .7), (-.5, .7, -.5, -.05), (.5, .7, .5, -.05), (-.5, -.05, 0, -.85), (.5, -.05, 0, -.85)])


# Je Rang: Armgröße, Schulterbreite, Kopfhöhe über der Schulter, Kopfgröße, Bartlänge
BROM = {1: (.152, .215, .285, .13, .6), 2: (.2, .25, .33, .142, 1), 3: (.245, .275, .39, .153, 1), 4: (.285, .295, .45, .165, 1.05), 5: (.32, .315, .5, .178, 1.1)}


def krieger(rang, weg):
    """Brom: verschränkte Arme, breiter als er hoch ist, auf Stelzenbeinen."""
    f = Figur(gross=1.0, schwung=0.6)
    stoff, licht = WEGFARBE[weg] if weg else ('#b83026', '#ffc060')
    t = (rang - 1) / 4
    g, ax, kh, kg, bl = BROM[rang]
    ruest = {None: '#62505e', 'berserker': '#5c3440', 'waechter': '#44567e'}[weg]
    gold = '#b8783a' if rang == 1 else RAND_GOLD
    f.meta['wucht'] = True  # Arme bleiben verschränkt, zum Schlag rammt der ganze Körper
    hose, wams = '#54303a', '#5a3642'
    leder, leinen, leinen2 = '#6e4030', '#dcc6a4', '#b89a78'
    tinte = {None: '#7c3a34', 'berserker': '#9c1c1c', 'waechter': '#28508e'}[weg]
    hy, sy = 0.76 + t * 0.16, 1.2 + t * 0.24  # die Beine wachsen mit, sonst versinken sie hinter den Fäusten
    ky = sy + kh
    stelze(f, 0.08, hy, 0.085, hose, gold, 0.034, '#5e3a3e', rang > 1)
    # Rumpf: schmale Taille, Keil bis zu den Schultern, Wams übereinandergeschlagen
    leib_ = wulst([(0, hy - .06, 0), (0, hy + .04, 0), (0, hy + .13, 0), (0, hy + .29, .01), (0, sy, 0), (0, sy + .1, -.01)], [.05, .085, .072, .15, .215, .12], wams, n=10, m=1).um(s=((1.02, 1.2, 1.26, 1.32, 1.4)[rang - 1], 1, .95))
    f.r.append(leib_)
    f.r.append(wulst([(0, sy + .04, 0), (0, sy + .16, .02), (0, ky - .3 * kg, .05)], [.1, .078, .066 + t * .02], HAUTB2, n=8, m=1))
    for s in (-1, 1):  # Nackenmuskel füllt die Senke zwischen Hals und Schulter
        f.r += male(wulst([(s * .03, ky - .75 * kg, .0), (s * (ax * .4), sy + .5 * kh, -.02), (s * (ax + .1 * g), sy + .45 * g, -.03)], [.05, .075 + .12 * g, .3 * g], HAUTB1, n=8, m=1), hautfarbe([(0, ky, 0)], .2))
    for s in (-1, 1):
        f.r.append(schwung([(s * .15, sy + .1, .06), (s * .07, sy - .03, .2), (-s * .02, hy + .25, .165), (-s * .06, hy + .1, .075)], [.045, .05, .035, .015], [.02, .025, .02, .01], stoff if s > 0 else misch(stoff, '#200810', .35), hoch=(0, .2, 1), m=2))

    # Rücken: Riemen über Kreuz mit Ring, eingeprägte Faltwinkel
    rueck = haut([leib_])
    for k in range(3):
        y = hy + .2 + k * (sy - hy - .24) / 3
        w = .05 + k * .035
        f.r.append(steg(rueck, [(-w, y + .05, 0), (0, y, 0), (w, y + .05, 0)], .012, '#7e4c56', (0, 0, -1), .012, spitz=(.1, .1)))
    if rang < 3:
        for s in (-1, 1)[2 - rang:]:
            f.r.append(steg(rueck, [(s * .17, sy + .07, 0), (0, sy - .13, 0), (-s * .1, hy + .1, 0)], .024, leder, (0, 0, -1), .016))
        if rang == 2:
            f.r += [ring(.038, .011, gold, (0, sy - .13, -.215), (TAU / 4, 0, 0), n=10, m=5, glanz=.8, weich=20)]
        else:  # Riemen der einzelnen Schulterkappe, vorn herum
            f.r.append(steg(rueck, [(.17, sy + .07, 0), (.02, sy - .12, 0), (-.1, hy + .12, 0)], .022, leder, (0, 0, 1), .034))

    def kragen(u, v):
        w = math.radians(-60 + 300 * u)
        r = .1 + .06 * v
        return (math.cos(w) * r * 1.15, sy + .06 + .1 * v * (1.2 if round(u * 10) % 2 else .9), math.sin(w) * -r)
    f.r += platte(kragen, 10, 1, stoff, gold if rang > 1 else None, 'u', (.1, .25), .005, .008, misch(stoff, '#000000', .3), zentrum=(0, sy + .1, 0))
    # Gürtel mit Schnalle, Schärpe mit zwei Enden
    f.r += [reif((0, hy + .035, 0), (0, 1, 0), .1, .08, '#3c2228', n=10, glanz=.1)]
    b = .038 + t * .014
    f.r += [quader(.022, b * 2.2, .02, gold, (s * b, hy + .035, .122), glanz=.8, fase=0) for s in (-1, 1)]
    f.r += [quader(b * 2 + .022, .02, .02, gold, (0, hy + .035 + s * b, .122), glanz=.8, fase=0) for s in (-1, 1)]
    f.r.append(raute((0, hy + .035, .12), (0, 0, 1), (0, 1, 0), b * .5, b * .7, .02, gold, glanz=.8))
    dunkel = misch(stoff, '#200810', .4)
    kurz = .62 if rang == 1 else 1
    f.r += wehen(bahn([(.055, hy + .03, .11), (.075, hy - .1 * kurz, .165), (.085, hy - .24 * kurz, .18), (.12, hy - (.42 + t * .08) * kurz, .21)], [.03, .045, .06, .05], stoff, dunkel, gold if rang >= 2 else None, falz=2, tiefe=.03, nu=4, nv=5, hinten=False, zipfel=.35), (.055, hy + .03, .1), .55)
    if rang >= 2:
        f.r += wehen(bahn([(-.06, hy + .03, .1), (-.09, hy - .08, .165), (-.13, hy - .2, .18)], [.025, .04, .03], dunkel, stoff, None, falz=2, tiefe=.025, nu=4, nv=3, hinten=False), (-.06, hy + .03, .09), .35)
    if rang == 2:  # Rockschöße hinten, bis der Umhang sie ablöst
        for s in (-1, 1):
            f.r += wehen(bahn([(s * .05, hy + .05, -.09), (s * .08, hy - .1, -.175), (s * .13, hy - .3, -.24)], [.045, .07, .06], stoff if s > 0 else dunkel, dunkel, gold, falz=2, tiefe=.03, nu=4, nv=4, zipfel=.35), (s * .05, hy + .05, -.09), .6)
    brom_kopf(f, rang, weg, (0, ky, .07), kg, stoff, licht, bl)

    ay = sy + .01
    f.meta['arm'] = [ax, ay, 0.0]
    farben_z = ((-1, '#d84a16'), (1, '#f4761e'), (0, '#ffa03a'))
    ende = Vector((.056 if rang > 1 else .03, ky - (.36 + 2.24 * bl) * kg, .07 + (.62 + .4 * min(1, bl)) * kg))
    if rang >= 2:  # Bartzopf liegt über den verschränkten Unterarmen
        vorn = 2.42 * g + .06
        zug = [ende, Vector((.06, max(ende.y - .03, ay - .4 * g + .04), max(ende.z + .05, 1.5 * g))), Vector((.075, ay - .95 * g, vorn)), Vector((.055, ay - 1.75 * g - .03, vorn + .01))]
        z = zopf(zug, [.045, .058 + t * .016, .054 + t * .016, .04 + t * .008], '#ee6a1c', '#c83e14')
        z += [reif(ende, (0, 1, -.3), .036 + t * .006, .04, gold, n=7), reif(zug[-1], (0, 1, 0), .034 + t * .006, .04, gold, n=7)]
        e, k = zug[-1], 1 + t * .5
        z += [schwung([e, e + Vector((s * .025 * k, -.05 * k, .01)), e + Vector((s * .015 + .01, -.14 * k, -.01 + abs(s) * -.01))], [.016, .03 * k, .002], [.016, .02 * k, .002], c, m=2) for s, c in farben_z]
        f.r += wehen(z, zug[1], .3)
    else:  # Rekrut: kurzer Bart, nur ein Lederband
        z = [reif(ende + Vector((0, .02, 0)), (0, 1, -.3), .026, .03, leder, n=7, glanz=.1)]
        z += [schwung([ende + Vector((0, .02, 0)), ende + Vector((s * .02, -.03, .01)), ende + Vector((s * .012, -.085, .012))], [.014, .024, .002], [.014, .016, .002], c, m=1) for s, c in farben_z]
        f.r += wehen(z, ende + Vector((0, .1, 0)), .15)

    for s in (-1, 1):
        liste = f.r if s < 0 else f.a
        glut = f.g if s < 0 else f.ga
        o = Vector((-ax, ay, 0)) if s < 0 else Vector()
        o2 = Vector((s * ax, ay, 0))  # Leuchtendes steht immer in Figur-Koordinaten

        def an(x, y, z, o=o, s=s):
            return Vector((o.x + s * x, o.y + y, o.z + z))
        G = lambda x, y, z: an(x * g, y * g, z * g)
        V = lambda x, y, z: Vector((s * x, y, z)) * g
        # linker Unterarm liegt tiefer und näher am Leib, der rechte darüber
        hub = max(0, t - .5)  # große Arme rücken weiter auseinander
        ty, tz = (-.76 - .1 * hub, -.34 + .3 * hub) if s < 0 else (.16 * hub, .24 + .08 * hub)
        faustx = -(ax + .45 * g) / g  # knapp über die Mitte hinaus
        ell = G(1.35, -1.45 + ty * .4, .3)

        def muskel(lauf, w):
            return 1 + .08 * math.cos(2 * w + .5) + .07 * math.cos(3 * w + 1.2)
        rot = hautfarbe([ell, G(1.45, -1.3 + ty * .5, .4)], g * 1.0)
        ober = male(wulst([G(-.35, .02, -.05), G(.2, .12, -.05), G(.75, .02, -.04), G(1.1, -.5, 0), G(1.2, -1.05, .08), G(1.2, -1.45 + ty * .3, .25)], [.45 * g, .82 * g, .96 * g, .94 * g, .84 * g, .6 * g], HAUTB1, n=10, m=1, form=muskel, streu=.05), rot)
        # Muskelstränge treten aus dem Arm: Bizeps in zwei Köpfen, Trizeps, Schulterkeil
        for a, b, r, k in (((.8, -.1, .4), (1.0, -1.6 + ty * .3, .25), .4, (-.02, 0, .26)), ((1.3, -.1, .35), (1.3, -1.6 + ty * .3, .2), .38, (.12, 0, .28)),
                           ((1.3, -.1, -.4), (1.4, -1.6 + ty * .3, -.1), .46, (.22, 0, -.16))):
            ober += male(spindel(G(*a), G(*b), r * g, HAUTB1, V(*k)), rot)
        liste += ober
        unter = male(wulst([G(1.28, -1.35 + ty * .5, -.12), G(1.3, -1.32 + ty * .6, .4 + tz * .4), G(.98, -1.22 + ty * .85, .92 + tz * .8), G(.35, -1.1 + ty, 1.24 + tz), G(-.1, -1.02 + ty, 1.34 + tz), G(faustx * .62, -.98 + ty, 1.38 + tz)],
                           [.42 * g, .84 * g, .92 * g, .7 * g, .54 * g, .44 * g], HAUTB1, n=10, m=1, form=muskel, streu=.05), rot)
        kern = haut(unter)
        # Ellenknochen und Speichenmuskel: drei lange Grate, die zur Armschiene laufen
        for a, b, r, k in (((1.62, -.95 + ty * .55, .15), (.5, -.72 + ty * .95, 1.3 + tz), .34, (.12, .2, .1)), ((1.72, -1.4 + ty * .6, .1), (.6, -1.25 + ty * .95, 1.66 + tz), .32, (.2, .0, .2)),
                           ((1.35, -1.6 + ty * .55, .2), (.5, -1.62 + ty * .95, 1.4 + tz), .3, (.12, -.16, .12))):
            unter += male(spindel(G(*a), G(*b), r * g, HAUTB1, V(*k)), rot)
        liste += unter
        h1, h2 = G(.38, -1.1 + ty, 1.22 + tz), G(faustx * .66, -.98 + ty, 1.39 + tz)
        ri = (h2 - h1).normalized()
        if rang == 1:  # Bandagen: überlappende Leinenlagen, ein loses Ende
            for k in range(5):
                m = h1.lerp(h2, .04 + k * .235)
                kipp = Vector((0, (-1) ** k * .16, .1))
                liste.append(reif(m, ri + kipp, (.72 - k * .045) * g, .42 * g, leinen if k % 2 == 0 else leinen2, n=10, dick=.07, glanz=0))
            e = h1.lerp(h2, .3) + Vector((0, -.62 * g, .1 * g))
            liste += wehen(bahn([e, e + Vector((0, -.05, .02)), e + Vector((s * .02, -.13, .01))], [.018, .02, .016], leinen, leinen2, falz=1, tiefe=.012, nu=2, nv=3, hinten=False), e, .4)
        else:  # Armschiene: gefaltete Röhre mit Goldrändern, folgt dem Unterarm
            schiene = wulst([h1, h1.lerp(h2, .35), h1.lerp(h2, .7), h2], [.78 * g, .72 * g, .62 * g, .6 * g], ruest, n=10, m=1, glanz=.2)
            liste.append(schiene)
            liste += [reif(h1, ri, .78 * g, .2 * g, gold, n=10, dick=.09), reif(h2, ri, .6 * g, .17 * g, gold, n=10, dick=.09)]
            if rang == 2:
                sb = haut([schiene])
                siegel(liste, sb, h1.lerp(h2, .42), (0, .25, 1), (0, 1, 0), .36 * g, [[(-.9, .8), (-.3, 0), (-.9, -.8)], [(-.1, .8), (.5, 0), (-.1, -.8)]] if s > 0 else [[(.9, .8), (.3, 0), (.9, -.8)], [(.1, .8), (-.5, 0), (.1, -.8)]], .05 * g, gold, hoehe=.05 * g, glanz=.7)
        # Fäuste: die obere stößt nach vorn, die untere schiebt sich unter dem anderen Arm durch
        vor, auf = ((ri * .62 + Vector((0, .02, .8))), (0, 1, -.1)) if s > 0 else ((ri * .85 + Vector((0, -.22 - .36 * t, .5))), (0, 1, .1))
        vor = vor.normalized()
        liste += male(scharf(kugel(.5 * g, HAUTB1, h2 + ri * .1 * g, stufe=1)), rot)
        faust_f(liste, h2 + ri * .28 * g + vor * .42 * g, .6 * g, vor, auf, daumen=-s)
        # Tätowierungen, Narben: aufgelegte Faltstege
        haupt = haut(ober), haut(unter)
        if rang == 1:
            narbe(liste, haupt[1], G(1.5, -1.0 + ty * .6, .9), G(1.0, -1.5 + ty * .6, 1.2), .055 * g, (s * .3, 0, 1))
            if s > 0:
                siegel(liste, haupt[0], G(1.25, -.7, .7), (s * .55, 0, 1), (0, 1, 0), .34 * g, TATAU['rekrut'], .06 * g, tinte, hoehe=.02 * g)
        else:
            art = weg or 'veteran'
            siegel(liste, haupt[1], G(1.3, -1.32 + ty * .7, .9), (s * .45, -.05, 1), (0, 1, 0), (.4 + .03 * rang) * g, TATAU[art], .062 * g, tinte, hoehe=.025 * g)
            # Winkel außen auf dem Oberarm, unter dem Panzer hervor
            siegel(liste, haupt[0], G(1.6, -1.0, .1), (s, 0, .3), (0, 1, 0), .36 * g, [[(-.8, -k * .45), (0, .35 - k * .45), (.8, -k * .45)] for k in range(2 + (rang >= 3))], .06 * g, tinte, hoehe=.025 * g, spitz=(.15, .15))
            if s < 0 or rang >= 4:
                narbe(liste, haupt[1], G(1.75, -1.55 + ty * .6, .3), G(1.55, -1.0 + ty * .6, .7), .045 * g, (s * 1, 0, .6))
        if rang >= 3:  # Rune auf der Armschiene
            vz = (Vector((0, .35, 1)) - ri * Vector((0, .35, 1)).dot(ri)).normalized()
            m = h1.lerp(h2, .3 if s < 0 else .28)
            liste.append(raute(m + vz * .75 * g, vz, ri, .42 * g, .48 * g, .05 * g, gold, glanz=.7))
            liste.append(raute(m + vz * .775 * g, vz, ri, .32 * g, .37 * g, .04 * g, '#24121c'))
            rune(glut, m + vz * .83 * g + (Vector() if s < 0 else o2), vz, (0, 1, .2), .17 * g, ZEICHEN[weg], licht)
        # Schulterpanzer: je Rang eine Lage mehr. Rang 1 trägt nur links eine Lederkappe
        innen = {1: 128, 2: 140, 3: 128, 4: 122, 5: 118}[rang]  # höhere Ränge lassen den Kopf frei
        if rang == 1:
            if s > 0:
                fn = schulterplatte(liste, an, g, leder, '#a86c46', r=1.1, th=(innen, 30), spitz=26, psi=66, nv=3, ruck='#3a2430')
                for u, v in ((.25, .4), (.75, .4)):
                    p = Vector(fn(u, v))
                    liste.append(raute(p, p - an(.6 * g, .06 * g, 0), (0, 1, 0), .07 * g, .07 * g, .06 * g, gold, glanz=.8))
            continue
        if rang >= 3:
            schulterplatte(liste, an, g, misch(ruest, '#180c18', .35), gold, r=1.12, th=(60, -34 - 8 * t), spitz=10, psi=74, nv=3)
        oben = []
        fn = schulterplatte(oben, an, g, ruest, gold, r=1.2, th=(innen, 14 if rang >= 3 else 2), spitz=30, ruck='#3a2430')
        aussen, deck = fn, oben
        if rang >= 4:
            deck = []
            aussen = schulterplatte(deck, an, g, misch(ruest, stoff, .45), gold, r=1.32, th=(innen - 4, 48), spitz=26, psi=62, nv=3)
            oben += deck
        liste += oben
        mitte = an(.6 * g, .06 * g, 0)
        # Prägung: gefaltete Winkel laufen über die Platte
        platte_b = haut(deck)
        for vv in (.3, .52) if rang >= 3 else (.42,):
            zug = [Vector(aussen(u, vv + (.1 if k % 2 else 0))) for k, u in enumerate((.2, .32, .42, .5, .58, .68, .8))]
            zug = [p + (p - mitte).normalized() * .07 * g for p in zug]
            liste.append(steg(platte_b, zug, .06 * g, misch(ruest, gold, .5), None, .06 * g, spitz=(.1, .1), kern=mitte, glanz=.4))
        for u, v in ((.2, .2), (.8, .2), (.36, .1), (.64, .1)):  # Nieten
            p = Vector(aussen(u, v))
            liste.append(raute(p, p - mitte, (0, 1, 0), .06 * g, .06 * g, .06 * g, gold, glanz=.8))
        p = Vector(aussen(.84, .56 if rang < 4 else .5))  # Siegel auf der Schulter
        liste.append(raute(p, p - mitte, (0, 1, 0), .2 * g, .3 * g, .1 * g, gold, glanz=.8))
        if rang >= 3:
            q = p - an(0, 0, 0) + o2
            glut.append(raute(q + (p - mitte).normalized() * .05 * g, p - mitte, (0, 1, 0), .12 * g, .19 * g, .13 * g, licht))
        if weg == 'berserker':  # Hauer brechen aus der Schulter, vor dem Gesicht bleibt frei
            for u, v, l in ((.5, .5, 1.25), (.22, .42, .85), (.76, .52, .7), (.5, .82, .7))[:rang - 1 if rang < 5 else 4]:
                p = Vector(aussen(u, v))
                d = (p - mitte).normalized()
                l *= g * (.75 + .25 * (rang - 3))
                liste.append(schwung([p - d * .1 * g, p + d * l * .55 + Vector((s * l * .12, 0, 0)), p + d * l * .85 + Vector((0, l * .42, 0))], [.2 * g, .13 * g, .004], [.2 * g, .13 * g, .004], '#f2e4c6', hoch=(0, 1, .3), m=3))
                liste.append(reif(p + d * .03 * g, d, .21 * g, .1 * g, gold, n=7))
                liste.append(reif(p + d * l * .3 + Vector((s * l * .05, 0, 0)), d, .165 * g, .05 * g, '#b08a5a', n=7, glanz=0))
        if weg == 'waechter':  # Kristallzinnen
            for u, v, l in ((.5, .46, 1.0), (.24, .4, .7), (.76, .5, .6), (.5, .8, .5))[:rang - 1 if rang < 5 else 4]:
                p = Vector(aussen(u, v))
                d = (p - mitte).normalized()
                l *= g * (.7 + .2 * (rang - 3))
                q = p - an(0, 0, 0) + o2
                e1 = d.orthogonal().normalized()
                e2 = d.cross(e1)
                r = .15 * g
                glut.append(h([q + d * l, q + e1 * r + d * l * .35, q - e1 * r + d * l * .3, q + e2 * r + d * l * .4, q - e2 * r + d * l * .33, q - d * .05 * g + e1 * r * .6, q - d * .05 * g - e1 * r * .6, q - d * .05 * g + e2 * r * .6, q - d * .05 * g - e2 * r * .6], licht))
                liste.append(reif(p + d * .02 * g, d, .17 * g, .1 * g, gold, n=7))
    if rang >= 3:  # Umhang im Plissee, das Wegzeichen in Gold darauf
        w = g * .3
        tuch_ = bahn([(0, sy + .08, -.13), (0, sy - .1, -.25 - w), (.0, .78 + t * .12, -.3 - w), (.05, .42 + t * .05, -.34 - w), (.16, .13, -.5 - w)], [.16, .22 + t * .05, .27 + t * .06, .32 + t * .07, .36 + t * .08],
                     stoff, dunkel, gold, falz=5, tiefe=.06, nu=10, nv=8, zipfel=.22)
        tb = haut(tuch_)
        gr = .15 + .03 * (rang - 3)
        zeichen = [[(x0, y0), (x1, y1)] for x0, y0, x1, y1 in ZEICHEN[weg]]
        siegel(tuch_, tb, (0, sy - .33, 0), (0, 0, -1), (0, 1, 0), gr, [RAUTE] + [[(x * .55, y * .6) for x, y in z] for z in zeichen], .016 + .004 * t, gold, hoehe=.02, glanz=.7)
        if rang >= 4:
            siegel(tuch_, tb, (0, sy - .33, 0), (0, 0, -1), (0, 1, 0), gr * 1.35, [[(-.2, .85), (-.68, .1), (-.68, -.1), (-.2, -.85)], [(.2, .85), (.68, .1), (.68, -.1), (.2, -.85)]], .012, misch(gold, '#ffffff', .3), hoehe=.018, glanz=.7)
        f.r += wehen(tuch_, [(-.16, sy + .08, -.13), (0, sy + .08, -.13), (.16, sy + .08, -.13), (0, sy - .1, -.25 - w)], .9)
        f.r += [reif((s * (.13 + t * .02), sy + .09, .06), (s * .3, .5, 1), .035, .03, gold, n=6) for s in (-1, 1)]
    if weg == 'berserker' and rang >= 4:  # Fell nur im Nacken, zwischen den Schulterplatten
        f.r += fellkragen((0, sy + .56 * kh, -.02), .12, .13, .15 + .03 * (rang - 4), '#c08a62', '#7a4638')
    if weg == 'waechter' and rang >= 4:  # Halsberge in zwei Lagen
        f.r += [reif((0, sy + .56 * kh, .0), (0, 1, .15), .125, .1, ruest, n=10, dick=.12), reif((0, sy + .56 * kh + .055, .008), (0, 1, .15), .128, .03, gold, n=10, dick=.1)]
    if weg == 'waechter' and rang >= 4:  # Rückenfächer wie eine Rüstungsstandarte, steht frei hinter den Schulterplatten
        n = 7 if rang == 4 else 9
        zf = -1.34 * g - .05
        f.r += faecher((0, sy + .06, zf), (-.1, 0, 0), .1, .72 + .14 * (rang - 4), 118 + 24 * (rang - 4), n, stoff, '#dce8f4', gold)
        f.r += [stab([(0, sy + .02, -.12), (0, sy + .12, zf - .01)], .035, gold, n=6, glanz=.7), raute((0, sy + .12, zf - .02), (0, 0, -1), (0, 1, 0), .1, .13, .06, gold, glanz=.8)]
        f.g.append(raute((0, sy + .12, zf - .05), (0, 0, -1), (0, 1, 0), .055, .075, .06, licht))
    if rang >= 5:  # kreisende Faltsplitter
        for i in range(5):
            w = i / 5 * TAU
            p = Vector((math.cos(w) * 1.12, .1 * (i % 2), math.sin(w) * 1.12))
            q = Vector((-p.z, 0, p.x)).normalized()
            f.krone.append(h([p + Vector((0, .15, 0)), p - Vector((0, .13, 0)), p + q * .055, p - q * .055 + Vector((0, .03, 0)), p + p.normalized() * .03, p - p.normalized() * .03], licht))
    return f


# ---------- Lyra ----------
LHAUT, LROT = '#fac4a6', '#de8a70'


def baender(ringe, farben, streu=.05):
    """Ineinanderliegende Schleifen (von innen nach außen) als Faltbänder, je Band eine Farbe oder ein Farbpaar."""
    n, aus = len(ringe[0]), []
    v = [Vector(p) for ri in ringe for p in ri]
    for k, c in enumerate(farben):
        f = []
        for i in range(n):
            a, b, u, w = k * n + i, k * n + (i + 1) % n, (k + 1) * n + i, (k + 1) * n + (i + 1) % n
            f += [[a, u, w], [a, w, b]] if (i + k) % 2 else [[a, u, b], [b, u, w]]
        o = falten(v, f, c if isinstance(c, str) else c[0], geschlossen=False, streu=streu)
        aus += [o] if isinstance(c, str) else male(o, c[2])
    return aus


def lyra_kopf(f, rang, weg, ort, g, stoff, licht, dunkel, gold):
    """Fast nur Auge: Lidfalten wie Blütenblätter um die leuchtende Kuppel, darüber die gefaltete Kapuze."""
    t = (rang - 1) / 4
    dreh = (-.04, .1, .07)
    k, glut = [], []
    R, ey, ez = .84, .1, .2
    n = 24

    def kuppel(x, y, mehr=0.0):
        rr = R + mehr
        return Vector((x, ey + y, ez + math.sqrt(max(.02, rr * rr - x * x - y * y))))
    # Augapfel aus versetzten Dreiecken, Farbe von der Mitte zum Rand dunkler
    hell, mittel, tief = {None: ('#fffb9a', '#ffe81e', '#a8a010'), 'scharf': ('#c0fff0', '#46e8d0', '#12707a'), 'wild': ('#f2ff9a', '#a8f02a', '#3f8018')}[weg]
    v, fl, m = [(0, ey, ez + R)], [], 14
    for j, w in enumerate((14, 32, 50, 68, 86)):
        for i in range(m):
            a = (i + .5 * (j % 2)) / m * TAU
            q = R * math.sin(math.radians(w))
            v.append((math.cos(a) * q, ey + math.sin(a) * q, ez + R * math.cos(math.radians(w))))
    fl += [[0, 1 + i, 1 + (i + 1) % m] for i in range(m)]
    for j in range(4):
        for i in range(m):
            a, b, u, w = 1 + j * m + i, 1 + j * m + (i + 1) % m, 1 + (j + 1) * m + i, 1 + (j + 1) * m + (i + 1) % m
            fl += [[a, u, b], [b, u, w]] if j % 2 == 0 else [[a, u, w], [a, w, b]]

    def iris(p):  # gefalteter Stern um die Pupille, dahinter abwechselnd helle und dunkle Blätter
        q = math.hypot(p.x, (p.y - ey) * 1.1) / R
        blatt_ = math.cos(math.atan2(p.y - ey, p.x) * 7)
        glanz_ = max(0, .5 - math.hypot(p.x + .3, p.y - ey - .34)) * 1.2
        if q < .55:
            return hell, mittel, q / .55 - glanz_ + blatt_ * .3
        return mittel, tief, (q - .55) / .4 - glanz_ + blatt_ * .28
    glut += male(falten(v, fl, hell, geschlossen=False), iris)
    # Schlitzpupille und Glanzlicht
    k.append(schwung([kuppel(0, y, .012) for y in (.6, .3, 0, -.3, -.6)], [.004, .075, .115 + t * .02, .075, .004], [.012, .03, .035, .03, .012], '#171006', hoch=(0, 0, 1), m=2))
    p0 = kuppel(-.3, .3, .02)
    glut.append(h([p0 + Vector(q) for q in ((-.1, -.02, -.03), (0, .1, -.03), (.09, .02, -.0), (0, -.09, .0), (0, 0, .03), (0, 0, -.04))], '#ffffff'))
    # Schleifen: Lidkante, Lidwulst, Wange, Kinnlinie, Hinterkopf
    ringe = [[] for _ in range(7)]
    for i in range(n):
        w = i / n * TAU
        c, s_ = math.cos(w), math.sin(w)
        a = abs(s_)
        oben = s_ > 0
        ox, oy = .8 * c, (.6 if oben else .56) * s_ * (.72 + .28 * a) + .05 * c * c * abs(c)
        e = kuppel(ox, oy)
        ringe[0].append(e - Vector((0, 0, .16)))
        ringe[1].append(e + Vector((0, 0, .03)))
        ringe[2].append(Vector((ox * 1.07, ey + oy * 1.12, e.z + .075 * (1 if oben else .6))))
        ringe[3].append(Vector((ox * 1.13, ey + oy * (1.3 if oben else 1.22), e.z - .03)))
        kinn = 0 if oben else a ** 1.6
        ringe[4].append(Vector((1.02 * c * (1 - .24 * kinn), .86 * s_ if oben else -.9 * a ** 1.15, .44 + .36 * kinn + (.12 * a if oben else 0))))
        ringe[5].append(Vector((1.06 * c * (1 - .5 * kinn), .98 * s_ if oben else -1.3 * a ** 1.25, .08 + .62 * kinn)))
        ringe[6].append(Vector((.8 * c * (1 - .3 * kinn), .85 * s_ if oben else -.86 * a, -.62)))
    rouge = hautfarbe([(.8, -.45, .6), (-.8, -.45, .6), (0, -.62, 1.0)], .5, LHAUT, LROT)
    k += baender(ringe, ['#4a1c22', '#6e2c2a', '#a24e40', ('#ffffff', 0, rouge), ('#ffffff', 0, rouge), ('#ffffff', 0, lambda p: (LHAUT, LROT, .5))])
    k.append(h([ringe[6][i] for i in range(0, n, 2)] + [(0, 0, -.9)], LROT))
    # Nase, Mund
    k += [h([(0, -.58, .95), (0, -.7, 1.04), (.05, -.71, .92), (-.05, -.71, .92), (0, -.73, .92)], '#ffdcc4'),
          h([(-.19, -.83, .84), (.19, -.82, .84), (.07, -.815, .93), (-.07, -.815, .93), (0, -.84, .94), (0, -.86, .8)], '#8a3038'),
          h([(-.1, -.87, .85), (.1, -.87, .85), (0, -.86, .925), (0, -.93, .87), (0, -.88, .8)], '#d8705e')]
    for s in (-1, 1):  # Wimpern: drei Klingen am äußeren Oberlid
        for w, l in ((22, .34), (38, .28), (54, .2)):
            a = math.radians(w)
            p = Vector((s * .84 * math.cos(a), ey + .6 * math.sin(a), .72 + .22 * math.sin(a)))
            d = Vector((s * math.cos(a * .8), math.sin(a * .8) + .25, .5)).normalized()
            k.append(schwung([p - d * .04, p + d * l * .55, p + d * l + Vector((0, l * .3, 0))], [.05, .04, .003], [.03, .025, .003], '#3a141c', m=2))
        # Ohr: lange Klinge mit gefalteter Mulde
        l = (.85, 1.2, 1.35, 1.5, 1.7)[rang - 1]
        ohr = [Vector((s * .92, -.16, .12)), Vector((s * (.92 + l * .35), -.06, .02)), Vector((s * (.92 + l * .7), .1, -.14)), Vector((s * (.92 + l), .3, -.36))]
        k += male(schwung(ohr, [.2, .2, .11, .004], [.08, .08, .05, .004], LHAUT, hoch=(0, .15, 1), m=3), hautfarbe([ohr[-1]], .7, LHAUT, LROT))
        k.append(schwung([ohr[0] + Vector((s * .08, 0, .07)), ohr[1] + Vector((0, -.01, .085)), ohr[2] + Vector((0, 0, .045))], [.09, .1, .004], [.018, .02, .004], '#b05848', hoch=(0, .15, 1), m=2))
        if rang >= 2:
            o = ohr[1] + Vector((s * .1, -.2, .02))
            k.append(reif(o, (1, 0, .3), .06, .035, gold, n=6))
            if rang >= 3:
                glut.append(kristall_k(.045, .2, licht, o - Vector((0, .16, 0)), n=4))
    # Haar: Ponysträhnen rahmen das Auge
    O1, O2, O3 = '#e8601a', '#b83a12', '#ff8a30'
    k.append(h([(0, 1.3, .7), (0, .86, .98), (-.55, 1.12, .62), (.55, 1.12, .62), (-.5, .76, .8), (.5, .76, .8), (-.8, .7, .3), (.8, .7, .3), (0, 1.2, .1)], O2))  # Haaransatz
    str_ = [schwung([(.1, 1.0, .72), (.62, .86, .84), (1.02, .3, .72), (1.0, -.4, .62), (.82, -1.0, .72), (1.02, -1.38, .82)], [.1, .22, .2, .19, .14, .004], [.05, .08, .07, .07, .06, .004], O1, hoch=(0, .3, 1)),
          schwung([(.5, .95, .6), (1.04, .5, .58), (1.12, -.2, .45), (1.0, -.95, .45), (.78, -1.5, .5)], [.1, .18, .16, .13, .004], [.05, .07, .07, .06, .004], O2, hoch=(.4, 0, 1)),
          schwung([(.1, 1.0, .74), (-.5, .94, .86), (-.92, .52, .8), (-1.02, .02, .68), (-1.12, -.3, .72)], [.1, .19, .16, .12, .004], [.05, .07, .06, .05, .004], O3, hoch=(0, .3, 1)),
          schwung([(-.5, .95, .6), (-1.02, .45, .56), (-1.08, -.3, .42), (-.92, -.9, .46), (-1.08, -1.28, .56)], [.1, .17, .17, .13, .004], [.05, .07, .07, .06, .004], O1, hoch=(-.4, 0, 1))]
    for o in str_:
        k += wehen([o], o.v[0], .28)
    # Kapuze: ein einziges Blatt, hinten zur scharfen Kante gelegt, oben und unten in Spitzen
    lg = (0, 0, .12, .24, .4)[rang - 1]
    kz = (0, .62, .8, .95, 1.15)[rang - 1]  # Rang 1: knappe Kappe, danach wächst die Schleppe der Kapuze
    k, ohne = [], k
    halb = [  # je Spalte von der Kinnseite zum Scheitel: Saum, Mitte, hinten, Rückenkante
        [(.6, -1.12, -.2), (.66, -1.3 - .2 * kz, -.62), (.4, -1.45 - .5 * kz, -.95 - .2 * kz), (0, -1.5 - 1.0 * kz, -1.15 - .55 * kz)],
        [(1.0, -.66, -.02), (1.1, -.84, -.55), (.78, -1.1, -1.1), (0, -1.05 - .2 * kz, -1.22 - .2 * kz)],
        [(1.2, .04, .22), (1.3, -.1, -.35), (.95, -.25, -.95), (0, -.25, -1.28)],
        [(1.1, .66, .62), (1.2, .66, -.05), (.86, .5, -.85), (0, .6, -1.3)],
        [(.62, 1.14, .9), (.7, 1.28, .12), (.5, 1.24, -.8), (0, 1.35, -1.4)],
        [(0, 1.36, 1.06), (0, 1.62, .2), (0, 1.62 + .18 * kz, -.7), (0, 1.66 + .4 * min(kz, 1) + lg * .3, -1.25 - .3 * min(kz, 1) - lg * .4)]]
    if rang == 1:  # Zipfelkappe: im Nacken schmal, oben spitz nach hinten gezogen
        for sp, (za, zb) in zip(halb, ((-.62, -.7), (-.86, -.95), (-.98, -1.25), (-1.0, -1.5), (-1.02, -1.78), (-.8, -2.05))):
            sp[2], sp[3] = (*sp[2][:2], za), (*sp[3][:2], zb)
        halb[4][3], halb[5][3] = (0, 1.42, -1.78), (0, 1.8, -2.05)
    else:  # im Nacken eingezogen, am Hinterkopf gewölbt, unten schwingt die Schleppe wieder aus
        for i, (za, zb) in {1: (-.92, -.98 - .2 * kz), 2: (-.8, -1.0), 3: (-.88, -1.34), 4: (-.95, -1.66)}.items():
            halb[i][2], halb[i][3] = (*halb[i][2][:2], za), (*halb[i][3][:2], zb)
    G = [[(-x, y, z) for x, y, z in (sp[r_] for sp in halb)] + [sp[r_] for sp in reversed(halb[:-1])] for r_ in range(4)]
    glatt = netzgitter(G)

    def kapuze(u, w):
        p = glatt(u, w)
        knick = .13 * math.sin(w * math.pi) * (1 if round(w * 6) % 2 else -.35)
        return p + Vector((p.x, p.y * .6, 0)).normalized() * knick if abs(p.x) > 1e-4 else p
    blatt_k = platte(kapuze, 10, [0, 1 / 6, 1 / 3, .5, 2 / 3, 5 / 6, 1], stoff, gold if rang > 1 else misch(stoff, '#e8d870', .45), 'olr', (.035, .075), .035, .045, dunkel, zentrum=(0, 0, -.2), randglanz=.7 if rang > 1 else 0)
    baum = haut(blatt_k)
    k += male_platte(blatt_k, stoff, misch(stoff, '#e8d870', .3), dunkel)
    hint = (0, .12, -1)
    if rang == 1:  # zwei Flicken-Winkel am Hinterkopf
        siegel(k, baum, (0, .3, 0), hint, (0, 1, 0), .6, [[(-.7, .3 - i * .5), (0, -.1 - i * .5), (.7, .3 - i * .5)] for i in range(2)], .05, dunkel, hoehe=.05, schritt=.12, spitz=(.1, .1))
    else:
        siegel(k, baum, (0, -.55 - .1 * kz, 0), hint, (0, 1, 0), .8, [[(-.95 + i * .22, .55 - i * .42), (-.1, .1 - i * .42)] for i in range(3)] + [[(.95 - i * .22, .55 - i * .42), (.1, .1 - i * .42)] for i in range(3)], .05, misch(stoff, '#e8d870', .3), hoehe=.05, schritt=.12, spitz=(.1, 1))
        # das wachende Auge auf dem Rücken der Kapuze
        siegel(k, baum, (0, .35, 0), hint, (0, 1, 0), .5 + .07 * rang, AUGE_Z + [[(-.5, .95), (0, 1.15), (.5, .95)]] * (rang >= 3), .045, gold, hoehe=.06, schritt=.12, glanz=.7)
        siegel(glut if rang >= 3 else k, baum, (0, .35, 0), hint, (0, 1, 0), .5 + .07 * rang, [[(0, .45), (.2, 0), (0, -.45), (-.2, 0), (0, .45)]], .05, licht if rang >= 3 else gold, hoehe=.06, schritt=.12)
    for w_, u0 in ((.46, .05), (.24, .04))[:(0, 1, 1, 2, 2)[rang - 1]]:  # aufgelegte Faltbänder quer über die Kapuze
        zug = [kapuze(u0 + (1 - 2 * u0) * i / 12, w_) for i in range(13)]
        zug = [p + (p - Vector((0, p.y * .7, -.3))).normalized() * .06 for p in zug]
        band = []
        for i in range(12):
            a_, b_ = zug[i], zug[i + 1]
            n_ = ((a_ + b_) / 2 - Vector((0, .2, -.35))).normalized()
            q_ = (b_ - a_).normalized().cross(n_) * .05
            band.append(h([a_ + q_, a_ - q_, b_ + q_, b_ - q_, (a_ + b_) / 2 + n_ * .05, a_ - n_ * .05, b_ - n_ * .05], dunkel if rang < 3 else gold))
        k += band
    k.append(schwung([Vector(sp[3]) - Vector((0, 0, .01)) for sp in halb], [.012, .04, .055, .06, .055, .03], [.05, .06, .06, .06, .06, .04], gold if rang >= 3 else misch(stoff, '#e8d870', .4), hoch=(0, 0, -1), m=2))  # Rückennaht
    if rang >= 2:
        k.append(schwung([(0, 2.0 + lg * .3, -1.45 - lg * .4), (.12, 2.0 + lg * .5, -1.8 - lg), (.3, 1.7 + lg * .3, -2.05 - lg * 1.4), (.36, 1.36, -2.0 - lg * 1.6)], [.12, .1, .07, .02], [.12, .09, .06, .02], stoff, hoch=(0, 1, 0), m=2))
        k.append(h([Vector((.37, 1.24, -2.0 - lg * 1.6)) + Vector(q) * .11 for q in ((0, 1, 0), (0, -1.4, 0), (.7, 0, 0), (-.7, 0, 0), (0, 0, .7), (0, 0, -.7))], gold, glanz=.8))
    if weg == 'scharf' and rang >= 4:  # Federkamm aus Papierklingen am Hinterkopf
        for i in range(3 + 2 * (rang - 4)):
            x = i - (2 + 2 * (rang - 4)) / 2
            k.append(schwung([(x * .2, 1.6 - abs(x) * .16, -.6), (x * .42, 2.25 - abs(x) * .12, -1.0), (x * .62, 2.7 + t * .2 - abs(x) * .22, -1.7)], [.05, .15, .004], [.03, .05, .004], '#a4d8cc' if i % 2 == 0 else stoff, hoch=(0, .6, 1), m=2))
    # Alles an der Kapuze weht gemeinsam: vorn am Gesicht fest, Spitze und Schleppe frei
    vorn_ = [Vector((x * sg, y, z)) for sp in halb for x, y, z in sp[:2] for sg in (-1, 1)]
    wehen(k + ([o for o in glut if o.c == licht] if rang >= 3 else []), vorn_, .45)
    k = ohne + k
    if rang >= 2:  # Stirnsiegel auf dem Saum
        k.append(raute((0, 1.42, 1.08), (0, .35, 1), (0, 1, -.3), .13, .2, .09, gold, glanz=.8))
        glut.append(raute((0, 1.42, 1.11), (0, .35, 1), (0, 1, -.3), .075, .12, .1, licht))
    if weg == 'scharf':  # Zielring aus Gold vor dem Auge
        for i in range(4):
            zug = [ringe[2][(6 * i + j) % n] * 1.04 + Vector((0, 0, .06)) for j in range(1, 6)]
            k.append(schwung(zug, [.02, .04, .05, .04, .02], [.025, .04, .045, .04, .025], gold, m=1, glanz=.8))
            p = ringe[2][6 * i] * 1.02 + Vector((0, 0, .1))
            d = (Vector((0, ey, p.z + .06)) - p).normalized()
            q = d.cross(Vector((0, 0, 1)))
            if i < 3:  # unten bleibt die Nase frei
                glut.append(h([p + d * .2, p - d * .16, p + q * .055, p - q * .055, p + Vector((0, 0, .06)), p - Vector((0, 0, .05))], licht))
    if weg == 'wild':  # Geweih und Blätter
        for s in (-1, 1):
            l = .8 + .3 * (rang - 3)
            a, b, c, d = Vector((s * .62, 1.12, .3)), Vector((s * (.8 + .22 * l), 1.2 + .5 * l, .12)), Vector((s * (.85 + .75 * l), 1.25 + 1.0 * l, .1)), Vector((s * (.75 + .85 * l), 1.3 + 1.55 * l, .3))
            hz, hz2 = '#8a5a34', '#d8b070'
            k.append(schwung([a, b, c, d], [.13, .1, .075, .004], [.12, .1, .07, .004], hz, hoch=(0, 0, 1)))
            k.append(schwung([b, b + Vector((s * .02, .22 * l, .2)), b + Vector((-s * .12 * l, .5 * l, .28))], [.075, .06, .004], [.07, .05, .004], hz2, m=2))
            k.append(schwung([c, c + Vector((s * .3 * l, .08 * l, .02)), c + Vector((s * .5 * l, .32 * l, .1))], [.065, .05, .004], [.06, .05, .004], hz2, m=2))
            if rang >= 4:
                k.append(schwung([b.lerp(c, .5), b.lerp(c, .5) + Vector((s * .25 * l, -.1 * l, .1)), b.lerp(c, .5) + Vector((s * .5 * l, .02, .2))], [.06, .05, .004], [.05, .05, .004], hz, m=2))
            for i in range(rang - 1):
                p = (a, b, c, b.lerp(c, .6))[i % 4]
                k.append(faltblatt(p, Vector((s * (.6 + .3 * i), .3 - .4 * i, .5)), (0, 0, 1), .42, .15, ('#8ac83a', '#5c9a2c', '#c8e85a')[i % 3]))
    setze(f.r, k, ort, dreh, g)
    setze(f.g, glut, ort, dreh, g)


def male_platte(teile, c, hell, dunkel):
    """Färbt die Vorderseite eines Blattes fleckig zwischen Grundton und hellem Ton, wie lasiertes Papier."""
    ziel = teile[0]
    ys = [p.y for p in ziel.v]
    lo, hi = min(ys), max(ys)
    return male(ziel, lambda p: (dunkel, hell, .2 + .55 * (p.y - lo) / (hi - lo) + (zufall.random() - .5) * .3)) + teile[1:]


def faltblatt(ort, richt, hoch, l, b, c):
    """Laubblatt mit Mittelfalz."""
    o, d = Vector(ort), Vector(richt).normalized()
    n = Vector(hoch)
    n = (n - d * n.dot(d)).normalized()
    q = d.cross(n)
    return schwung([o, o + d * l * .3 + n * l * .05, o + d * l * .62 + n * l * .04, o + d * l - n * l * .08], [b * .15, b, b * .8, b * .02], [b * .1, b * .3, b * .24, b * .02], c, hoch=n, m=1)


def kranich(ort, vor, g, c, c2):
    """Der klassische Papierkranich."""
    v = Vector(vor).normalized()
    u = Vector((0, 1, 0))
    q = v.cross(u).normalized()
    o = Vector(ort)

    def p(x, y, z):
        return o + (v * x + u * y + q * z) * g
    aus = [h([p(.3, 0, 0), p(-.3, 0, 0), p(0, .22, 0), p(0, -.2, 0), p(0, 0, .07), p(0, 0, -.07)], c),
           schwung([p(.2, .02, 0), p(.62, .42, 0), p(.78, .62, 0), p(1.02, .5, 0)], [x * g for x in (.12, .07, .08, .01)], [x * g for x in (.12, .07, .08, .01)], c, m=1),
           schwung([p(-.2, .02, 0), p(-.6, .3, 0), p(-.95, .62, 0)], [x * g for x in (.12, .09, .01)], [x * g for x in (.12, .09, .01)], c, m=1)]
    for s in (-1, 1):  # Schwingen: breites Dreieck, einmal geknickt
        aus.append(schwung([p(0, .08, s * .08), p(.02, .38, s * .5), p(-.12, .5, s * .85), p(-.4, .42, s * 1.3)], [.17 * g, .23 * g, .15 * g, .004], [.03 * g, .05 * g, .035 * g, .003], c2, hoch=(0, 1, 0), m=1))
    return aus


def lyra_bogen(liste, glut, mitte, laenge, kipp, holz, gold, licht, rang, versatz):
    """Reflexbogen aus gefalteten Klingen, leicht gekippt, dazu der leuchtende Pfeil."""
    o = Vector(mitte)
    vor = Vector((math.sin(.62), 0, math.cos(.62)))  # zur Seite gedreht: so steht der Schwung auch von vorn im Bild
    u = Vector((math.sin(kipp), math.cos(kipp), 0))
    u = (u - vor * u.dot(vor)).normalized()
    l = laenge / 2

    def p(a, z):
        return o + u * a * l + vor * z * l
    for s in (-1, 1):
        liste += [schwung([p(s * .1, .02), p(s * .34, .14), p(s * .66, .0), p(s * .86, -.26), p(s * .97, -.3), p(s * 1.06, -.12)], [.06 * l, .115 * l, .1 * l, .07 * l, .055 * l, .003], [.05 * l, .09 * l, .075 * l, .055 * l, .045 * l, .003], holz, hoch=vor, m=2, glanz=.2),
                  h([p(s * 1.02, -.17), p(s * 1.2, .06), p(s * .9, -.2), p(s * .96, -.32)] + [p(s * 1.0, -.2) + u.cross(vor) * x * l * .045 for x in (-1, 1)], gold, glanz=.7),
                  reif(p(s * .17, .05), (p(s * .34, .14) - p(s * .1, .02)), .055 * l, .05 * l, gold, n=6),
                  stab([p(s * .97, -.31), p(0, -.46)], .004, '#f0e6cc', n=3)]
        # helle Papierlage auf dem Bogenrücken
        liste.append(schwung([p(s * .2, .115), p(s * .36, .205), p(s * .64, .075), p(s * .84, -.2)], [.02 * l, .055 * l, .05 * l, .01 * l], [.02 * l, .03 * l, .03 * l, .01 * l], misch(holz, '#ffd890', .45), hoch=vor, m=2))
        if rang >= 2:  # Zierklinge außen, wie auf dem Blatt
            liste.append(schwung([p(s * .4, .12), p(s * .56, .24), p(s * .76, .28)], [.08 * l, .065 * l, .003], [.05 * l, .04 * l, .003], gold, hoch=vor, m=1, glanz=.7))
        if rang >= 3:
            liste.append(schwung([p(s * .66, .02), p(s * .8, .16), p(s * 1.0, .16)], [.07 * l, .06 * l, .003], [.04 * l, .03 * l, .003], gold, hoch=vor, m=1, glanz=.7))
            glut.append(raute(p(s * .5, .14) + versatz, vor, u, .05 * l, .13 * l, .1 * l, licht))
        if rang >= 5:
            liste.append(schwung([p(s * .3, .15), p(s * .4, .36), p(s * .62, .5)], [.08 * l, .065 * l, .003], [.045 * l, .035 * l, .003], gold, hoch=vor, m=1, glanz=.7))
    liste.append(wulst([p(-.14, .015), p(0, .0), p(.14, .015)], [.045 * l, .05 * l, .045 * l], '#4a2a20', n=6, m=1))
    q = u.cross(vor)
    a, b = o + vor * -.46 * l + versatz, o + vor * (.62 * l + .06) + versatz
    glut.append(stab([a, b], .008, licht, n=4))
    e = .05 + .012 * rang
    glut.append(h([b + vor * e * 2.4, b + u * e * .75 - vor * e * .5, b - u * e * .75 - vor * e * .5, b + q * e * .4, b - q * e * .4, b + vor * e * .1], licht))
    for s in (-1, 1):
        glut.append(h([a + vor * .02, a + vor * .13, a + u * s * .045 - vor * .02, a + u * s * .04 + vor * .06, a + q * .006 + vor * .05, a - q * .006 + vor * .05], misch(licht, '#ffffff', .3)))


def waldlaeuferin(rang, weg):
    """Lyra: das Auge."""
    f = Figur(gross=0.98, schwung=0.75, wucht=True)  # zum Schuss wirft sie sich vor, der Pfeil bleibt auf der Bahn statt in den Himmel zu zeigen
    stoff, licht = WEGFARBE[weg] if weg else ('#6f7c2a', '#f0e024')
    dunkel = misch(stoff, '#14100c', .42)
    gold = '#b07a34' if rang == 1 else RAND_GOLD
    t = (rang - 1) / 4
    r = (.2, .25, .3, .335, .365)[rang - 1]
    leder, leder2 = '#70463a', '#3e2422'
    hy, sy = .76, 1.1
    stelze(f, .06, hy, .075, '#603c3a', gold, .027, '#5a3830', rang > 1)
    if rang >= 2:  # Riemen am Oberschenkel, gewickelte Lagen an der Wade
        f.b.append(reif((.012, -.2, .026), (.1, 1, 0), .032, .035, leder2, n=7, glanz=.1))
        f.b.append(raute((.02, -.2, .062), (0, 0, 1), (0, 1, 0), .012, .018, .01, gold, glanz=.8))
        f.b += [reif((.045 + k * .008, -.45 - k * .055, .012 - k * .006), (.12, 1, (-1) ** k * .2), .025 - k * .002, .04, stoff if k % 2 == 0 else dunkel, n=7, glanz=0, dick=.03) for k in range(3)]
    # Leib: S-Schwung von der Hüfte zur Schulter
    f.r.append(wulst([(0, hy - .06, 0), (0, hy + .02, .0), (0, hy + .11, -.004), (0, hy + .22, .012), (0, sy - .02, .004), (0, sy + .035, -.004)], [.045, .078, .046, .066, .08, .04], leder, n=8, m=1).um(s=(1.12, 1, .85)))
    f.r.append(wulst([(0, sy, 0), (0, sy + .06, .008), (0, sy + .16, .02)], [.034, .026, .03], LROT, n=6, m=1))
    # Mieder: überlappende Faltblätter
    for s in (-1, 1):
        f.r += [schwung([(s * .085, sy + .035, .0), (s * .055, sy - .06, .068), (s * .012, hy + .16, .066), (0, hy + .07, .05)], [.035, .045, .03, .006], [.012, .022, .018, .006], stoff, hoch=(0, 0, 1), m=2),
                schwung([(s * .05, sy + .04, .035), (s * .024, sy - .05, .09), (0, hy + .15, .084)], [.01, .009, .005], [.01, .01, .006], gold, hoch=(0, 0, 1), m=2, glanz=.7)]
    # Kragen aus Blütenblättern
    for i in range(7):
        w = (i + .5) / 7 * TAU
        d = Vector((math.cos(w), 0, math.sin(w)))
        f.r.append(faltblatt((d.x * .03, sy + .045, d.z * .03), (d.x, .28 + .1 * (i % 2), d.z), (0, 1, 0), .1 + .012 * rang, .04, stoff if i % 2 else misch(stoff, '#e8d870', .3)))
    # Gürtel, Schnalle, Taschen
    f.r += [reif((0, hy + .035, 0), (0, 1, 0), .078, .04, leder2, n=9, glanz=.1),
            raute((0, hy + .035, .078), (0, 0, 1), (0, 1, 0), .028, .036, .02, gold, glanz=.8),
            klotz(leder, (.085, hy - .055, .03, .022, .02), (.08, hy + .02, .028, .026, .022)), h([(.062, hy + .025, .055), (.112, hy + .02, .05), (.088, hy - .02, .062), (.062, hy + .025, .02), (.112, hy + .02, .02)], leder2)]
    # Rockschöße und wehende Schärpe
    saum = gold
    kurz = .6 if rang == 1 else 1
    f.r += wehen(bahn([(0, hy + .03, .07), (.0, hy - .08 * kurz, .1), (.012, hy - .22 * kurz, .1), (.03, hy - (.36 + t * .06) * kurz, .13)], [.022, .034, .034, .03], stoff, dunkel, saum if rang > 1 else None, falz=1, tiefe=.02, nu=2, nv=5, hinten=False, zipfel=-.3, br=(.16, .06)), (0, hy + .03, .07), .45)
    hell_ = misch(stoff, '#ffffff', .12)
    if rang == 1:  # Rekrutin: nur ein kurzes Halstuch im Nacken
        for s in (-1, 1):
            f.r += wehen(bahn([(s * .015, sy + .03, -.035), (s * .05, sy - .08, -.09), (s * .08, sy - .2 - .04 * s, -.13)], [.025, .045, .035], stoff if s > 0 else dunkel, dunkel, None, falz=1, tiefe=.02, nu=2, nv=4, zipfel=.3), (s * .015, sy + .03, -.035), .5)
    else:
        f.r += wehen(bahn([(-.03, hy + .04, -.06), (-.12, hy - .08, -.14), (-.3, hy - .2, -.2), (-.46 - t * .1, hy - .36, -.3), (-.54 - t * .2, hy - .6, -.34)], [.045, .1 + t * .03, .13 + t * .04, .14 + t * .05, .12 + t * .04], stoff, dunkel, saum, falz=3, tiefe=.05, nu=6, nv=8, zipfel=.4, dreh=.5, quer=(1, .5, 0)), (-.03, hy + .04, -.06), 1.0)
        f.r += wehen(bahn([(.04, hy + .04, -.06), (.1, hy - .1, -.15), (.2, hy - .28, -.22), (.26 + t * .1, hy - .5, -.3)], [.03, .07, .085 + t * .03, .07 + t * .03], dunkel, stoff, None, falz=2, tiefe=.04, nu=4, nv=6, zipfel=.4, dreh=-.3), (.04, hy + .04, -.06), .8)
    if rang >= 3:  # Umhangflügel von den Schultern
        z = rang - 3
        for s in (-1, 1):
            f.r += wehen(bahn([(s * .06, sy + .02, -.05), (s * .16, sy - .14, -.2), (s * .28, .74, -.3), (s * (.4 + .12 * z), .5 - .03 * z, -.42), (s * (.48 + .15 * z), .38 - .06 * z, -.6)], [.05, .1, .11 + .01 * z, .1 + .015 * z, .08], hell_, dunkel, saum, falz=2, tiefe=.05, nu=4, nv=7, zipfel=.45, dreh=s * .4), (s * .06, sy + .02, -.05), 1.0)
    if rang >= 5:  # Schleppe mit dem wachenden Auge
        z = bahn([(0, sy, -.06), (0, .95, -.28), (0, .6, -.56), (0, .32, -.8), (0, .14, -1.08)], [.05, .13, .2, .25, .24], stoff, dunkel, gold, falz=4, tiefe=.05, nu=8, nv=8, zipfel=.35)
        tb = haut(z)
        siegel(z, tb, (0, .52, 0), (0, .55, -1), (0, 1, 0), .15, AUGE_Z + [[(0, .5), (.22, 0), (0, -.5), (-.22, 0), (0, .5)]], .012, gold, hoehe=.014, glanz=.7)
        f.r += wehen(z, (0, sy, -.06), .9)
    ort = Vector((0, sy + .09 + 1.12 * r, .02))
    lyra_kopf(f, rang, weg, ort, r, stoff, licht, dunkel, gold)
    # Zopf vor der Schulter bis zur Hüfte
    a = ort + Vector((-.74 * r, -.92 * r, .12 * r))
    zug = [a, Vector((a.x - .03, sy - .02, .1)), Vector((a.x + .0, sy - .16, .12)), Vector((a.x - .05, sy - .3 - t * .06, .09))][:3 if rang == 1 else 4]
    z = zopf(zug, [.036 + t * .012, .042 + t * .014, .034 + t * .01, .024 + t * .006], '#e8601a', '#b83a12')
    e = zug[-1]
    z += [reif(e, (0, 1, 0), .022 + t * .006, .03, gold, n=6), schwung([e, e + Vector((-.012, -.06, 0)), e + Vector((.02, -.13 - t * .03, .01))], [.018, .034, .002], [.018, .026, .002], '#ff8a30', m=2)]
    f.r += wehen(z, a, .35)

    # Linker Arm: gelöst abgespreizt, Finger gefächert
    def armteile(liste, s, S, E, H, dr):
        liste += [wulst([S, S.lerp(E, .5) + dr, E, E.lerp(H, .4) - dr * .6, H], [.03, .027, .02, .024, .014], leder, n=6, m=1),
                  reif(E.lerp(H, .16), H - E, .025, .02, gold, n=6), wulst([E.lerp(H, .3), E.lerp(H, .5), E.lerp(H, .86)], [.03, .031, .021], stoff, n=6, m=1), reif(E.lerp(H, .88), H - E, .02, .018, gold, n=6)]
        for i in range(1 + (rang >= 2) + (rang >= 4)):  # Blattschuppen auf der Schulter
            liste.append(faltblatt(S + Vector((-s * .02, .035 - i * .02, 0)), (s, .25 - i * .42, .05), (0, 1, .1), .12 + .016 * rang, .05 + .006 * rang, (stoff, misch(stoff, '#e8d870', .35), dunkel)[i]))
    S = Vector((-.09, sy - .01, 0))
    armteile(f.r, -1, S, Vector((-.215, .87, -.06)), Vector((-.31, .7, .06)), Vector((-.01, 0, .005)))
    hand_f(f.r, (-.313, .69, .067), (-.3, -1, .32), (.75, -.1, .5), LHAUT, .075, kruemm=.2, daumen=-1, spreiz=1.5)
    f.meta['arm'] = [.09, sy - .01, 0.0]
    kipp = .16
    griffort = Vector(((.2, .22, .26, .31, .37)[rang - 1], -.32, .26 + .03 * t))
    u = Vector((math.sin(kipp), math.cos(kipp), 0))
    lyra_bogen(f.a, f.ga, griffort, (.72, .94, 1.04, 1.14, 1.26)[rang - 1], kipp, '#a05a22' if rang < 3 else '#c47a22', gold if rang < 3 else GOLD, licht, rang, Vector(f.meta['arm']))
    gelenk = griff_f(f.a, griffort, u, (-.35, .1, -1), .024 + t * .006, LHAUT, .075, dreh=-1)
    armteile(f.a, 1, Vector((0, 0, 0)), Vector((.14 + .04 * t, -.2, -.05)), gelenk, Vector((.01, 0, .005)))
    if rang >= 2:  # Köcher quer über der Hüfte, unter der Kapuze frei; Pfeile als Fächer
        k0, k1 = Vector((-.17, hy - .02, -.12)), Vector((.08, hy + .09, -.14))
        d = (k1 - k0).normalized()
        f.r += [wulst([k0, k0.lerp(k1, .5), k1], [.03, .045, .055], leder, n=6, m=1), reif(k1, d, .055, .035, gold, n=6), reif(k0.lerp(k1, .3), d, .042, .02, gold, n=6), h([k0 - d * .05, k0 + Vector((.03, 0, 0)), k0 - Vector((.03, 0, 0)), k0 + Vector((0, 0, .03)), k0 - Vector((0, 0, .03))], gold, glanz=.6)]
        q = d.cross(Vector((0, 0, 1))).normalized()
        zahl = 2 + rang
        for i in range(zahl):
            x = i - (zahl - 1) / 2
            dd = (d + q * x * .13).normalized()
            p = k1 + q * x * .02
            f.r.append(stab([p, p + dd * .14], .006, '#c89858', n=3))
            z = p + dd * .14
            for s in (-1, 1):
                f.g.append(h([z - dd * .06, z + dd * .05, z + q * s * .024 + dd * .045, z + q * s * .024 - dd * .02, z + Vector((0, 0, .008)), z - Vector((0, 0, .008))], licht))
    if rang >= 3:
        f.r.append(raute((0, sy - .015, .088), (0, 0, 1), (0, 1, 0), .034, .05, .018, gold, glanz=.8))
        f.g.append(raute((0, sy - .015, .096), (0, 0, 1), (0, 1, 0), .018, .03, .02, licht))
    if rang >= 5:
        for i in range(4):
            w = i / 4 * TAU + .4
            p = Vector((math.cos(w) * .8, .1 * (i % 2), math.sin(w) * .8))
            q = Vector((-p.z, 0, p.x))
            if weg == 'scharf':
                f.krone += kranich(p, -q, .2, misch(licht, '#0a5a66', .45), misch(licht, '#ffffff', .45))
            else:
                f.krone += [faltblatt(p, -q + Vector((0, .5, 0)), p, .2, .07, licht), faltblatt(p, q * .3 + Vector((0, .8, 0)), p, .14, .05, '#e8f88a')]
    return f


def anwenden(figuren, tuerme):
    figuren.HELDEN['krieger'] = (krieger, figuren.HELDEN['krieger'][1])
    figuren.HELDEN['waldlaeuferin'] = (waldlaeuferin, figuren.HELDEN['waldlaeuferin'][1])
