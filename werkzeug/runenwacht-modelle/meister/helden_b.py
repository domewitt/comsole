"""Seraphine (Flammenkragen) und Vael (Stabkugel): aus Faltbögen, Blütenblättern und Plissee gebaut, je Rang gewachsen."""
from figuren import *

V = Vector


# ---------- Werkzeug ----------
def kurve(p, n):
    """Weiche Linie durch Punkte oder Zahlen, n Abschnitte."""
    zahl = not hasattr(p[0], '__len__')
    q = [V((x, 0, 0)) if zahl else V(x) for x in p]
    if len(q) == 2:
        aus = [q[0].lerp(q[1], i / n) for i in range(n + 1)]
    else:
        q = [q[0] * 2 - q[1]] + q + [q[-1] * 2 - q[-2]]
        aus = []
        for i in range(n + 1):
            x = i / n * (len(q) - 3)
            k = min(int(x), len(q) - 4)
            t = x - k
            a, b, c, d = q[k:k + 4]
            aus.append((b * 2 + (c - a) * t + (a * 2 - b * 5 + c * 4 - d) * t * t + (b * 3 - a - c * 3 + d) * t ** 3) / 2)
    return [x.x for x in aus] if zahl else aus


def ruhig(form, streu=0.04):
    """Ohne gebrochene Kanten, nur ein Hauch Unterschied je Fläche."""
    form.toene = [1 + (zufall.random() - 0.5) * 2 * streu for _ in form.f]
    return form


def falt(raster, c, rueck=None, saum=None, wo=None, dicke=0.008, ton=0.13, um=False, zu=False):
    """Ein Bogen Papier über ein Punktraster [Reihe][Spalte]: Vorder- und Rückseite in zwei Farben, helle Schnittkante.
    Jede zweite Spalte ist die Schattenseite der Falte. wo(j, i) sagt, welche Felder der umgeschlagene Saum sind."""
    m, n = len(raster), len(raster[0])
    P = [[V(p) for p in z] for z in raster]
    nr = [[V((0, 0, 0)) for _ in range(n)] for _ in range(m)]
    for j in range(m - 1):
        for i in range(n - 1):
            k = (P[j + 1][i + 1] - P[j][i]).cross(P[j][i + 1] - P[j + 1][i])
            for a, b in ((j, i), (j + 1, i), (j, i + 1), (j + 1, i + 1)):
                nr[a][b] += k
    s = -1 if um else 1
    d = [[(x.normalized() if x.length > 1e-9 else V((0, 0, 1))) * dicke / 2 * s for x in z] for z in nr]
    if zu:
        for z in d:
            z[0] = z[-1] = (z[0] + z[-1]) / 2
    v = [P[j][i] + d[j][i] for j in range(m) for i in range(n)] + [P[j][i] - d[j][i] for j in range(m) for i in range(n)]
    N = m * n
    topf = {}

    def leg(farb, q, t):
        f, h = topf.setdefault(farb, ([], []))
        f.append(q)
        h.append(t)

    for j in range(m - 1):
        for i in range(n - 1):
            a, b, e, g = j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i
            t = (1 + ton if i % 2 else 1 - ton) * (1 + 0.035 * (-1) ** j)
            vorn = saum if saum and wo and wo(j, i) else c
            for z in ([a, b, e], [a, e, g]) if (i + j) % 2 else ([a, b, g], [b, e, g]):
                z = [z[0], z[2], z[1]] if not um else z
                leg(vorn, z, t)
                leg(rueck or c, [x + N for x in reversed(z)], 2 - t)
    rand = [(i, i + 1) for i in range(n - 1)] + [((m - 1) * n + i + 1, (m - 1) * n + i) for i in range(n - 1)]
    if not zu:
        rand += [((j + 1) * n, j * n) for j in range(m - 1)] + [(j * n + n - 1, (j + 1) * n + n - 1) for j in range(m - 1)]
    for a, b in rand:
        if (v[a] - v[b]).length > 1e-5:
            leg(saum or c, [a, b, b + N, a + N] if not um else [b, a, a + N, b + N], 1.3)
    aus = []
    for farb, (f, h) in topf.items():
        o = Form(v, f, farb, weich=1)
        o.toene = h
        aus.append(o)
    return aus


def bahn(punkte, breiten, c, rueck=None, saum=None, quer=(1, 0, 0), falten=2, tief=0.03, reihen=7, zipfel=0.1, ueber=0.14, ader=None, **kw):
    """Stoffbahn entlang einer Linie, längs plissiert, mit umgeschlagenem Saum und gezacktem Ende. quer: Vektor oder Liste.
    ader: Farbe der Mittelnaht mit Rauten, auf beiden Seiten zu sehen."""
    p, w = kurve(punkte, reihen), kurve(breiten, reihen)
    q = kurve(quer, reihen) if hasattr(quer[0], '__len__') else [V(quer)] * (reihen + 1)
    us = [-1 + 2 * i / (2 * falten) for i in range(2 * falten + 1)]
    if saum:
        us = [-1, -1 + ueber] + us[1:-1] + [1 - ueber, 1]
    z = []
    for j in range(reihen + 1):
        t = (p[min(j + 1, reihen)] - p[max(j - 1, 0)]).normalized()
        a = (q[j] - t * q[j].dot(t)).normalized()
        hoch = t.cross(a)
        b = max(0.002, w[j])
        reihe = []
        for i, u in enumerate(us):
            k = min(max(i - 1, 0), len(us) - 3) if saum else i
            x = p[j] + a * u * b + hoch * tief * (1 if k % 2 else -1) * min(1, b / 0.06) * (0.6 + 0.8 * j / reihen)
            if j == reihen:
                x += t * zipfel * (1 if k % 2 else -0.25) * (1 - 0.35 * abs(u))
            reihe.append(x)
        z.append(reihe)
    e = len(us) - 2
    aus = falt(z, c, rueck, saum, (lambda j, i: i in (0, e)) if saum else None, **kw)
    if ader:
        k = [x[len(us) // 2] for x in z][1:]
        o = []
        for i, x in enumerate(k[:-1]):  # Rauten, nach hinten größer werdend und wieder kleiner
            b = w[i + 1]
            t = (k[i + 1] - x).normalized()
            h = t.cross((q[i + 1] - t * q[i + 1].dot(t)).normalized()) * 0.013
            for s in (-1, 1):
                o.append(wulst([x.lerp(k[i + 1], f) + h * s * g for f, g in ((0.1, 0.6), (0.5, 1), (0.95, 0.6))], [0.002, max(0.003, b * 0.2), 0.002], [0.007, 0.012, 0.007], ader, quer=tuple(q[i + 1]), ton=0.12))
        aus += o
    return aus


def bluete(a, m, b, breit, c, rueck=None, saum=None, quer=(1, 0, 0), kiel=0.25, reihen=5, bauch=0.42, um=False, ueber=0.2, **kw):
    """Blütenblatt, Flammenzunge, Feder: vom Grund a über m zur Spitze b, mit Mittelfalz und abgesetztem Saum."""
    p = kurve([a, *m, b] if isinstance(m, list) else [a, m, b], reihen)
    if hasattr(quer[0], '__len__'):
        quer = kurve(quer, reihen)
    else:
        quer = [V(quer)] * (reihen + 1)
    z = []
    for j in range(reihen + 1):
        u = j / reihen
        w = breit * (0.42 + 0.58 * math.sin(min(1, u / bauch) * math.pi / 2)) if u < bauch else breit * (1 - ((u - bauch) / (1 - bauch)) ** 1.35)
        w = max(w, 0.0015)
        t = (p[min(j + 1, reihen)] - p[max(j - 1, 0)]).normalized()
        q = (quer[j] - t * quer[j].dot(t)).normalized()
        h = q.cross(t) * (1 if um else -1)
        us = (-1, -1 + ueber * 1.4, 0, 1 - ueber * 1.4, 1) if saum else (-1, 0, 1)
        z.append([p[j] + q * x * w + h * kiel * w * (1 - abs(x)) for x in us])
    return falt(z, c, rueck, saum, lambda j, i: i in (0, 3), um=um, **kw) if saum else falt(z, c, rueck, um=um, **kw)


def wulst(punkte, breit, tief, c, n=4, quer=(1, 0, 0), reihen=None, spitz=(1, 1), ton=0.0, dreh=0.0, weich=1, **kw):
    """Körper entlang einer Linie mit flachem Querschnitt: Glieder, Locken, Flammen, Klauen."""
    if reihen:
        punkte, breit, tief = kurve(punkte, reihen), kurve(breit, reihen), kurve(tief, reihen)
    p = [V(x) for x in punkte]
    m = len(p)
    v, f, h = [], [], []
    for j in range(m):
        t = (p[min(j + 1, m - 1)] - p[max(j - 1, 0)]).normalized()
        q = V(quer)
        q = (q - t * q.dot(t)).normalized()
        r = t.cross(q)
        for i in range(n):
            w = i / n * TAU + dreh
            v.append(p[j] + q * math.cos(w) * max(0.0008, breit[j]) + r * math.sin(w) * max(0.0008, tief[j]))
    for j in range(m - 1):
        for i in range(n):
            a, b = j * n + i, j * n + (i + 1) % n
            g = 1 + ton * (1 if i % 2 else -1) * (1 if n < 5 else 0.7) + 0.02 * (-1) ** j
            f += [[a, b, b + n], [a, b + n, a + n]] if (i + j) % 2 else [[a, b, a + n], [b, b + n, a + n]]
            h += [g, g]
    f += [[i for i in reversed(range(n))], [(m - 1) * n + i for i in range(n)]]
    h += [1, 1]
    o = Form(v, f, c, weich=weich, **kw)
    o.toene = h
    return o


def reif(ort, r, hoch, c=GOLD, n=8, achse=(0, 1, 0), aus=1.15):
    """Schmaler Metallreif mit Kante."""
    a = V(achse).normalized()
    o = V(ort)
    return wulst([o - a * hoch, o, o + a * hoch], [r, r * aus, r], [r, r * aus, r], c, n=n, quer=(1, 0, 0.01), glanz=0.7, ton=0.05)


def stein(ort, r, c, fass=GOLD, vor=(0, 0, 1), rund=6):
    """Geschliffener Stein in Fassung, blickt nach vor. Gibt (Fassung, Stein)."""
    a = V(vor).normalized()
    q = a.cross(V((0, 1, 0.01))).normalized()
    h = q.cross(a)
    o = V(ort)

    def kranz(rr, t):
        return [o + (q * math.cos(i / rund * TAU) + h * math.sin(i / rund * TAU) * 1.25) * rr + a * t for i in range(rund)]
    return (ruhig(huelle(kranz(r * 1.4, 0) + kranz(r * 1.1, r * 0.4) + [o - a * r * 0.5], fass, weich=1, glanz=0.8)),
            ruhig(huelle(kranz(r * 0.95, r * 0.3) + kranz(r * 0.5, r * 0.85), c, weich=1, glanz=0.9), 0.16))


def quaste(liste, ort, h, c, knopf=GOLD):
    x, y, z = ort
    liste += [ruhig(huelle([(x + a * h * 0.13, y + b * h * 0.13, z + d * h * 0.13) for a, b, d in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))], knopf, weich=1, glanz=0.7)),
              wulst([(x, y - h * 0.1, z), (x, y - h * 0.3, z), (x, y - h, z)], [h * 0.06, h * 0.13, h * 0.2], [h * 0.06, h * 0.13, h * 0.2], c, n=6, ton=0.2)]


def setz(liste, *lagen):
    for m in lagen:
        for o in liste:
            o.um(**m)
    return liste


def stern(ort, R, c, c2, vor=(0, 0, -1), zahl=8, auf=(0, 1, 0)):
    """Gefalteter Stern als aufgelegtes Wappen: jede Zacke hat eine Licht- und eine Schattenseite."""
    a = V(vor).normalized()
    h = (V(auf) - a * a.dot(V(auf))).normalized()
    q = h.cross(a)
    v, f, t = [V(ort) + a * R * 0.22], [], []
    for i in range(zahl * 2):
        w = i / zahl * math.pi
        rr = R * ((1.0 if i % 4 == 0 else 0.66) if i % 2 == 0 else 0.3)
        v.append(V(ort) + (h * math.cos(w) + q * math.sin(w)) * rr + a * (0 if i % 2 == 0 else R * 0.06))
    for i in range(zahl * 2):
        x, y = i + 1, (i + 1) % (zahl * 2) + 1
        f.append([0, x, y] if _nv([v[0], v[x], v[y]]).dot(a) > 0 else [0, y, x])
        t.append(1.14 if i % 2 else 0.84)
    aus = []
    for k, farb in ((0, c), (1, c2)):
        o = Form(v, [z for i, z in enumerate(f) if (i // 2) % 2 == k], farb, weich=1, glanz=0.5)
        o.toene = [z for i, z in enumerate(t) if (i // 2) % 2 == k]
        aus.append(o)
    return aus


def robe(hy, n, reihen, breit, tief, schleppe, offen, falte, c, rueck, saum, muster, boden=0.012, kante=0.05):
    """Bodenlanges Plisseegewand: vorn geschlitzt, hinten Schleppe. muster(j, i) sagt, wo die Borte sitzt."""
    z = []
    for v in reihen:
        reihe = []
        for i in range(n + 1):
            spalt = offen[0] + offen[1] * v
            w = math.pi / 2 + spalt + (TAU - 2 * spalt) * i / n
            d = 1 if i in (0, 1, n - 1, n) else 1 + (falte[0] + falte[1] * v) * (1 if i % 2 else -1)
            hinten = max(0, -math.sin(w))
            rx = breit[0] + breit[1] * v + breit[2] * v ** 1.9
            rz = tief[0] + tief[1] * v + tief[2] * v ** 1.9 + hinten ** 0.6 * schleppe * v ** 2
            y = hy + 0.03 - (hy + 0.03 - boden - 0.03) * v + (kante * (1 - hinten) * v ** 4 if not i % 2 else kante * 0.7 * (1 - hinten) * v ** 4)
            reihe.append((math.cos(w) * rx * d - schleppe * 0.25 * hinten * v ** 3, y, math.sin(w) * rz * d))
        z.append(reihe)
    return falt(z, c, rueck, saum, muster, ton=0.15, um=True)


# ---------- Gesicht ----------
MITTE = dict(A=(0.42, 0.30), B=(0.25, 0.42), C=(0.10, 0.395), D=(0.02, 0.45), E=(-0.095, 0.55), F=(-0.135, 0.44), G=(-0.185, 0.462),
             H=(-0.222, 0.44), I=(-0.268, 0.458), J=(-0.32, 0.405), K=(-0.42, 0.425), L=(-0.46, 0.33), M=(-0.34, 0.06))
HALB = dict(at=(0.2, 0.42, 0.18), b=(0.17, 0.26, 0.36), t=(0.29, 0.2, 0.16), bi=(0.05, 0.13, 0.415), bm=(0.15, 0.195, 0.395), bo=(0.268, 0.185, 0.25),
            ei=(0.05, 0.022, 0.352), et=(0.138, 0.11, 0.356), eo=(0.258, 0.09, 0.24), eu=(0.15, -0.012, 0.336), nw=(0.055, -0.115, 0.42),
            ci=(0.105, -0.045, 0.375), cb=(0.225, -0.05, 0.31), cs=(0.31, 0.02, 0.08), mc=(0.092, -0.222, 0.385), jm=(0.2, -0.22, 0.24),
            jb=(0.265, -0.15, 0.02), ck=(0.07, -0.42, 0.375), jl=(0.15, -0.355, 0.24))
HAUTF = ('A B b,A b at,at b t,B C bi,B bi b,b bi bm,b bm bo,b bo t,C ei bi,C D ei,bi ei et,bi et bm,bm et eo,bm eo bo,bo eo cs,bo cs t,'
         'D nw ci,D ci ei,ei ci eu,eu ci cb,eu cb eo,eo cb cs,D E nw,E F nw,F G nw,G mc nw,nw mc ci,ci mc cb,cb mc jm,cb jm cs,cs jm jb,'
         'I J mc,J ck mc,J K ck,mc ck jl,mc jl jm,jm jl jb,K L ck,ck L jl,L M jl,jl M jb')


def gesicht(r, g, H, haut, lippe, iris, lid, braue, lidschatten=None, mitte=None, halb=None, glueh=False, zorn=0.0, licht='#fff6e6', kuppe=0.5):
    """Kopf mit Augenhöhlen, Lidern, Nase, Wangen, Lippen, Kinn. Ursprung in der Kopfmitte, H = Kopfhöhe."""
    M = {k: V((0, *p)) for k, p in {**MITTE, **(mitte or {})}.items()}
    S = {k: V(p) for k, p in {**HALB, **(halb or {})}.items()}
    dunkel = {'bi ei et', 'bi et bm', 'bm et eo', 'bm eo bo'} if lidschatten else set()

    def netz(liste, c, weich=26):
        v, f = [], []
        for t in liste:
            for s in (1, -1):
                p = [(M[k] if k in M else V((S[k].x * s, S[k].y, S[k].z))) * H for k in t.split()]
                n = _nv(p)
                if n.dot((p[0] + p[1] + p[2]) / 3 - V((0, -0.02, 0.06)) * H) < 0:
                    p.reverse()
                f.append(list(range(len(v), len(v) + len(p))))
                v += p
        o = Form(v, f, c, weich=weich)
        o.toene = [1.0] * len(f)
        return o

    alle = HAUTF.split(',')
    r.append(netz([t for t in alle if t not in dunkel], haut))
    if dunkel:
        r.append(netz(sorted(dunkel), lidschatten))
    r.append(netz(['G H mc'], misch(lippe, '#000000', 0.25)))
    r.append(netz(['H I mc'], lippe))
    r.append(ruhig(huelle([V(p) * H for x in (1, -1) for p in ((x * 0.2, 0.42, 0.18), (x * 0.29, 0.2, 0.16), (x * 0.31, 0.02, 0.08), (x * 0.265, -0.15, 0.02), (0, 0.42, 0.28),
                           (x * 0.17, kuppe, -0.02), (x * 0.27, 0.3, -0.2), (x * 0.24, 0.02, -0.26), (x * 0.13, min(0.36, kuppe - 0.1), -0.36), (x * 0.1, 0.0, -0.36), (0, -0.33, 0.02), (x * 0.1, -0.2, -0.2))], haut, weich=26), 0.02))
    for s in (1, -1):
        p = {k: V((S[k].x * s, S[k].y, S[k].z)) * H for k in ('ei', 'et', 'eo', 'eu', 'bi', 'bm', 'bo')}
        vor = V((s * 0.32, 0, 1)).normalized() * H
        weiss = Form([p['ei'], p['eu'], p['eo'], p['et']], [[0, 1, 2, 3] if s > 0 else [3, 2, 1, 0]], iris if glueh else licht, weich=1)
        weiss.toene = [1.05]
        (g if glueh else r).append(weiss)
        m = (p['ei'] * 0.42 + p['eo'] * 0.42 + p['et'] * 0.16) + vor * 0.012
        q = V((1, 0, -0.32 * s)).normalized() * H
        o = V((0, 1, 0)) * H
        if not glueh:
            r.append(huelle([m + q * math.cos(i / 6 * TAU) * 0.045 + o * math.sin(i / 6 * TAU) * 0.054 + vor * k for i in range(6) for k in (0, 0.006)], iris, weich=1))
        r.append(huelle([m + q * x * 0.014 + o * y * 0.03 + vor * k for x, y in ((1, 0), (-1, 0), (0, 1), (0, -1)) for k in (0.004, 0.012)], '#1c0c14', weich=1))
        # Oberlid mit ausgezogenem Lidstrich, Braue
        r.append(wulst([p['ei'] + vor * 0.008, p['et'] + vor * 0.03 - o * 0.004, p['eo'] + vor * 0.022, p['eo'] + q * s * 0.07 + o * 0.045 - vor * 0.03],
                       [0.005 * H, 0.017 * H, 0.014 * H, 0.001], [0.01 * H, 0.02 * H, 0.016 * H, 0.001], lid, quer=(0, 1, 0)))
        r.append(wulst([p['bi'] + vor * 0.012 - o * (0.012 + zorn), p['bm'] + vor * 0.012 + o * 0.012, p['bo'] + vor * 0.012 + o * (0.02 + zorn)],
                       [0.014 * H, 0.018 * H, 0.002], [0.01 * H, 0.012 * H, 0.001], braue, quer=(0, 1, 0)))


def _nv(p):
    return (p[1] - p[0]).cross(p[2] - p[0])


# ---------- Flammen und Eis ----------
def flamme(liste, ort, h, farben, seite=1, voll=1.0, dreh=0.0):
    """Geschwungene Flamme aus ineinandergesteckten Papierzungen: außen dunkel und flach, innen hell und dick."""
    c1, c2, c3 = farben
    teile = []

    def z(pkt, b, c, tief=0.45, r=7):
        teile.append(wulst([(x * h, y * h, zz * h) for x, y, zz in pkt], [x * h for x in b], [x * h * tief for x in b], c, n=4, reihen=r, ton=0.17))
    haupt = [(0, -0.02, 0), (0.05, 0.16, 0.01), (-0.09, 0.4, 0.03), (0.0, 0.62, 0), (0.11, 0.78, -0.02), (0.06, 1.04, 0)]
    z(haupt, [0.07, 0.15, 0.12, 0.075, 0.05, 0.0], c1, 0.42, 10)
    z([(0.0, 0.0, 0), (0.035, 0.15, 0.01), (-0.07, 0.36, 0.03), (-0.01, 0.55, 0.01), (0.045, 0.7, 0)], [0.05, 0.1, 0.072, 0.036, 0.0], c2, 0.95, 8)
    z([(0.0, 0.02, 0), (0.02, 0.14, 0.01), (-0.045, 0.28, 0.025), (-0.03, 0.42, 0.01)], [0.03, 0.055, 0.036, 0.0], c3, 2.0, 5)
    z([(0.04, 0.0, 0), (0.2, 0.1, 0.02), (0.22, 0.27, 0), (0.33, 0.43, -0.02)], [0.05, 0.07, 0.045, 0.0], c1, 0.6)
    z([(0.05, 0.03, 0), (0.17, 0.11, 0.02), (0.2, 0.24, 0)], [0.03, 0.036, 0.0], c2, 1.5, 4)
    if voll > 0.5:
        z([(-0.04, 0.0, 0), (-0.18, 0.08, 0.02), (-0.24, 0.22, 0.03), (-0.2, 0.37, 0)], [0.045, 0.06, 0.036, 0.0], c1, 0.6)
        z([(0, 0.0, 0.03), (0.02, 0.07, 0.17), (-0.02, 0.22, 0.2), (0.05, 0.36, 0.17)], [0.05, 0.06, 0.04, 0.0], c2, 0.7, 6)
        z([(0, 0.0, -0.03), (-0.02, 0.07, -0.17), (0.04, 0.24, -0.19), (0, 0.42, -0.15)], [0.05, 0.06, 0.04, 0.0], c1, 0.7, 6)
    if voll > 0.9:  # abgelöste Funken
        for x, y, zz, k in ((0.3, 0.66, 0.02, 0.09), (-0.2, 0.62, 0.05, 0.07), (0.22, 0.98, -0.02, 0.055)):
            z([(x, y, zz), (x + k * 0.35, y + k * 0.8, zz), (x, y + k * 1.9, zz)], [0.0, k * 0.4, 0.0], c2, 0.6, 3)
    liste += wehen(setz(teile, dict(s=(seite, 1, 1)), dict(ort=ort, dreh=(0, dreh, 0))), ort, 0.55)


def scherbe(a, b, r, c, n=5, glanz=0.8):
    """Eissplitter: unten schmal, bei zwei Dritteln am dicksten, scharfe Spitze."""
    a, b = V(a), V(b)
    q = (0, 0, 1) if abs((b - a).normalized().z) < 0.8 else (1, 0, 0)
    return wulst([a, a.lerp(b, 0.55), a.lerp(b, 0.72), b], [r * 0.45, r, r * 0.8, 0], [r * 0.45, r * 0.8, r * 0.66, 0], c, n=n, quer=q, ton=0.14, glanz=glanz)


def eisbluete(liste, ort, h, farben, seite=1, voll=1.0):
    """Eis in der Hand: gefächerte Splitter, darüber ein gefalteter Schneestern."""
    c1, c2, c3 = farben
    teile = [scherbe((0, -0.03 * h, 0), (0.02 * h, 0.66 * h, 0), 0.085 * h, c2)]
    for i, (w, l, k) in enumerate(((0.0, 0.5, 0.62), (1.1, 0.4, 0.8), (2.2, 0.5, 0.6), (3.2, 0.42, 0.75), (4.3, 0.46, 0.7), (5.3, 0.36, 0.9))):
        teile.append(scherbe((0, 0, 0), (math.cos(w) * l * k * h, l * h, math.sin(w) * l * k * h), 0.055 * h, (c1, c2)[i % 2], 4))
    if voll > 0.5:
        R, m = 0.2 * h, V((0.02 * h, 0.88 * h, 0))
        for i in range(6):
            w = i / 6 * TAU + 0.26
            d, q = V((math.cos(w), math.sin(w), 0)), V((-math.sin(w), math.cos(w), 0))
            teile.append(wulst([m, m + d * R * 0.5, m + d * R * 1.05], [R * 0.05, R * 0.2, 0], [R * 0.12, R * 0.1, 0], c3 if i % 2 else c2, quer=tuple(q), ton=0.16))
            for s in (-1, 1):
                teile.append(wulst([m + d * R * 0.55, m + d * R * 0.86 + q * s * R * 0.3], [R * 0.07, 0], [R * 0.05, 0], c2, quer=(0, 0, 1), ton=0.1))
    liste += setz(teile, dict(s=(seite, 1, 1)), dict(ort=ort))


# ---------- Seraphine ----------
def magierin(rang, weg):
    """Seraphine: ein Kragen aus Flammenblättern, der mit jedem Rang weiter aufblüht."""
    f = Figur(gross=1.0, schwung=0.5, beinSpiegel=True, wucht=True, zauber=True)  # zum Zaubern richtet sie sich auf und lehnt sich zurück: Das Gesicht bleibt unter der Krempe frei, die Flammen bleiben neben Hut und Kragen
    kryo = weg == 'kryo'
    t = (rang - 1) / 4
    gr = (0, 0.4, 0.66, 0.88, 1.02, 1.18)[rang]  # so weit ist die Blüte offen
    novize = rang == 1
    if kryo:
        kleid, kleidd, innen, naht = '#33508c', '#1d2c56', '#8fc4e8', '#dfeaf2'
        rot, orange, gelb = '#2f5fae', '#4f9ada', '#bfe8fa'
        glut = ('#2c86e0', '#74ccff', '#e6fbff')
        haar, hut, hutd = ('#dfe8f2', '#b4c8e0', '#f4f8fc'), '#34549a', '#1c2a52'
        iris, lippe, strumpf = '#5ad0ff', '#7c5a94', '#48587e'
    else:
        kleid, kleidd, innen, naht = '#8c2a40', '#571a30', '#d2603a', GOLD
        rot, orange, gelb = '#b52e22', '#ea6a1a', '#fbb62a'
        glut = ('#f4611a', '#ffa21e', '#ffe98a')
        haar, hut, hutd = ('#d8c0ca', '#b498aa', '#efdfe4'), '#962a3e', '#4c1830'
        iris, lippe, strumpf = '#2fa89a', '#b03038', '#7a4446'
        if weg:
            hut, kleid, kleidd, strumpf = '#a62c34', '#6c2038', '#3e1428', '#54303c'  # dunkles Kleid, damit das Feuer davor steht
    HAUTS = '#ffcfae' if not kryo else '#f6d6cc'

    # Beine: Überkniestiefel mit gefalteter Flammenstulpe. Die Novizin geht in kurzen Schritten unter dem langen Rock
    hy = 0.84
    leder = misch(kleidd, kleid, 0.55)
    if novize:
        by = 0.3
        f.meta.update(beinX=0.072, beinY=by)
        f.b.append(wulst([(0, 0.02, 0), (0.004, -by * 0.5, 0.008), (0.006, -by + 0.07, -0.008)], [0.034, 0.026, 0.019], [0.034, 0.028, 0.022], leder, n=6, ton=0.07))
        fx = 0.006
    else:
        by = hy
        f.meta.update(beinX=0.068, beinY=hy)
        kn, kz = -0.4, 0.03
        f.b.append(wulst([(0, 0.03, 0), (0.008, -0.12, 0.012), (0.016, -0.3, 0.02), (0.018, kn, kz)], [0.034, 0.047, 0.034, 0.027], [0.04, 0.054, 0.036, 0.03], strumpf, n=8, weich=30))
        f.b.append(wulst([(0.017, kn + 0.075, kz - 0.004), (0.018, kn + 0.015, kz + 0.006), (0.02, kn - 0.04, kz + 0.002), (0.028, kn - 0.15, -0.008), (0.036, kn - 0.28, -0.006), (0.04, -hy + 0.085, -0.012)],
                         [0.037, 0.03, 0.026, 0.034, 0.022, 0.019], [0.039, 0.036, 0.029, 0.04, 0.024, 0.022], leder, n=8, weich=1, ton=0.07))
        fx = 0.04
        # Stulpe: Kranz aus Zungen, vorn die längste
        for i in range(5):
            w = i / 5 * TAU + math.pi / 2
            d = V((math.cos(w), 0, math.sin(w)))
            l = 0.13 if i == 0 else 0.085
            g0 = V((0.017, kn + 0.045, kz)) + d * 0.03
            f.b += bluete(g0, g0 + d * 0.02 + V((0, l * 0.5, 0)), g0 + d * 0.034 + V((0, l, -0.004)), 0.026, kleid if i % 2 else rot, innen, naht, quer=(-d.z, 0, d.x), reihen=3, um=True, ueber=0.22)
        # Schienbein: drei Schuppen übereinander, jede mit Goldrand
        for i, (y, b, zz) in enumerate(((-0.62, 0.023, 0.026), (-0.545, 0.027, 0.033), (-0.465, 0.029, 0.041))):
            f.b += bluete((0.02 + 0.016 * (2 - i) / 2, y + 0.075, zz - 0.006), (0.021 + 0.016 * (2 - i) / 2, y + 0.03, zz + 0.008), (0.022 + 0.017 * (2 - i) / 2, y - 0.05, zz + 0.003), b, (kleid, rot, kleid)[i], None, naht, reihen=3, ueber=0.2, kiel=0.4)
        a, b = stein((0.017, kn + 0.035, kz + 0.042), 0.011, glut[1], naht)
        f.b += [a, b]
        f.b += [reif((0.011, -0.2, 0.016), 0.043, 0.008, naht, n=8)]
        # Schnürung hinten
        for i in range(4):
            y = -0.5 - 0.055 * i
            for s in (-1, 1):
                x = 0.024 + 0.004 * i
                f.b.append(wulst([(x - s * 0.013, y, -0.046 + 0.004 * i), (x + s * 0.013, y - 0.03, -0.046 + 0.005 * i)], [0.0035] * 2, [0.003] * 2, naht, n=4, quer=(0, 1, 0)))
        f.b += bluete((fx, -by + 0.06, -0.034), (fx + 0.012, -by + 0.125, -0.056), (fx + 0.022, -by + 0.24, -0.09), 0.03, rot, innen, naht, reihen=3)  # Fersenflügel
    # Schuh: Sohle, Blatt, goldene Spitze, geschwungener Absatz
    def schuh(pkt, c, **kw):
        f.b.append(ruhig(huelle([(fx + x + max(0, z) * 0.3, y - by, z) for x, y, z in pkt], c, weich=1, **kw)))
    schuh([(-0.022, 0.08, -0.038), (0.022, 0.08, -0.038), (-0.018, 0.108, 0.01), (0.018, 0.108, 0.01), (-0.024, 0.026, 0.065), (0.024, 0.026, 0.065), (-0.022, 0.008, 0.07), (0.022, 0.008, 0.07), (0, 0.014, 0.12),
           (-0.02, 0.052, -0.048), (0.02, 0.052, -0.048), (0, 0.046, 0.075)], kleidd)
    schuh([(-0.025, 0.0, 0.055), (0.025, 0.0, 0.055), (-0.025, 0.012, 0.055), (0.025, 0.012, 0.055), (0, 0.0, 0.125), (0, 0.012, 0.125), (-0.02, 0.046, -0.04), (0.02, 0.046, -0.04), (-0.02, 0.056, -0.045), (0.02, 0.056, -0.045)], '#2a1018' if not kryo else '#141c3c')
    schuh([(-0.017, 0.006, 0.092), (0.017, 0.006, 0.092), (0, 0.034, 0.088), (0, 0.022, 0.185), (0, 0.008, 0.135)], naht, glanz=0.7)
    f.b.append(wulst([(fx, -by + 0.072, -0.034), (fx, -by + 0.035, -0.05), (fx, -by, -0.044)], [0.017, 0.009, 0.008], [0.017, 0.009, 0.007], naht, n=5, glanz=0.6))
    f.b.append(reif((fx, -by + 0.1, -0.012), 0.024, 0.006, naht, 8))

    # Leib: Hüfte nach rechts, Brust nach links geschoben, Kinn zur Flamme
    rueckgrat = [(0.012, hy - 0.06, 0.0), (0.014, hy + 0.0, 0.0), (0.008, hy + 0.1, 0.004), (-0.004, hy + 0.2, 0.026), (-0.004, hy + 0.27, 0.022)]
    f.r.append(wulst(rueckgrat, [0.078, 0.112, 0.056, 0.092, 0.112], [0.05, 0.072, 0.046, 0.076, 0.07], kleid, n=10, ton=0.05))
    sy = hy + 0.355
    if novize:  # hochgeschlossen, mit Stehkragen
        f.r.append(wulst([(-0.004, sy - 0.12, 0.022), (0, sy - 0.03, 0.012), (0, sy + 0.022, 0.004), (0, sy + 0.05, 0.004)], [0.112, 0.133, 0.112, 0.05], [0.075, 0.065, 0.046, 0.044], kleid, n=8, ton=0.05))
    f.r.append(wulst([(-0.004, sy - 0.1, 0.022), (0, sy - 0.03, 0.012), (0, sy + 0.02, 0.004), (0, sy + 0.045, 0.004), (0.004, sy + 0.1, 0.012), (0.01, sy + 0.17, 0.02)], [0.106, 0.13, 0.108, 0.044, 0.031, 0.034], [0.07, 0.06, 0.04, 0.038, 0.031, 0.034], HAUTS, n=8, weich=24))
    for s in (-1, 1):  # Schlüsselbeine
        f.r.append(wulst([(s * 0.012, sy - 0.0, 0.052), (s * 0.055, sy + 0.012, 0.046), (s * 0.112, sy + 0.012, 0.014)], [0.004, 0.008, 0.004], [0.004, 0.008, 0.004], HAUTS, quer=(0, 1, 0), weich=30))
    # Halsband mit Tropfen
    f.r.append(wulst([(0.002, sy + 0.062, 0.006), (0.003, sy + 0.076, 0.008), (0.003, sy + 0.09, 0.01)], [0.04, 0.039, 0.035], [0.038, 0.037, 0.034], kleidd, n=10, ton=0.06))
    f.r.append(wulst([(0.002, sy + 0.058, 0.006), (0.002, sy + 0.064, 0.006)], [0.044, 0.042], [0.042, 0.04], naht, n=10, glanz=0.7))
    a, b = stein((0.004, sy + 0.05, 0.05), 0.011 + 0.004 * t, glut[1], naht, (0, 0.2, 1))
    f.r.append(a)
    f.g.append(b)
    # Schmale Vorderbahn mit aufgelegter Flamme: schlägt vor den Knien aus, die Beine gehen daran vorbei
    if novize:
        vb = bahn([(0, hy + 0.03, 0.055), (0, 0.6, 0.085), (0, 0.38, 0.13), (0, 0.19, 0.18)], [0.03, 0.045, 0.055, 0.06], kleidd, innen, naht, falten=1, tief=0.01, reihen=5, zipfel=0.04, um=True, ueber=0.24)
        for i, (y, l) in enumerate(((0.27, 0.07), (0.37, 0.06), (0.46, 0.05), (0.54, 0.04))):  # Stickerei: aufsteigende Flämmchen
            zz = 0.186 - (y - 0.19) * 0.25
            for s in (-1, 1):
                vb.append(wulst([(0, y, zz), (s * 0.017, y + l * 0.35, zz - 0.004), (s * 0.006, y + l, zz - 0.01)], [0.003, 0.0075, 0], [0.003, 0.005, 0], gelb if i % 2 else orange, ton=0.1))
        wehen(vb, (0, hy, 0.05), 0.25)
    else:
        vb = bahn([(0.0, hy + 0.04, 0.082), (0.0, hy - 0.06, 0.125), (0.0, hy - 0.2 - 0.05 * t, 0.175)], [0.026, 0.033, 0.032], kleidd, innen, naht, falten=1, tief=0.008, reihen=4, zipfel=0.05, um=True, ueber=0.28)
        for dx, l, k in ((0, 0.075, 0), (-0.011, 0.045, -0.006), (0.011, 0.05, 0.006)):
            vb.append(wulst([(dx * 0.5, hy - 0.16, 0.169), (dx, hy - 0.16 + l * 0.4, 0.159), (dx + k, hy - 0.16 + l, 0.141)], [0.003, 0.0085, 0], [0.003, 0.006, 0], gelb, ton=0.1))
        wehen(vb, (0, hy + 0.04, 0.08), 0.3)
    f.r += vb

    # Schoß: plissierter Überrock, vorn offen, hinten als Tournüre über dem ausschwingenden Bein
    def schoss(tief, weit, c, r_, n, luecke, y0, k):
        reihe = []
        for j, v in enumerate((0, 0.36, 0.72, 0.8, 0.9, 1.0)):
            z = []
            for i in range(n + 1):
                u = i / n
                w = math.pi / 2 + luecke + (TAU - 2 * luecke) * u
                d = 1 + (0.04 + 0.1 * v) * (1 if i % 2 else -1)
                hinten = 0.5 - 0.5 * math.sin(w)
                rr = 0.108 - 0.004 * k + weit * v ** (0.8 + 0.25 * k)
                fall = tief * v * (0.62 + 0.38 * hinten)
                zz = math.sin(w) * rr * d * 0.8
                zz -= max(0, fall * 1.06 + 0.085 * min(1, v * 3) - rr * 0.8) * max(0, -math.sin(w)) ** 0.7
                z.append((0.006 + math.cos(w) * rr * d * 1.12, y0 - fall - (0.03 * v if i % 2 else 0), zz))
            reihe.append(z)
        f.r.extend(wehen(falt(reihe, c, r_, naht, lambda j, i: j == 4 or (j == 2 and i % 2 == 0), ton=0.15, um=True), [(0.1, y0, 0), (-0.1, y0, 0), (0, y0, -0.08), (0, y0, 0.06)], 0.22))
    if novize:
        f.r.append(wulst([(0, hy, 0), (0, 0.5, 0), (0, 0.29, 0)], [0.05, 0.06, 0.09], [0.03, 0.03, 0.03], kleidd))  # verborgener Halt für die Beine
        rand = (0, 0.18, 0.4, 0.62, 0.76, 0.785, 0.87, 0.94, 1.0)
        f.r += wehen(robe(hy, 28, rand, (0.082, 0.035, 0.15), (0.064, 0.05, 0.11), 0.24, (0.12, 0.45), (0.02, 0.1), kleid, kleidd, naht,
                          lambda j, i: i in (0, 27) or j in (4, 7) or (j == 5 and i % 4 == 1)), [(0, hy, 0), (0, 0.5, 0)], 0.2, 0.55)
        schoss(0.13, 0.05, kleidd, innen, 16, 0.5, hy + 0.05, 0)
    else:
        if rang >= 3:
            schoss(0.27 + 0.03 * t, 0.2 + t * 0.06, kleidd, innen, 24, 1.05, hy + 0.035, 1)
        schoss(0.18 + 0.03 * t, 0.12 + t * 0.04, kleid, innen, 24, 0.75, hy + 0.05, 0)
    f.r.append(wulst([(0.012, hy + 0.018, 0.002), (0.012, hy + 0.045, 0.002), (0.011, hy + 0.075, 0.002)], [0.115, 0.108, 0.08], [0.082, 0.078, 0.06], '#3a1a22' if not kryo else '#18244a', n=12, ton=0.06))
    for y, r_ in ((0.02, 0.117), (0.072, 0.086)):
        f.r.append(wulst([(0.012, hy + y - 0.005, 0.002), (0.012, hy + y, 0.002), (0.012, hy + y + 0.005, 0.002)], [r_, r_ * 1.05, r_], [r_ * 0.72, r_ * 0.76, r_ * 0.72], naht, n=12, glanz=0.6))
    a, b = stein((0.012, hy + 0.045, 0.088), 0.022 + t * 0.01, glut[1], naht)
    f.r.append(a)
    f.g.append(b)
    # Rücken: Schleife wie am Obi, darüber die Schnürung des Mieders
    k = 0.62 + 0.5 * t
    sch = []
    for s in (-1, 1):
        g0 = V((s * 0.012, hy + 0.055, -0.085))
        sch += bluete(g0, [g0 + V((s * 0.07, 0.055, -0.05)) * k, g0 + V((s * 0.15, 0.06, -0.055)) * k], g0 + V((s * 0.2, -0.015, -0.03)) * k, 0.062 * k, rot, innen, naht, quer=(0, 1, 0.25), um=s < 0, bauch=0.6, reihen=5, ueber=0.14)
        sch += bluete(g0, g0 + V((s * 0.07, -0.02, -0.06)) * k, g0 + V((s * 0.13, -0.1, -0.09)) * k, 0.045 * k, kleid, innen, naht, quer=(0.3 * s, 1, 0.25), um=s < 0, reihen=4)
        for i in range(4):
            y = hy + 0.11 + 0.04 * i
            zz = -0.05 - 0.012 * i + (0.022 if i > 2 else 0)
            f.r.append(wulst([(-s * 0.026, y, zz + 0.004), (0, y + 0.018, zz - 0.004), (s * 0.026, y + 0.036, zz)], [0.004] * 3, [0.004] * 3, naht, n=4, quer=(0, 1, 0)))
    f.r += wehen(sch, (0, hy + 0.055, -0.085), 0.2)
    a, b = stein((0, hy + 0.05, -0.1), 0.02 + 0.012 * t, glut[1], naht, (0, 0.15, -1))
    f.r += [a]
    f.g.append(b)

    # Wehende Bahnen ab Rang 2: seitlich an den Beinen vorbei, mit jedem Rang weiter
    L = (0, 0, 0.62, 0.86, 1.0, 1.16)[rang]
    B = 0.8 + 0.35 * t

    def wehend(pkt, br, c, q, stark=0.85, falten=2, **kw):
        o = bahn(pkt, br, c, innen, naht, quer=q, falten=falten, tief=0.026, reihen=9, zipfel=0.1, ueber=0.09, ader=naht if rang >= 3 else None, **kw)
        f.r.extend(wehen(o, pkt[0], stark))
    if rang >= 2:
        for s in (-1, 1):
            wehend([(s * 0.105, hy + 0.03, -0.03), (s * 0.285, hy - 0.15, -0.07), (s * (0.27 + 0.13 * L), hy - 0.35, -0.13), (s * (0.16 + 0.4 * L), hy - 0.43, -0.22), (s * (0.12 + 0.62 * L), hy - 0.58, -0.25), (s * (0.1 + 0.88 * L), hy - 0.56 + 0.1 * t, -0.28)],
                   [0.035, 0.066 * B, 0.09 * B, 0.082 * B, 0.065 * B, 0.02], kleid, [(0.6, 0, s * 0.8), (0.8, -s * 0.2, s * 0.6), (0.6, -s * 0.6, s * 0.4), (0.25, -s * 0.9, s * 0.2), (0.5, -s * 0.8, s * 0.1), (0, -s, 0)], um=True)
    if rang >= 3:
        for s in ((-1,) if rang == 3 else (-1, 1)):
            wehend([(s * 0.085, hy + 0.03, -0.06), (s * 0.25, hy - 0.11, -0.25), (s * 0.34, hy - 0.36, -0.42), (s * 0.44 * L, hy - 0.52, -0.5), (s * 0.5 * L, hy - 0.7, -0.56), (s * 0.68 * L, hy - 0.74, -0.66)],
                   [0.03, 0.06 * B, 0.075 * B, 0.07 * B, 0.05 * B, 0.015], kleidd, [(1, 0, s * 0.4), (0.9, 0, s * 0.5), (0.7, -s * 0.5, s * 0.4), (0.4, -s * 0.8, s * 0.2), (0.3, -s * 0.9, 0)], um=True)
    if rang >= 4:  # Phönixschweif: schwebt über den ausschwingenden Beinen
        for x, l, c in ((0, 1.0, rot), (-0.12, 0.84, kleid), (0.12, 0.84, kleid))[:1 if rang == 4 else 3]:
            l *= 0.82 if rang == 4 else 1.0
            pk = [(x * 0.4, hy + 0.03, -0.09), (x * 0.8, hy - 0.06, -0.3), (x * 1.2, hy - 0.24 * l, -0.3 - 0.24 * l), (x * 1.7, hy - 0.4 * l, -0.3 - 0.46 * l), (x * 2.2, hy - 0.42 * l, -0.3 - 0.68 * l)]
            schweif = bahn(pk, [0.03, 0.06, 0.085, 0.07, 0.03], c, innen, naht, falten=2, reihen=8, zipfel=0.08, ueber=0.12, ader=gelb)
            e = V(pk[-1])
            schweif += bluete(e + V((0, 0.01, 0.06)), e + V((0, 0.03, -0.06)), e + V((0, 0.0, -0.2)), 0.07, orange, rot, gelb, um=True)  # Pfauenauge am Ende
            schweif += bluete(e + V((0, 0.022, 0.02)), e + V((0, 0.044, -0.05)), e + V((0, 0.02, -0.13)), 0.036, gelb, orange, um=True)
            f.r += wehen(schweif, pk[0], 0.75)

    # ---- Der Flammenkragen ----
    f.r.append(ruhig(huelle([(x * gr, sy - 0.23 + y, 0.02 + z * gr) for x, y, z in ((0, 0.0, 0.07), (0.12, 0.07, 0.08), (-0.12, 0.07, 0.08), (0.17, 0.13, 0.07), (-0.17, 0.13, 0.07), (0.09, 0.1, 0.18), (-0.09, 0.1, 0.18),
                                                                (0.1, 0.12, 0.12), (-0.1, 0.12, 0.12), (0.14, 0.12, -0.02), (-0.14, 0.12, -0.02))], misch(rot, '#200818', 0.35), weich=1)))

    def blatt_(s, grund, mitte, spitze, breit, c, r_, sm, quer, ziel=None, **kw):
        a, b = [V((s * p[0], p[1], p[2])) for p in (grund, spitze)]
        m = [V((s * p[0], p[1], p[2])) for p in (mitte if isinstance(mitte, list) else [mitte])]
        q = V((quer[0], s * quer[1], s * quer[2]))
        (f.r if ziel is None else ziel).extend(bluete(a, m, b, breit, c, r_, sm, quer=tuple(q), **kw))

    y0 = sy - 0.25
    sp = 0.5 if kryo else 1.0  # Eis steht gerade, Feuer schwingt aus
    for s in (-1, 1):
        # Brust: von der Taille aufblühend, die Spitzen schwingen aus
        o1, o2, o3 = V((0.36 * gr + 0.03, y0 + 0.25 + 0.12 * gr, 0.03)), V((0.25 * gr + 0.02, y0 + 0.24 + 0.1 * gr, 0.05 + 0.15 * gr)), V((0.13 * gr, y0 + 0.2 + 0.05 * gr, 0.07 + 0.2 * gr))
        blatt_(s, (0.03, y0 - 0.02, 0.05), [(0.125 * gr, y0 + 0.055, 0.05 + 0.075 * gr), (0.235 * gr, y0 + 0.17 + 0.05 * gr, 0.06 + 0.1 * gr)], o1, 0.1 * gr, rot, kleidd, gelb if rang > 2 else orange, (0.75, -0.55, -0.45), um=True, bauch=0.45, reihen=6, ueber=0.13)
        blatt_(s, (0.02, y0 - 0.03, 0.065), [(0.075 * gr, y0 + 0.05, 0.06 + 0.11 * gr), (0.15 * gr, y0 + 0.155 + 0.04 * gr, 0.07 + 0.19 * gr)], o2, 0.092 * gr, orange, rot, gelb, (0.85, -0.45, -0.3), um=True, bauch=0.45, reihen=6, ueber=0.13)
        blatt_(s, (0.008, y0 - 0.045, 0.075), [(0.035 * gr, y0 + 0.04, 0.065 + 0.14 * gr), (0.065 * gr, y0 + 0.13 + 0.03 * gr, 0.08 + 0.23 * gr)], o3, 0.066 * gr, gelb, orange, None, (0.95, -0.2, -0.15), um=True, bauch=0.45, reihen=6)
        # Schulterzungen über dem Arm
        n = (0, 0, 2, 3, 3, 4)[rang]
        for k in range(n):
            u = k / 3
            aus = (0.12 + 0.2 * gr)
            hoch = 0.06 + (0.05 + 0.03 * u) * gr + 0.03 * u  # bleibt unter der Krempe
            blatt_(s, (0.1 - 0.01 * k, sy - 0.005, 0.045 - 0.045 * k), (0.12 + 0.15 * gr - 0.05 * u, sy + 0.055 + 0.03 * k, 0.05 - 0.06 * k), (0.12 + aus * 1.05 - 0.05 * u, sy + hoch * 1.25 + (0.05 if not kryo else 0), 0.02 - 0.085 * k),
                   (0.075 - 0.006 * k) * (0.6 + 0.55 * gr), (orange, rot, orange, rot)[k], (rot, kleidd, rot, kleidd)[k], gelb, (-0.45, 0.65, -0.6), um=True, bauch=0.42, ueber=0.13)
    f.r += bluete((0, y0 - 0.045, 0.08), [(0, y0 + 0.04, 0.075 + 0.145 * gr), (0, y0 + 0.11 + 0.02 * gr, 0.09 + 0.235 * gr)], (0, y0 + 0.17 + 0.07 * gr, 0.1 + 0.23 * gr), 0.045 * gr, '#ffdc6a' if not kryo else '#e8faff', orange, None, um=True, bauch=0.5, kiel=0.5)
    a, b = stein((0, y0 + 0.115 + 0.025 * gr, 0.115 + 0.235 * gr), 0.024 + 0.022 * t, glut[2], naht, (0, -0.1, 1))
    f.r.append(a)
    f.g.append(b)
    # Stehkragen hinter dem Kopf: Fächer aus Zungen, ab Rang 2
    if rang >= 2:
        nk = (0, 0, 2, 3, 4, 5)[rang]
        hk = 0.2 + 0.28 * t
        for s in (-1, 1):
            for k in range(nk):
                w = 0.82 + k * (0.8 / nk) + 0.05 * (k % 2)  # unter der Krempe durch
                l = hk * (1 - 0.12 * k) * (1 if k % 2 == 0 else 0.8)
                d = V((math.sin(w), math.cos(w), 0))
                g0 = V((0.05 + 0.025 * k, sy + 0.01, -0.055))
                m = g0 + d * l * 0.5 + V((0.02 * k, 0, -0.09))
                e = g0 + d * l * 1.05 + V((0.02 * sp, 0.05 * sp, -0.09 - 0.08 * t))
                blatt_(s, g0, m, e, (0.075 + 0.045 * t) * (1 if k % 2 == 0 else 0.8), (rot, kleid)[k % 2], (kleidd, misch(kleidd, rot, 0.45))[k % 2], gelb, (d.y, -d.x, 0), bauch=0.4)

    # ---- Kopf ----
    H = 0.285
    k, kg = [], []
    gesicht(k, kg, H, HAUTS, lippe, iris, '#2a1018', '#5c3a48', lidschatten='#c97a78' if not kryo else '#8c8cc0', zorn=0.012, kuppe=0.42)
    # Haar: Kappe, Ponysträhnen am Gesicht, Mähne nach hinten links
    k.append(ruhig(huelle([V(p) * H for x in (1, -1) for p in ((x * 0.17, 0.4, 0.22), (x * 0.32, 0.28, 0.12), (x * 0.36, 0.05, -0.02), (x * 0.33, -0.12, -0.16), (x * 0.15, 0.2, -0.36), (x * 0.3, 0.05, -0.38), (x * 0.14, -0.2, -0.36))], haar[1], weich=1), 0.05))

    def locke(pkt, b, c, tief=0.5, r=7, quer=(1, 0, 0), stark=0.12):
        k.extend(wehen(wulst([V(p) * H for p in pkt], [x * H for x in b], [x * H * tief for x in b], c, n=4, reihen=r, quer=quer, ton=0.1), V(pkt[0]) * H, stark))
    for s in (-1, 1):
        locke([(s * 0.05, 0.4, 0.36), (s * 0.24, 0.3, 0.33), (s * 0.335, 0.02, 0.2), (s * 0.36, -0.35, 0.16), (s * 0.3, -0.72, 0.2), (s * 0.4, -1.05, 0.14)], [0.03, 0.1, 0.085, 0.09, 0.06, 0], haar[2] if s < 0 else haar[0], 0.45, 9)
        locke([(s * 0.28, 0.36, 0.14), (s * 0.38, 0.0, 0.02), (s * 0.44, -0.4, 0.0), (s * 0.42, -0.85, -0.05), (s * 0.55, -1.25, -0.1)], [0.08, 0.13, 0.13, 0.08, 0], haar[1] if s < 0 else haar[2], 0.5, 8, (0.6, 0, s * 0.8))
    for i, (x, dx, l, b) in enumerate(((-0.28, -0.42, 1.75, 0.15), (-0.14, -0.3, 2.15, 0.16), (0.02, -0.12, 2.0, 0.17), (0.17, 0.02, 1.8, 0.15), (0.29, 0.2, 1.45, 0.13), (-0.2, -0.75, 1.6, 0.11), (0.1, -0.45, 2.4, 0.1))):
        z = -0.32 - 0.05 * (i % 2)
        l *= 0.72 + 0.28 * t
        dx *= 0.4 + 0.8 * t
        locke([(x, 0.2, z), (x + dx * 0.15, -0.3, z - 0.18), (x + dx * 0.5 + 0.06, -0.3 - l * 0.35, z - 0.2), (x + dx * 0.8 - 0.05, -0.3 - l * 0.65, z - 0.32), (x + dx * 1.35, -0.25 - l * 0.92, z - 0.5)],
              [0.1, b, b * 1.05, b * 0.65, 0], haar[i % 3], 0.5, 8, stark=0.5)
    for s in (-1, 1):  # Ohrgehänge
        k.append(wulst([V((s * 0.345, -0.12, 0.17)) * H, V((s * 0.345, -0.24, 0.17)) * H, V((s * 0.345, -0.42, 0.17)) * H], [0.001, 0.012, 0.001], [0.001, 0.008, 0.001], naht, glanz=0.8))
    # Hut: gefaltete Krempe, vorn rechts hochgeschlagen, geknautschter Kegel, dessen Spitze nach hinten fällt
    hut_ = []
    R = (0, 0.225, 0.285, 0.31, 0.335, 0.36)[rang]
    nb = 24
    zz = []
    for j, v in enumerate((0.0, 0.45, 0.68, 0.72, 0.9, 1.0)):
        z = []
        for i in range(nb + 1):
            w = i / nb * TAU
            r_ = 0.102 + (R * (1 + 0.16 * math.cos(w - 0.6) ** 2 + 0.1 * math.cos(2 * w)) - 0.102) * v
            y = v ** 1.5 * (0.085 * math.cos(w - 0.35) ** 2 * (1 if math.cos(w - 0.35) > 0 else 0.35) - 0.05 - 0.035 * math.sin(w) ** 2) + (0.011 * v * (1 if i % 2 else -1))
            z.append((math.cos(w) * r_, y, math.sin(w) * r_))
        zz.append(z)
    hut_ += falt(zz, hut, hutd, naht, lambda j, i: j == 4 or (j == 2 and rang > 1), ton=0.08, zu=True, um=False, dicke=0.012)
    kp = [(0, -0.01, 0), (0.0, 0.05, -0.002), (0.004, 0.13, -0.01), (0.002, 0.2, -0.035), (-0.02, 0.255, -0.085), (-0.07, 0.29, -0.14), (-0.15, 0.275, -0.19), (-0.24, 0.2 - 0.02 * t, -0.24)]
    kr = [0.112, 0.103, 0.088, 0.074, 0.056, 0.042, 0.026, 0.0]
    kp = [V(p) * (0.74, 1.0, 1.1, 1.2, 1.32)[rang - 1] if i > 1 else V(p) for i, p in enumerate(kp)]
    zipfel = []
    zipfel.append(wulst(kp, [x * (1.06 if i % 2 else 0.95) for i, x in enumerate(kr)], [x * (1.06 if i % 2 else 0.95) for i, x in enumerate(kr)], hut, n=9, ton=0.07))
    hut_.append(wulst([(0, 0.002, 0), (0, 0.022, 0), (0, 0.045, -0.001)], [0.118, 0.12, 0.11], [0.118, 0.12, 0.11], hutd, n=12, ton=0.05))
    hut_ += [reif((0, 0.004, 0), 0.115, 0.005, naht, 12, aus=1.06), reif((0, 0.046, 0), 0.105, 0.005, naht, 12, aus=1.06)]
    hg = []
    a, b = stein((0.045, 0.026, 0.112), 0.017 + 0.007 * t, glut[1], naht, (0.4, 0.1, 1))
    hut_.append(a)
    hg.append(b)
    if rang >= 2:  # Federn aus Papier an der Hutseite
        for i in range(rang - 1):
            e = V((0.17 + 0.03 * i, 0.1 + 0.04 * i, -0.03 - 0.06 * i))
            hut_ += bluete((0.085, 0.02, 0.07 - 0.01 * i), V((0.13, 0.05, 0.03)) + e * 0.35, e * (0.9 + 0.15 * t) + V((0.03, 0.07, -0.06)), 0.03, (gelb, orange, rot, orange)[i], (orange, rot, orange, gelb)[i], quer=(0.2, 0.2, 1), reihen=4, um=True)
    quaste(zipfel, tuple(V(kp[-1]) + V((0, -0.005, 0))), 0.07, gelb, naht)
    hut_ += wehen(zipfel, [(x, 0.05, z) for x in (-0.1, 0, 0.1) for z in (-0.1, 0, 0.1)], 0.4)
    for i in range(5):  # Faltnähte am Kegel
        w = i / 5 * TAU + 0.3
        d = V((math.cos(w), 0, math.sin(w)))
        hut_.append(wulst([d * 0.106 + V((0, 0.055, 0)), d * 0.1 + V((0.002, 0.09, -0.004)), d * 0.088 + V((0.004, 0.125, -0.009))], [0.012, 0.007, 0], [0.006, 0.005, 0], naht if i % 2 else hutd, n=4, quer=(-d.z, 0, d.x)))
    if rang >= 3:  # Schleierband hinten am Hut
        for s in (-1, 1)[:1 + (rang >= 4)]:
            hut_ += wehen(bahn([(s * 0.03, 0.02, -0.11), (s * 0.05, -0.03, -0.26), (s * 0.08, -0.16, -0.38), (s * 0.14, -0.2 - 0.1 * t, -0.5), (s * 0.17, -0.34 - 0.12 * t, -0.6)], [0.012, 0.022, 0.03, 0.028, 0.012], rot if s < 0 else orange, innen, naht, falten=1, tief=0.008, reihen=7, zipfel=0.05), (0, 0.02, -0.11), 0.7)
    setz(hut_, dict(ort=(0, 0.34 * H, -0.012), dreh=(-0.24, 0, 0.05)))
    setz(hg, dict(ort=(0, 0.34 * H, -0.012), dreh=(-0.24, 0, 0.05)))
    kopfort = dict(ort=(0.012, sy + 0.245, 0.028), dreh=(-0.12, 0.3, 0.05))
    f.r += setz(k + hut_, kopfort)
    f.g += setz(kg + hg, kopfort)

    # ---- Arme: links weit zur Seite, rechts trägt die große Flamme ----
    def glied_(liste, a, e, h, manschette):
        a, e, h = V(a), V(e), V(h)
        liste.append(wulst([a, a.lerp(e, 0.4), a.lerp(e, 0.9), e, e.lerp(h, 0.3), e.lerp(h, 0.75), h], [0.035, 0.032, 0.021, 0.022, 0.026, 0.018, 0.014], [0.036, 0.031, 0.021, 0.024, 0.026, 0.018, 0.013], HAUTS, n=6, weich=34, quer=(0.3, 0.2, 1)))
        d = (h - e).normalized()
        w = e.lerp(h, 0.8)
        q = d.orthogonal().normalized()
        u = d.cross(q)
        # Stulpe: Trichter im Plissee, zum Ellbogen hin offen
        z = []
        for v, r_ in ((0, 0.02), (0.75, 0.036 + 0.012 * t), (1, 0.044 + 0.016 * t)):
            z.append([w - d * v * (0.085 + 0.03 * t) + (q * math.cos(i / 10 * TAU) + u * math.sin(i / 10 * TAU)) * r_ * (1.12 if i % 2 else 0.9) for i in range(11)])
        liste.extend(falt(z, kleid, innen, naht, lambda j, i: j == 1, zu=True, um=manschette))
        liste.append(reif(tuple(w), 0.021, 0.008, naht, 8, tuple(d)))
        return d
    links = []
    aus = 0.26 if novize else 0.04 + (0.24 + 0.4 * gr) * 0.525  # Hände außerhalb der Flammenzungen
    sl = (-0.118, sy - 0.02, 0.0)
    hl = V((-0.118 - aus, sy - 0.3, 0.14))
    glied_(links, sl, (-0.13 - aus * 0.46, sy - 0.25, -0.06), hl, False)
    hand(links, tuple(hl), (-0.75, -0.05, 0.6), (0.15, 1, 0.1), HAUTS, g=0.074, kruemm=0.28, zahl=4, daumen=1, spreiz=1.5)
    f.r += links
    arm_ = V((0.118, sy - 0.02, 0.0))
    f.meta['arm'] = list(arm_)
    hr = V((aus + 0.02, -0.25, 0.16))
    glied_(f.a, (0, 0, 0), (0.03 + aus * 0.44, -0.235, -0.05), hr, False)
    hand(f.a, tuple(hr), (0.6, 0.12, 0.75), (-0.1, 1, -0.05), HAUTS, g=0.078, kruemm=0.32, zahl=4, daumen=-1, spreiz=1.5)
    o = arm_ + hr + V((0.045, 0.05, 0.055))
    fh = (0, 0.24, 0.36, 0.46, 0.56, 0.66)[rang]
    (eisbluete if kryo else flamme)(f.ga, tuple(o), fh, glut, 1, 1.0 if rang >= 3 else 0.7 if rang == 2 else 0.4)
    if rang >= 3:
        (eisbluete if kryo else flamme)(f.g, tuple(hl + V((-0.055, 0.05, 0.045))), 0.2 + 0.18 * t, glut, -1, 0.4 if kryo else 0.7)
    f.meta['funke'] = [o.x, o.y + 0.14 + 0.1 * t, o.z]

    if rang >= 4:  # Schwingen aus Glut oder Eis hinter dem Kragen, auf Rang 5 zwei Lagen
        for s in (-1, 1):
            for i in range(4 if rang == 4 else 9):
                lage2 = i >= 5
                k = i - 5 if lage2 else i
                w = 0.98 + k * 0.27 + (0.12 if lage2 else 0)
                l = (0.56 if rang == 4 else 0.92 if not lage2 else 0.62) - 0.07 * k
                d = V((math.sin(w), math.cos(w), 0))
                g0 = V((0.07 + 0.01 * k, sy - 0.03 - 0.025 * k, -0.13 - 0.03 * lage2))
                if kryo:
                    a, b = g0 + d * 0.06, g0 + d * l + V((0, 0, -0.18))
                    f.g.append(scherbe((s * a.x, a.y, a.z), (s * b.x, b.y, b.z), 0.045 + 0.01 * t, glut[(i + lage2) % 2]))
                else:
                    feder = []
                    blatt_(s, g0, [g0 + d * l * 0.35 + V((0, -0.05, -0.14)), g0 + d * l * 0.7 + V((0, -0.02, -0.2))], g0 + d * l + V((0, 0.1, -0.22)), 0.06, glut[1 if lage2 else i % 2], glut[(i + 1) % 2], None, (d.y, -d.x, 0), ziel=feder, ton=0.18, reihen=6)
                    f.g += wehen(feder, (s * g0.x, g0.y, g0.z), 0.4)
    if rang >= 5:
        for i in range(5):
            w = i / 5 * TAU
            x, z, y = math.cos(w) * 0.7, math.sin(w) * 0.7, 0.07 * (i % 2)
            if kryo:
                f.krone += [scherbe((x, y - 0.08, z), (x, y + 0.13, z), 0.032, glut[1]), scherbe((x, y - 0.02, z), (x + math.sin(w) * 0.07, y + 0.05, z - math.cos(w) * 0.07), 0.018, glut[2], 4)]
            else:
                f.krone += [wulst([(x, y - 0.08, z), (x + 0.02, y + 0.02, z), (x - 0.02, y + 0.1, z), (x + 0.01, y + 0.18, z)], [0.0, 0.042, 0.026, 0], [0.0, 0.042, 0.026, 0], glut[1], ton=0.18),
                            wulst([(x, y - 0.05, z), (x + 0.01, y + 0.01, z), (x - 0.01, y + 0.08, z)], [0.0, 0.05, 0], [0.0, 0.03, 0], glut[2], ton=0.1)]
    return f


# ---------- Vael ----------
def kugelstein(ort, R, farben, stufe=2):
    """Die Stabkugel: geschliffen, mit hellem Kern, der durch die Flächen scheint."""
    aus = []
    k = kugel(1.0, farben[0], stufe=stufe)
    topf = {}
    kern = [V((0.25, 0.3, 0.92)).normalized(), V((-0.4, 0.1, -0.9)).normalized()]
    for q in k.f:  # jede Fläche ist eine flache Pyramide, wie bei einer Kusudama
        m = sum((k.v[i] for i in q), V((0, 0, 0))) / 3
        m.normalize()
        h = max(m.dot(x) for x in kern)
        c = 2 if h > 0.9 else 1 if h > 0.62 or m.y > 0.86 else 0
        k.v.append(m * 1.05)
        a, b = topf.setdefault(c, ([], []))
        for i in range(3):
            x, y = q[i], q[(i + 1) % 3]
            n = _nv([k.v[x], k.v[y], k.v[-1]]).normalized()
            a.append([x, y, len(k.v) - 1])
            b.append(1 + (0.1 if c == 2 else 0.3) * (n - m).dot(V((-0.5, 1, 0.3))) * 1.6 + 0.12 * math.sin(m.x * 9.1 + m.y * 13.7) * (c < 2) + 0.1 * m.y)
    for c, (a, b) in topf.items():
        o = Form([V(ort) + V((p.x, p.y, p.z)) * R for p in k.v], a, farben[c], weich=1)
        o.toene = b
        aus.append(o)
    return aus


def sichel(m, R, w0, w1, breit, c, c2, kipp=(0, 0, 0), n=8):
    """Schwebende Sichel um einen Mittelpunkt: gefalzt, an beiden Enden spitz."""
    z = []
    for j in range(n + 1):
        u = j / n
        w = w0 + (w1 - w0) * u
        b = breit * max(0.02, math.sin(u ** 0.7 * math.pi))
        z.append([(math.cos(w) * (R + b * x), math.sin(w) * (R + b * x), b * 0.3 * (1 - abs(x))) for x in (-1, 0, 1)])
    return setz(falt(z, c, c2, dicke=0.012, ton=0.16), dict(ort=m, dreh=kipp))


def hexer(rang, weg):
    """Vael: der Stab trägt eine Kugel, größer als sein Kopf."""
    f = Figur(gross=1.0, schwung=0.35, beinSpiegel=True, wucht=True)  # zum Schlag neigt er sich ganz vor und stößt die Kugel in den Feind
    t = (rang - 1) / 4
    novize = rang == 1
    if weg == 'seuche':
        stoff, dunkel, futter, glut, gold = '#4e7428', '#22361e', '#8cae48', ('#4fae1e', '#96ee3c', '#f0ffb0'), '#b48a34'
    elif weg == 'sturmruf':
        stoff, dunkel, futter, glut, gold = '#4a3a9c', '#231d50', '#9c94e8', ('#6a58f0', '#b0a4ff', '#f6f2ff'), '#c8ccde'
    else:
        stoff, dunkel, futter, glut, gold = '#6c2a80', '#361640', '#a858b8', ('#8a2ce0', '#c46cff', '#fbe0ff'), '#cf8f3a'
    haut, holz, bein_ = '#c0b0d2', '#46283a', '#5a4048'

    # Füße unter dem Gewand: kurze Schritte, nichts stößt durch
    by = 0.3
    f.meta.update(beinX=0.064, beinY=by)
    f.b += [wulst([(0, 0.02, 0), (0.004, -by * 0.5, 0.01), (0.008, -by + 0.06, 0)], [0.03, 0.022, 0.016], [0.03, 0.022, 0.018], '#22121e', n=6, ton=0.05),
            ruhig(huelle([(x + 0.008, y - by, z) for x, y, z in ((-0.024, 0, -0.05), (0.024, 0, -0.05), (-0.03, 0, 0.06), (0.03, 0, 0.06), (0.006, 0.012, 0.17), (-0.02, 0.075, -0.03), (0.02, 0.075, -0.03), (0, 0.06, 0.05))], '#2e1826', weich=1)),
            wulst([(0.012, -by + 0.012, 0.15), (0.014, -by + 0.03, 0.18), (0.014, -by + 0.07, 0.182)], [0.012, 0.01, 0], [0.012, 0.01, 0], gold)]

    hy, sy = 0.84, 1.24
    # Gewand: Plissee bis zum Boden, vorn geschlitzt mit Goldsaum, hinten Schleppe
    n = 30
    f.r += wehen(robe(hy, n, (0, 0.18, 0.4, 0.62, 0.76, 0.785, 0.87, 0.94, 1.0), (0.074, 0.035, 0.135 + 0.03 * t), (0.056, 0.035, 0.115), 0.2 + 0.1 * t, (0.1, 0.4), (0.03, 0.13), stoff, dunkel, gold,
                      lambda j, i: i in (0, n - 1) or j == 7 or (j == 4 and rang >= 2) or (j == 5 and rang >= 3 and i % 4 == 1), kante=0.07), [(0, hy, 0), (0, 0.5, 0)], 0.18, 0.55)
    f.r.append(wulst([(0, hy, 0), (0, 0.5, 0), (0, 0.29, 0)], [0.04, 0.05, 0.08], [0.03, 0.03, 0.03], dunkel))  # verborgener Halt für die Beine
    # Innenbahn hinter dem Schlitz, mit eingeprägten Runen
    f.r += bahn([(0, hy + 0.02, 0.05), (0, 0.6, 0.066), (0, 0.35, 0.12), (0, 0.16, 0.18)], [0.02, 0.045, 0.055, 0.06], dunkel, None, None, falten=1, tief=0.012, reihen=4, zipfel=0.05, um=True)
    for i, zeichen in enumerate((((-0.6, 0.5, 0, 1), (0, 1, 0.6, 0.5), (0.6, 0.5, 0, 0), (0, 0, -0.6, 0.5)), ((-0.6, 0, 0.6, 0.5), (0.6, 0.5, -0.6, 1)), ((-0.6, 0, 0, 0.5), (0, 0.5, 0.6, 0), (-0.6, 0.5, 0, 1), (0, 1, 0.6, 0.5)))[:(rang >= 2) + (rang >= 3) + (rang >= 4)]):
        for x0, y0, x1, y1 in zeichen:
            p = [V((x * 0.024, 0.23 + i * 0.105 + y * 0.062, 0.18 - 0.3 * (i * 0.105 + y * 0.062))) for x, y in ((x0, y0), (x1, y1))]
            (f.g if weg else f.r).append(wulst(p, [0.0045, 0.0045], [0.005, 0.005], glut[1] if weg else gold, quer=(1, 0.4, 0)))

    # Leib: überlange, leicht nach hinten gebogene Linie
    f.r.append(wulst([(0, hy - 0.03, 0), (0, hy + 0.05, 0.0), (0, hy + 0.14, -0.004), (0, hy + 0.28, 0.008), (0, sy - 0.02, 0.004), (0, sy + 0.05, -0.004)],
                     [0.078, 0.066, 0.062, 0.092, 0.118, 0.04], [0.06, 0.05, 0.046, 0.064, 0.06, 0.034], stoff, n=10, ton=0.05))
    # Übereinandergeschlagenes Revers wie beim Kimono
    for s, zv, c in ((1, 0.0, dunkel), (-1, 0.012, stoff)):
        f.r += bahn([(s * 0.075, sy + 0.03, 0.035 + zv), (s * 0.055, sy - 0.1, 0.075 + zv), (s * 0.0, hy + 0.2, 0.074 + zv), (-s * 0.045, hy + 0.05, 0.05 + zv)], [0.036, 0.034, 0.03, 0.024], c, dunkel, gold,
                    quer=(1, 0.3 * s, 0), falten=1, tief=0.006, reihen=4, zipfel=0.0, um=True, ueber=0.35)
    # Obi mit Knoten und Quasten
    f.r.append(wulst([(0, hy + 0.0, 0), (0, hy + 0.035, 0), (0, hy + 0.09, 0), (0, hy + 0.12, 0)], [0.086, 0.09, 0.08, 0.074], [0.066, 0.07, 0.062, 0.056], dunkel, n=12, ton=0.09))
    for y in (hy + 0.012, hy + 0.107):
        f.r.append(wulst([(0, y - 0.006, 0), (0, y, 0), (0, y + 0.006, 0)], [0.086, 0.092, 0.084], [0.067, 0.072, 0.065], gold, n=12, glanz=0.7))
    a, b = stein((0, hy + 0.06, 0.07), 0.02 + 0.008 * t, glut[1], gold)
    f.r.append(a)
    f.g.append(b)
    for s, l in ((-1, 0.26), (1, 0.18)):
        f.r += wehen(bahn([(s * 0.012, hy + 0.04, 0.074), (s * 0.03, hy - 0.08, 0.105), (s * 0.035, hy - 0.04 - l, 0.135)], [0.008, 0.017, 0.022], futter, dunkel, falten=1, tief=0.006, reihen=3, zipfel=0.03, um=True), (0, hy + 0.04, 0.074), 0.3)
    if rang >= 2:
        q_ = []
        quaste(q_, (-0.055, hy - 0.02, 0.085), 0.12, futter, gold)
        f.r += wehen(q_, (-0.055, hy, 0.085), 0.3)
    # Rippenbögen: eingeprägte Falten am Leib
    for s in (-1, 1):
        for i in range(3):
            y = hy + 0.17 + 0.05 * i
            f.r.append(wulst([(s * (0.066 + 0.012 * i), y, 0.044), (s * (0.09 + 0.008 * i), y + 0.022, 0.012), (s * (0.085 + 0.008 * i), y + 0.04, -0.03)], [0.002, 0.007, 0.002], [0.002, 0.006, 0.002], dunkel, quer=(0, 1, 0), ton=0.1))

    # Umhang: Federbahnen wie ein halb geöffneter Kranichflügel, vom Wind nach links gezogen
    L = (0, 0.3, 0.62, 0.86, 1.05, 1.25)[rang]
    lang = (0, 0.5, 0.82, 0.96, 1.0, 1.02)[rang]
    # (Ansatz x, z), Weg nach links, nach hinten, Länge nach unten, Breite
    plan = [(-0.115, 0.01, -0.62, -0.2, 0.5, 0.085), (-0.1, -0.03, -0.5, -0.3, 0.68, 0.095), (-0.07, -0.055, -0.34, -0.4, 0.86, 0.1), (-0.03, -0.065, -0.17, -0.45, 0.98, 0.1),
            (0.015, -0.065, -0.02, -0.46, 1.02, 0.095), (0.06, -0.055, 0.1, -0.44, 0.94, 0.09), (0.1, -0.03, 0.2, -0.36, 0.78, 0.075)]
    umhang = []
    for i, (x, zz, dx, dz, l, b) in enumerate(plan):
        if novize and i in (0, 6):
            continue
        b *= 0.8 + 0.4 * t
        dx *= L
        dz *= 0.8 + 0.2 * t
        l *= lang
        umhang += bahn([(x, sy + 0.02, zz), (x * 1.25 + dx * 0.16, sy - l * 0.24, zz + dz * 0.34), (x + dx * 0.46, sy - l * 0.56, zz + dz * 0.56), (x + dx * 0.74, sy - l * 0.76, zz + dz * 0.84), (x + dx * 1.3, sy - l * 0.94, zz + dz * 1.12)],
                       [0.032, b * 0.8, b * 1.15, b * 0.95, b * 0.3], stoff if i % 2 else misch(stoff, dunkel, 0.45), futter, gold if rang >= 3 else None,
                       quer=[(1, 0, zz * -4 * (1 if x < 0 else -1)), (1, 0.25, 0.35 * (1 if x < 0 else -1)), (0.9, 0.5 if x < 0 else -0.1, 0.1)], falten=2, tief=0.024, reihen=7, zipfel=0.1 + 0.08 * t, um=True, ueber=0.06)
    if rang >= 4:  # zweite Lage: lange Schwungfedern, die weit über den Umhang hinauswehen
        for i in range(3 if rang == 4 else 5):
            x, y = -0.1 + 0.03 * i, sy - 0.02
            w, l = 0.5 + 0.3 * i, (0.86 if rang == 4 else 1.08) - 0.05 * i
            e = V((-math.cos(w) * l, -math.sin(w) * l * 0.85, -0.42 - 0.05 * i))
            p0 = V((x, y, -0.07))
            umhang += bahn([p0, p0 + e * 0.3 + V((0, -0.08, -0.06)), p0 + e * 0.65 + V((0, -0.05, -0.05)), p0 + e + V((0, 0.05, 0))], [0.02, 0.05, 0.06, 0.012], dunkel, futter, gold, quer=(0.3, 0.8, -0.3), falten=1, tief=0.02, reihen=7, zipfel=0.12, um=True, ueber=0.14)
    # Rücken: Schulterstück mit gefaltetem Stern, darunter eine Quastenschnur
    if rang >= 2:
        umhang += bluete((0, sy + 0.05, -0.1), (0, sy - 0.12, -0.2 - 0.03 * t), (0, sy - 0.34 - 0.12 * t, -0.35 - 0.06 * t), 0.09 + 0.05 * t, dunkel, futter, gold, reihen=6, ueber=0.14, bauch=0.35, kiel=0.12)
        umhang += stern((0, sy - 0.11, -0.23 - 0.035 * t), 0.075 + 0.03 * t, gold, dunkel, (0, 0.5, -1))
        quaste(umhang, (0, sy - 0.34 - 0.12 * t, -0.355 - 0.06 * t), 0.12, futter, gold)
    f.r += wehen(umhang, [(x, sy, zz) for x, zz, *_ in plan], 0.75)
    # Kragen: zwei Lagen spitzer Schwingen, dahinter der hohe Fächer
    for s in (-1, 1):
        for k in range((0, 0, 1, 2, 3, 3)[rang]):
            e = V((s * (0.27 + 0.1 * t - 0.05 * k), sy + 0.0 + 0.11 * k + 0.06 * t, -0.03 - 0.05 * k))
            f.r += bluete((s * 0.02, sy + 0.045, 0.05 - 0.05 * k), (s * (0.15 + 0.03 * t), sy + 0.06 + 0.03 * k, 0.03 - 0.04 * k), e, 0.07 + 0.012 * t, (stoff, dunkel, stoff)[k], futter, gold, quer=(0.1, 0.15 * s, -s), bauch=0.45, um=True)
        nf = (0, 1, 2, 3, 3, 4)[rang]
        for k in range(nf):
            w = 0.18 + 0.36 * k
            l = 0.2 + 0.2 * t - 0.03 * k
            d = V((s * math.sin(w), math.cos(w), 0))
            g0 = V((s * (0.035 + 0.02 * k), sy + 0.01, -0.045 + 0.012 * k))
            f.r += bluete(g0, g0 + d * l * 0.5 + V((0, 0, -0.045)), g0 + d * l + V((s * 0.03, 0, -0.03)), 0.05 + 0.012 * t, dunkel if k % 2 else stoff, futter if k % 2 == 0 else stoff, gold, quer=(d.y, -d.x, 0), bauch=0.5)
    a, b = stein((0, sy + 0.012, 0.072), 0.015 + 0.006 * t, glut[1], gold)
    f.r.append(a)
    f.g.append(b)

    # ---- Kopf: hager, Hakennase, lange Hörner ----
    f.r.append(wulst([(0, sy + 0.0, -0.005), (0, sy + 0.07, 0.0), (0.004, sy + 0.15, 0.02), (0.01, sy + 0.2, 0.034)], [0.04, 0.027, 0.024, 0.028], [0.036, 0.027, 0.026, 0.03], haut, n=7, weich=35))
    H = 0.268
    k, kg = [], []
    gesicht(k, kg, H, haut, '#8c6484', '#7a54ff' if weg == 'sturmruf' else glut[1] if weg else '#ffc83a', '#2a1424', '#4a2c40', lidschatten='#8a6a8c', glueh=True, zorn=0.03,
            mitte=dict(A=(0.46, 0.27), B=(0.27, 0.41), C=(0.1, 0.405), D=(-0.01, 0.5), E=(-0.17, 0.575), F=(-0.165, 0.45), G=(-0.225, 0.45), H=(-0.255, 0.43), I=(-0.29, 0.44), J=(-0.36, 0.39), K=(-0.55, 0.45), L=(-0.56, 0.36)),
            halb=dict(cb=(0.235, -0.03, 0.3), jm=(0.15, -0.22, 0.2), jl=(0.1, -0.4, 0.24), ck=(0.042, -0.54, 0.4), jb=(0.21, -0.14, 0.0), mc=(0.09, -0.262, 0.355), ci=(0.095, -0.06, 0.385), t=(0.27, 0.22, 0.14), et=(0.135, 0.09, 0.355), eu=(0.15, -0.01, 0.335)))
    for s in (-1, 1):
        # Ohren
        k += bluete(V((s * 0.27, 0.02, 0.02)) * H, V((s * 0.45, 0.1, -0.08)) * H, V((s * 0.72, 0.24, -0.2)) * H, 0.022, haut, '#a07c98', quer=(0, 1, 0.3), reihen=3, um=s < 0)
        hl = (0, 0.55, 0.9, 1.1, 1.3, 1.5)[rang]
        pkt = [V((s * 0.13, 0.36, 0.2)), V((s * 0.3, 0.55, 0.04)), V((s * 0.47, 0.6, -0.24)), V((s * 0.5, 0.82, -0.44)), V((s * 0.36, 1.06, -0.62)), V((s * 0.42, 1.36, -0.92))]
        pkt = [pkt[0] + (p - pkt[0]) * hl for p in pkt]
        k.append(wulst([p * H for p in pkt], [0.024, 0.021, 0.018, 0.015, 0.01, 0], [0.028, 0.022, 0.018, 0.014, 0.01, 0], bein_, n=5, ton=0.13))
        if rang >= 2:
            k.append(wulst([pkt[2] * H, (pkt[2] + V((s * 0.2, 0.08, -0.05)) * hl) * H, (pkt[2] + V((s * 0.32, 0.26, -0.06)) * hl) * H], [0.014, 0.01, 0], [0.014, 0.01, 0], bein_, n=4, ton=0.13))
        if rang >= 4:
            k.append(wulst([pkt[4] * H, (pkt[4] + V((-s * 0.14, 0.14, 0.02)) * hl) * H, (pkt[4] + V((-s * 0.12, 0.34, 0)) * hl) * H], [0.009, 0.008, 0], [0.009, 0.008, 0], bein_, n=4, ton=0.13))
        for q in (pkt[1],) + ((pkt[3],) if rang >= 3 else ()):
            k.append(reif(tuple(q * H), 0.02 if q is pkt[1] else 0.0145, 0.007, gold, 6, (s * 0.5, 0.6, -0.4)))
    # Schädelplatten wie Schuppen übereinander, Bartspitze
    for i, (a, m, b, br) in enumerate((((0, 0.4, -0.3), (0, 0.2, -0.42), (0, -0.06, -0.42), 0.17), ((0, 0.5, 0.02), (0, 0.48, -0.26), (0, 0.26, -0.47), 0.2), ((0, 0.32, 0.36), (0, 0.53, 0.18), (0, 0.6, -0.14), 0.13))):
        k += bluete(V(a) * H, V(m) * H, V(b) * H, br * H, bein_ if i % 2 else '#7a5a6c', None, gold if i == 2 else None, quer=(1, 0, 0), reihen=3, um=True, kiel=0.4, bauch=0.5)
    k.append(wulst([V((0, -0.5, 0.42)) * H, V((0, -0.68, 0.46)) * H, V((0.02, -0.98, 0.42)) * H], [0.012, 0.013, 0], [0.01, 0.011, 0], bein_, n=4, ton=0.13))
    if rang >= 5:  # Stirnhorn-Krone: gefächerte Goldzacken
        for i in range(5):
            x = (i - 2) * 0.09
            k.append(wulst([V((x, 0.42, 0.24 - abs(x))) * H, V((x * 1.4, 0.62, 0.24 - abs(x))) * H, V((x * 2.1, 0.98 - abs(x) * 1.6, 0.14)) * H], [0.008, 0.012, 0], [0.006, 0.008, 0], gold, glanz=0.7, ton=0.1))
    lk = dict(ort=(0.014, sy + 0.275, 0.05), dreh=(0.02, 0.32, -0.03))
    f.r += setz(k, lk)
    f.g += setz(kg, lk)

    # ---- Arme mit Trichterärmeln ----
    def aermel(liste, a, e, h, weit):
        a, e, h = V(a), V(e), V(h)
        liste.append(wulst([a, a.lerp(e, 0.5), e, e.lerp(h, 0.45)], [0.036, 0.032, 0.024, 0.02], [0.036, 0.032, 0.026, 0.02], dunkel, n=7, ton=0.06, quer=(0.3, 0.1, 1)))
        liste.append(wulst([e.lerp(h, 0.3), e.lerp(h, 0.8), h], [0.018, 0.015, 0.012], [0.018, 0.015, 0.012], haut, n=6, weich=40, quer=(0.3, 0.1, 1)))
        d = (h - e).normalized()
        q = (V((0, -1, 0)) - d * -d.y).normalized()
        u = d.cross(q)
        z = []
        for v, r_ in ((-0.12, 0.028), (0.3, 0.036), (0.68, 0.05 * weit), (0.78, 0.056 * weit)):
            z.append([e.lerp(h, v) + d * 0.0 + (q * math.cos(i / 12 * TAU) * (1 + max(0, math.cos(i / 12 * TAU)) * 1.3 * max(0, v)) + u * math.sin(i / 12 * TAU)) * r_ * (1.12 if i % 2 else 0.9) for i in range(13)])
        liste.extend(falt(z, stoff, futter, gold, lambda j, i: j == 2, zu=True, um=True))
        liste.append(reif(tuple(e.lerp(h, 0.95)), 0.017, 0.007, gold, 7, tuple(d)))
    links = []
    h = V((-0.235, sy - 0.52, 0.12))
    aermel(links, (-0.105, sy - 0.02, 0), (-0.2, sy - 0.26, -0.03), h, 1.0 + 0.3 * t)
    hand(links, tuple(h), (-0.18, -0.9, 0.35), (0.6, -0.1, 0.6), haut, g=0.074, kruemm=0.36, zahl=4, daumen=1, spreiz=1.4, nagel='#4a2c40')
    f.r += links
    arm_ = V((0.105, sy - 0.02, 0.0))
    f.meta['arm'] = list(arm_)
    # Stab: steht außen neben dem Gewand, neigt sich nach außen
    fuss, kopf_ = V((0.215, -arm_.y + 0.03, 0.2)), V((0.27 + 0.22 * t, (0, 0.2, 0.34, 0.38, 0.4, 0.42)[rang], 0.13))
    halt = fuss.lerp(kopf_, (-0.16 - fuss.y) / (kopf_.y - fuss.y))
    achse = (kopf_ - fuss).normalized()
    w = griff(f.a, tuple(halt), tuple(achse), (-1, 0, -0.5), 0.021, haut, g=0.088, zahl=4, nagel='#4a2c40')
    aermel(f.a, (0, 0, 0), (0.085 + 0.05 * t, -0.25, -0.05), w, 1.0 + 0.3 * t)

    # Kugel und Klaue
    R = (0, 0.088, 0.15, 0.2, 0.245, 0.3)[rang]
    M = kopf_ + achse * (R * 1.25)
    q = V((0.05, 0, -0.04))
    knick = fuss.lerp(halt, 0.55) + V((0.012, 0, 0.0))
    f.a.append(wulst([fuss, fuss.lerp(halt, 0.12), knick, halt - achse * 0.1, halt, halt + achse * 0.1, halt.lerp(kopf_, 0.62) + V((-0.012, 0, 0)), kopf_ - achse * R * 0.2],
                     [0.006, 0.03, 0.02, 0.022, 0.019, 0.022, 0.026, 0.034 + 0.02 * t], [0.006, 0.03, 0.02, 0.022, 0.019, 0.022, 0.026, 0.034 + 0.02 * t], holz, n=6, ton=0.12))
    for x, r_ in ((halt - achse * 0.075, 0.025), (halt + achse * 0.075, 0.025), (halt.lerp(kopf_, 0.62), 0.03)):
        f.a.append(reif(tuple(x), r_, 0.009, gold, 6, tuple(achse)))
    f.a += bluete(fuss + V((0, 0.0, 0.012)), fuss + V((0.004, 0.09, 0.05)), fuss + achse * 0.24 + V((0, 0, 0.022)), 0.034, holz, None, gold, um=True, reihen=3)
    f.a += bluete(fuss + V((0, 0.0, -0.012)), fuss + V((0.004, 0.09, -0.05)), fuss + achse * 0.24 + V((0, 0, -0.022)), 0.034, holz, None, gold, reihen=3)
    # Krallen: vier Zangen, außen Gold gefasst, ungleich lang
    s0 = kopf_ - achse * R * 0.15
    for i, (wi, l) in enumerate(((0.15, 1.0), (math.pi - 0.15, 0.82), (math.pi * 1.5, 0.52), (math.pi * 0.5, 0.45))[:2 if novize else 4]):
        d = V((math.cos(wi), 0, math.sin(wi)))
        a_ = achse
        weg_ = [(0.0, -1.32), (0.72, -1.02), (1.24, -0.42), (1.36, 0.3), (1.1, 0.95), (0.5, 1.62)]
        n_ = {1.0: 6, 0.82: 6, 0.52: 4, 0.45: 4}[l]
        if n_ == 4:
            weg_[2:4] = [(1.12, -0.6), (1.26, -0.12)]
        pk = [M + d * x * R + a_ * y * R for x, y in weg_[:n_]]
        if n_ == 6:
            pk[-1] = M + d * R * (0.35 if i == 0 else 0.75) + a_ * R * (1.8 if i == 0 else 1.4)
        br = [0.2, 0.3, 0.27, 0.22, 0.15, 0][:n_]
        br[-1] = 0
        tf = [0.18, 0.2, 0.17, 0.14, 0.1, 0][:n_]
        tf[-1] = 0
        f.a.append(wulst(pk, [x * R for x in br], [x * R for x in tf], holz, n=4, quer=tuple(d), ton=0.12))
        gp = [p + (p - M).normalized() * b_ * R * 0.72 for p, b_ in zip(pk, br)]
        f.a.append(wulst(gp[1:], [0.09 * R, 0.1 * R, 0.08 * R, 0.05 * R, 0][:n_ - 2] + [0], [0.11 * R, 0.13 * R, 0.1 * R, 0.07 * R, 0][:n_ - 2] + [0], gold, n=4, quer=tuple(d), glanz=0.6, ton=0.08))
        if i < 2 and rang >= 2:  # Dorn nach außen
            x = pk[2]
            f.a.append(wulst([x, x + d * 0.35 * R + a_ * 0.1 * R, x + d * (0.75 + 0.15 * t) * R + a_ * 0.55 * R], [0.13 * R, 0.1 * R, 0], [0.11 * R, 0.08 * R, 0], gold if rang >= 4 else holz, n=4, quer=tuple(a_), ton=0.12))
    f.a.append(wulst([s0 - a_ * R * 0.35, s0 - a_ * R * 0.1, s0 + a_ * R * 0.05], [0.24 * R, 0.4 * R, 0.3 * R], [0.24 * R, 0.4 * R, 0.3 * R], gold, n=6, glanz=0.6, ton=0.08))
    Mw = M + arm_
    f.ga += kugelstein(tuple(Mw), R, glut)
    # Sicheln kreisen um die Kugel, mehr mit jedem Rang
    for i in range(rang - 1):
        w0 = (0.5, 2.7, 4.6, 1.6, 3.6)[i]
        f.ga += sichel(tuple(Mw), R * (1.62 + 0.12 * (i % 3)), w0, w0 + 1.15 + 0.25 * t, R * (0.2 - 0.02 * i), glut[i % 2], glut[(i + 1) % 2], kipp=((0.25, -0.35, 0.5, -0.5, 0.2)[i], (0.3, 0.5, -0.4, -0.2, 0.7)[i], 0))
    if rang >= 2:  # Lichtband windet sich um den Schaft
        pk, qk = [], []
        for i in range(8):
            u = i / 7
            w = 1.2 + u * 5.2
            rr = 0.05 + 0.09 * math.sin(u * math.pi) + 0.02 * t
            p = arm_ + halt.lerp(kopf_, 0.25 + 0.62 * u) + V((math.cos(w) * rr, 0, math.sin(w) * rr))
            pk.append(p)
        f.ga += wehen(bahn(pk, [0.0, 0.016, 0.026, 0.028, 0.026, 0.022, 0.014, 0.0], glut[1], glut[0], quer=tuple(achse), falten=1, tief=0.008, reihen=14, zipfel=0.0), [pk[0], pk[-1]], 0.25)
    if rang >= 3:  # Zauber um die freie Hand
        c0 = h + V((-0.02, -0.17, 0.08))
        f.g += kugelstein(tuple(c0), 0.03 + 0.02 * t, glut, 1)
        f.g += sichel(tuple(c0), 0.085 + 0.03 * t, 0.4, 2.6, 0.018, glut[1], glut[0], (0.9, 0.3, 0)) + sichel(tuple(c0), 0.085 + 0.03 * t, 3.4, 5.6, 0.018, glut[0], glut[1], (0.9, 0.3, 0))
    if rang >= 3:  # zweite, kleine Kugel in einer Astgabel des Stabs
        o, r2 = halt.lerp(kopf_, 0.42) + V((0.12 + 0.03 * t, 0.05, 0.02)), 0.045 + 0.025 * t
        g0 = halt.lerp(kopf_, 0.3)
        u = o - V((0, r2 * 1.15, 0))
        f.a.append(wulst([g0, g0.lerp(u, 0.6) + V((0.01, -0.02, 0)), u], [0.014, 0.014, 0.018], [0.014, 0.014, 0.018], holz, n=5, ton=0.12))
        for s in (-1, 1):
            f.a.append(wulst([u, o + V((s * r2 * 1.25, -r2 * 0.4, 0)), o + V((s * r2 * 1.3, r2 * 0.6, 0)), o + V((s * r2 * 0.75, r2 * 1.5, 0))], [r2 * 0.25, r2 * 0.28, r2 * 0.2, 0], [r2 * 0.25, r2 * 0.25, r2 * 0.18, 0], gold, quer=(1, 0, 0.1), ton=0.1, glanz=0.5))
        f.ga += kugelstein(tuple(o + arm_), r2, glut, 1)
    f.meta['funke'] = list(Mw)
    if rang >= 5:
        for i in range(5):
            w = i / 5 * TAU
            o = (math.cos(w) * 0.74, 0.08 * (i % 2), math.sin(w) * 0.74)
            if weg == 'seuche':  # Gefaltete Falter
                t_ = []
                for s in (-1, 1):
                    t_ += bluete((0, 0, 0), (s * 0.05, 0.05, 0.02), (s * 0.12, 0.09, 0.05), 0.036, glut[1], glut[0], quer=(-0.6 * s, 1, 0), reihen=3, um=s < 0) + bluete((0, 0, 0), (s * 0.03, -0.035, 0.01), (s * 0.07, -0.08, 0.03), 0.024, glut[0], glut[1], quer=(1, 0.4 * s, 0), reihen=3)
                f.krone += setz(t_, dict(ort=o, dreh=(0, -w + math.pi / 2, 0)))
            else:  # Blitze
                f.krone += setz([wulst([(0, 0.15, 0), (-0.035, 0.03, 0), (0.028, 0.035, 0), (-0.01, -0.13, 0)], [0.0, 0.022, 0.024, 0], [0, 0.012, 0.012, 0], glut[1 + i % 2], ton=0.15)], dict(ort=o, dreh=(0, -w + math.pi / 2, 0)))
    if weg == 'sturmruf':  # Blitzzacken aus der Kugel
        for i in range(rang - 1):
            w = 0.5 + i * 1.75
            d = V((math.cos(w), math.sin(w), 0.3 * (-1) ** i))
            e = V((-math.sin(w), math.cos(w), 0))
            f.ga.append(wulst([Mw + d * R * 0.95, Mw + d * R * 1.4 + e * R * 0.22, Mw + d * R * 1.5 - e * R * 0.12, Mw + d * R * 2.25 + e * R * 0.12], [0.07 * R, 0.1 * R, 0.09 * R, 0], [0.05 * R, 0.06 * R, 0.05 * R, 0], glut[2], ton=0.12, quer=tuple(e)))
    if weg == 'seuche':  # Gift tropft von der Klaue
        for i in range(rang - 1):
            x = M + arm_ + V((math.cos(i * 1.9) * R * 1.1, 0, math.sin(i * 1.9) * R * 0.9)) - V((0, R * (0.95 + 0.2 * (i % 2)), 0))
            l = R * (0.45 + 0.2 * (i % 3))
            f.ga.append(wulst([x + V((0, l * 0.7, 0)), x, x - V((0, l * 0.5, 0)), x - V((0, l * 0.75, 0))], [0.0, 0.05 * R, 0.13 * R, 0.0], [0.0, 0.05 * R, 0.13 * R, 0.0], glut[1], n=5, ton=0.12))
    return f


def anwenden(figuren, tuerme):
    figuren.HELDEN['magierin'] = (magierin, figuren.HELDEN['magierin'][1])
    figuren.HELDEN['hexer'] = (hexer, figuren.HELDEN['hexer'][1])
