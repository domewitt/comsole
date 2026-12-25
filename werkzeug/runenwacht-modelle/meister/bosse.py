"""Die sechs Bosse: aus Papierbahnen gefaltet (Plissee, Yoshimura-Rohre, Schuppen, Masken mit echtem Gesicht).

Übertrieben ist je genau eines: Häuptling der Kiefer, Drachenork die Schwingen, Frostriesin der Eissturm auf der Schulter,
Titan der Hammer, Königin die Mondsichel, Namenloser das Auge.
"""
import math

from figuren import *

V = Vector


# ---------- Falttechnik ----------
def normale(v, f):
    """Eckennormalen einer offenen Fläche."""
    n = [V((0, 0, 0)) for _ in v]
    for q in f:
        a = V((0, 0, 0))
        for i in range(1, len(q) - 1):
            a += (v[q[i]] - v[q[0]]).cross(v[q[i + 1]] - v[q[0]])
        for i in q:
            n[i] += a
    return [x.normalized() if x.length > 1e-12 else V((0, 0, 1)) for x in n]


def papier(v, f, c, rueck=None, dicke=0.008, toene=None, rand=1.45, randfarbe=None, glanz=0.0):
    """Offenes Netz als Papierbogen: Vorderseite, Rückseite in Kontrastfarbe, helle Schnittkante. c darf je Fläche verschieden sein."""
    v = [V(p) for p in v]
    n = normale(v, f)
    toene = toene or [1.0] * len(f)
    farben = c if isinstance(c, (list, tuple)) else [c] * len(f)
    vor, hin = [p + q * dicke / 2 for p, q in zip(v, n)], [p - q * dicke / 2 for p, q in zip(v, n)]
    aus = []

    def teil(ecken, fl, farb, ton):
        nutz = {}
        ff = [[nutz.setdefault(i, len(nutz)) for i in q] for q in fl]
        form = Form([ecken[i] for i in nutz], ff, farb, weich=1, glanz=glanz)
        form.toene = ton
        aus.append(form)

    for farb in dict.fromkeys(farben):
        w = [i for i, x in enumerate(farben) if x == farb]
        teil(vor, [f[i] for i in w], farb, [toene[i] for i in w])
    if rueck is not None:
        teil(hin, [list(reversed(q)) for q in f], rueck, [2 - t for t in toene])
    if rand:
        kanten = {}
        for k, q in enumerate(f):
            for i in range(len(q)):
                kanten[(q[i], q[(i + 1) % len(q)])] = k
        r = [(a, b) for (a, b) in kanten if (b, a) not in kanten]
        if r:
            m = len(v)
            teil(vor + hin, [[a, a + m, b + m, b] for a, b in r], randfarbe or farben[kanten[r[0]]], [rand] * len(r))
    return aus


def raster(P, nu, nv, c, rueck=None, falt=0.02, saum=None, zack=0.0, dicke=0.008, zu=False, ton=(1.12, 0.86), miura=0.0, rand=1.45, glanz=0.0, saumbreite=0.12, muster=None):
    """Plissee über einer Fläche P(u, v): u nach rechts, v nach unten, vom Betrachter aus. falt: Tiefe oder (oben, unten). muster(i, j): Farbe oder (Farbe, Farbe, Schräge) je Feld."""
    fo, fu = falt if isinstance(falt, tuple) else (falt, falt)
    zeilen = [j / nv for j in range(nv + 1)]
    if saum:
        zeilen = [t * (1 - saumbreite) for t in zeilen] + [1.0]
    h = 1e-3
    v, f, toene, farben = [], [], [], []
    for j, t in enumerate(zeilen):
        for i in range(nu + 1):
            u = i / nu
            tt = t + (zack * (1 if i % 2 else 0) * t ** 3)
            uu = u + (miura / nu * (1 if j % 2 else -1) if 0 < i < nu or zu else 0)
            p = P(uu, tt)
            n = (P(uu, tt + h) - P(uu, tt - h)).cross(P(uu + h, tt) - P(uu - h, tt))
            n = n.normalized() if n.length > 1e-12 else V((0, 0, 1))
            v.append(p + n * (fo + (fu - fo) * t) * (1 if i % 2 else -1))
    m = nu + 1
    for j in range(len(zeilen) - 1):
        for i in range(nu):
            a, b, d, e = j * m + i, (j + 1) * m + i, (j + 1) * m + i + 1, j * m + i + 1
            hell = ton[(i + (j if miura else 0)) % 2]
            grund = saum if saum and j == len(zeilen) - 2 else (c[j % len(c)] if isinstance(c, (list, tuple)) else c)
            bild = muster(i, j) if muster and not (saum and j == len(zeilen) - 2) else None
            if isinstance(bild, tuple):  # schräg geteiltes Feld: (oben, unten, Schräge)
                f += [[a, d, e], [a, b, d]] if bild[2] == 0 else [[a, b, e], [b, d, e]]
                toene += [hell, hell]
                farben += [bild[0] or grund, bild[1] or grund]
                continue
            f.append([a, b, d, e])
            toene.append(hell)
            farben.append(bild or grund)
    if zu:  # Naht schließen
        ers = {j * m + nu: j * m for j in range(len(zeilen))}
        f = [[ers.get(i, i) for i in q] for q in f]
    return papier(v, f, farben, rueck, dicke, toene, min(rand, 1.15) if saum else rand, saum, glanz)


def uebergang(reihen):
    """Muster: am Wechsel zweier Farben züngelt die untere in Dreiecken in die obere."""
    def m(i, j):
        if j + 1 < len(reihen) and reihen[j] != reihen[j + 1]:
            return (reihen[j], reihen[j + 1], 0 if i % 2 else 1)
        return reihen[min(j, len(reihen) - 1)]
    return m


def wappen(bild, c, c2=None, j0=0, unter=None):
    """Muster aus Zeilen: x voll, d/b/q/p halbe Felder (Ecke unten rechts, unten links, oben rechts, oben links), groß = zweite Farbe."""
    def m(i, j):
        z = bild[j - j0][i] if 0 <= j - j0 < len(bild) and 0 <= i < len(bild[j - j0]) else '.'
        if z == '.':
            return unter(i, j) if unter else None
        f = c2 if z.isupper() else c
        return {'x': f, 'd': (None, f, 1), 'b': (None, f, 0), 'q': (f, None, 0), 'p': (f, None, 1)}[z.lower()]
    return m


def trippel(f, x, y, schuh, kante, strumpf, vor=0.0, r=0.05):
    """Kurzes Bein unter geschlossenem Rock: schwingt um eine Pfanne im Rockinnern, nur die Schuhspitze schaut heraus."""
    f.meta.update(beinX=x, beinY=y, beinSpiegel=True)
    f.r.append(stab([(0, y + 0.45, 0), (0, y, 0)], 0.05, strumpf, n=6))
    f.r.append(kugel(0.085, strumpf, (0, y, 0), ((x + 0.075) / 0.085, 1, 1), stufe=1))
    f.b.append(stab([(0, 0.03, 0), (0, -y * 0.5, vor * 0.3), (0, -y + 0.05, vor * 0.8)], [r, r * 0.8, r * 0.55], strumpf, n=6))
    f.b.append(gefalzt(huelle([(-0.035, -y, vor - 0.05), (0.035, -y, vor - 0.05), (-0.045, -y, vor + 0.06), (0.05, -y, vor + 0.06), (0.008, -y, vor + 0.16), (0, -y + 0.075, vor - 0.03), (0, -y + 0.06, vor + 0.04)], schuh), 0.14))
    f.b.append(gefalzt(huelle([(-0.03, -y + 0.002, vor + 0.09), (0.038, -y + 0.002, vor + 0.09), (0.008, -y + 0.002, vor + 0.185), (0.006, -y + 0.05, vor + 0.08)], kante, glanz=0.7), 0.14))


def totenkopf(ort, g, dreh=(0, 0, 0)):
    """Kleiner gefalteter Schädel als Trophäe."""
    aus = [gefalzt(huelle([(s * a, b, c) for s in (-1, 1) for a, b, c in ((0.5, 1.0, 0.2), (0.85, 0.5, 0.1), (0.62, 0.55, 0.72), (0.7, -0.05, 0.5), (0.35, -0.1, 0.85), (0.3, 0.9, 0.7), (0.5, 0.2, -0.6), (0.3, 0.9, -0.5))], BEIN), 0.14),
           gefalzt(huelle([(s * a, b, c) for s in (-1, 1) for a, b, c in ((0.4, -0.05, 0.7), (0.32, -0.55, 0.72), (0.45, -0.1, 0.2), (0.3, -0.5, 0.35))], '#d2bfa2'), 0.14)]
    aus += [huelle([(s * 0.18, 0.2, 0.84), (s * 0.55, 0.12, 0.72), (s * 0.5, 0.48, 0.76), (s * 0.24, 0.44, 0.84), (s * 0.36, 0.3, 0.5)], '#2a1016') for s in (-1, 1)]
    return setz(aus, ort, dreh, (g, g, g))


def schuppen(P, nu, nv, c, hoch=0.03, lang=1.8, ton=(1.16, 0.84), spitz=None, v0=0.0, v1=1.0, glanz=0.0, rueck=None):
    """Überlappende Faltdreiecke auf P(u, v) wie bei raster(). spitz: Farbe der umgeschlagenen Spitzen."""
    h = 1e-3
    du, dv = 1 / nu, (v1 - v0) / nv
    v, f, toene, farben = [], [], [], []

    def heb(u, t, wie):
        n = (P(u, t + h) - P(u, t - h)).cross(P(u + h, t) - P(u - h, t))
        return P(u, t) + (n.normalized() if n.length > 1e-12 else V((0, 0, 1))) * wie
    for j in range(nv):
        t = v0 + j * dv
        fa = c[j % len(c)] if isinstance(c, (list, tuple)) else c
        for i in range(nu):
            u = (i + 0.5 + 0.5 * (j % 2)) * du
            k = len(v)
            l1 = t + dv * lang
            v += [heb(u - du * 0.5, t, hoch * 0.1), heb(u, t, hoch * 0.45), heb(u + du * 0.5, t, hoch * 0.1),
                  heb(u - du * 0.44, t + dv * lang * 0.55, hoch * 0.6), heb(u + du * 0.44, t + dv * lang * 0.55, hoch * 0.6), heb(u, l1, hoch),
                  heb(u, t + dv * lang * 0.6, hoch * 1.25)]
            f += [[k, k + 3, k + 6, k + 1], [k + 1, k + 6, k + 4, k + 2], [k + 3, k + 5, k + 6], [k + 6, k + 5, k + 4]]
            toene += [ton[0], ton[1], ton[0] * 1.06, ton[1] * 1.06]
            farben += [fa, fa, spitz or fa, spitz or fa]
    return papier(v, f, farben, rueck, 0.004, toene, 0, None, glanz)


def fleisch(punkte, radien, c, n=8, je=2, achse=None, **kw):
    """Haut und Muskeln: große ruhige Flächen, flache Falze verschmelzen, nur echte Kanten bleiben."""
    return rohr(punkte, radien, c, n=n, je=je, achse=achse, ton=(1.0, 1.0), weich=33, **kw)


def glatt(p, r, je=2):
    """Catmull-Rom durch die Punkte, Radien (Zahl oder Paar) laufen mit."""
    p = [V(q) for q in p]
    r = [V(x if isinstance(x, (tuple, list)) else (x, x)) for x in r]
    q, s = [], []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        for k in range(je):
            t = k / je
            q.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
            s.append(r[i].lerp(r[i + 1], t * t * (3 - 2 * t)))
    return q + [p[-1]], s + [r[-1]]


def rohr(punkte, radien, c, n=6, je=1, achse=None, ton=(1.08, 0.93), c2=None, weich=1, glanz=0.0, ring=0.0):
    """Yoshimura-Rohr: jeder Ring um eine halbe Teilung versetzt, lauter Faltdreiecke. Radien auch als (längs achse, quer)."""
    p, r = glatt(punkte, radien, je)
    if ring:  # Ziehharmonika
        r = [x * (1 + (ring if i % 2 else -ring)) for i, x in enumerate(r)]
    v, f, toene = [], [], []
    ach = V(achse) if achse else None
    for k, q in enumerate(p):
        t = (p[min(k + 1, len(p) - 1)] - p[max(k - 1, 0)]).normalized()
        if ach is None:
            ach = t.orthogonal()
        ach = (ach - t * ach.dot(t)).normalized()
        quer = t.cross(ach)
        for i in range(n):
            w = (i + 0.5 * (k % 2)) / n * TAU
            v.append(q + ach * math.cos(w) * r[k][0] + quer * math.sin(w) * r[k][1])
    for k in range(len(p) - 1):
        for i in range(n):
            a, b, d, e = k * n + i, k * n + (i + 1) % n, (k + 1) * n + i, (k + 1) * n + (i + 1) % n
            f += [[a, b, d], [b, e, d]] if k % 2 == 0 else [[a, b, e], [a, e, d]]
            toene += [ton[0], ton[1]]
    f += [list(reversed(range(n))), [(len(p) - 1) * n + i for i in range(n)]]
    toene += [1, 1]
    form = Form(v, f, c, weich=weich, glanz=glanz)
    form.toene = toene
    return form


def band(punkte, breiten, c, rueck=None, quer=(1, 0, 0), first=0.3, je=1, dicke=0.007, ton=(1.14, 0.84), rand=1.45, glanz=0.0, wechsel=False):
    """Längs gefalzter Streifen, oben breit, unten spitz: Haar, Schärpe, Feder, Dorn. quer: ein Vektor oder je Punkt einer."""
    viele = isinstance(quer[0], (tuple, list, Vector))
    if viele:
        q2, _ = glatt(quer, [1] * len(quer), je)
    p, b = glatt(punkte, breiten, je)
    v, f, toene = [], [], []
    for k, o in enumerate(p):
        t = (p[min(k + 1, len(p) - 1)] - p[max(k - 1, 0)]).normalized()
        q = V(q2[k] if viele else quer)
        q = (q - t * q.dot(t)).normalized()
        n = t.cross(q)
        w = max(b[k][0], 0.0015)
        v += [o - q * w, o + n * w * first * (-1 if wechsel and k % 2 else 1), o + q * w]
    for k in range(len(p) - 1):
        a = k * 3
        f += [[a, a + 3, a + 4, a + 1], [a + 1, a + 4, a + 5, a + 2]]
        x = 1 if not (wechsel and k % 2) else -1
        toene += [ton[0], ton[1]][::x]
    return papier(v, f, c, rueck or c, dicke, toene, rand, None, glanz)


def dorn(a, b, breit, c, rueck=None, quer=(1, 0, 0), bauch=0.35, first=0.35, **kw):
    """Blattförmige Spitze mit Mittelfalz von a nach b."""
    a, b = V(a), V(b)
    return band([a, a.lerp(b, bauch), b], [breit * 0.45, breit, 0.001], c, rueck, quer, first, **kw)


def klinge(umriss, innen, dicke, c, schneide=None, glanz=0.6, mitte=None, kern=None):
    """Geschliffene Platte in der x-y-Ebene: Umriss messerscharf, innen beidseitig dicker. innen: Anteil je Ecke oder einer für alle."""
    n = len(umriss)
    m = V((*mitte, 0)) if mitte else sum((V((x, y, 0)) for x, y in umriss), V((0, 0, 0))) / n
    an = innen if isinstance(innen, (list, tuple)) else [innen] * n
    fl = sum(umriss[i][0] * umriss[(i + 1) % n][1] - umriss[(i + 1) % n][0] * umriss[i][1] for i in range(n))
    if fl < 0:
        umriss, an = list(reversed(umriss)), list(reversed(an))
    aus = [V((x, y, 0)) for x, y in umriss]
    ein = [m.lerp(p, a) for p, a in zip(aus, an)]
    d = V((0, 0, dicke / 2))
    teile = []
    for s in (1, -1):
        v = aus + [p + d * s for p in ein] + [m + d * s * 1.15]
        f = [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
        g = [[2 * n, n + i, n + (i + 1) % n] for i in range(n)]
        if s < 0:
            f, g = [list(reversed(q)) for q in f], [list(reversed(q)) for q in g]
        for fl2, farb, t in ((f, schneide or c, (1.12, 0.98)), (g, kern or c, (1.06, 0.9))):
            o = Form([p.copy() for p in v], fl2, farb, weich=1, glanz=glanz)
            o.toene = [t[i % 2] for i in range(n)]
            teile.append(o)
    return teile


def gefalzt(form, stark=0.22, licht=(0.45, 0.75, 0.5)):
    """Jeder Fläche ihren Ton nach der Richtung: macht auch Leuchtendes plastisch."""
    l = V(licht).normalized()
    form.toene = []
    for q in form.f:
        n = V((0, 0, 0))
        for i in range(1, len(q) - 1):
            n += (form.v[q[i]] - form.v[q[0]]).cross(form.v[q[i + 1]] - form.v[q[0]])
        form.toene.append(1 + stark * (n.normalized().dot(l) if n.length > 1e-12 else 0))
    form.weich = 1
    return form


def splitter(fuss, spitze, r, c, n=5, platt=0.55, glanz=0.8, stark=0.24, bauch=0.42):
    """Schlanker Kristall von fuss nach spitze, flach geschliffen."""
    a, b = V(fuss), V(spitze)
    t = (b - a).normalized()
    q = t.cross(V((0, 0, 1)))
    q = q.normalized() if q.length > 0.05 else V((1, 0, 0))
    w = q.cross(t)
    v = []
    for anteil, g, dr in ((0.0, 0.42, 0.3), (bauch, 1.0, 0.0), (0.72, 0.62, 0.35)):
        for i in range(n):
            a2 = (i + dr) / n * TAU
            v.append(a.lerp(b, anteil) + q * math.cos(a2) * r * g + w * math.sin(a2) * r * g * platt)
    v.append(b)
    f = []
    for k in range(2):
        for i in range(n):
            x, y = k * n + i, k * n + (i + 1) % n
            f += [[x, y, y + n], [x, y + n, x + n]]
    f += [[2 * n + i, 2 * n + (i + 1) % n, 3 * n] for i in range(n)] + [list(reversed(range(n)))]
    form = Form(v, f, c, glanz=glanz)
    # Ausrichtung prüfen: q, t, w kann je nach Lage links herum laufen
    if _newell([v[i] for i in f[0]]).dot((v[f[0][0]] + v[f[0][1]]) / 2 - a.lerp(b, 0.2)) < 0:
        form.f = [list(reversed(x)) for x in form.f]
    return gefalzt(form, stark)


def _newell(p):
    n = V((0, 0, 0))
    for i in range(1, len(p) - 1):
        n += (p[i] - p[0]).cross(p[i + 1] - p[0])
    return n


def setz(liste, ort=(0, 0, 0), dreh=(0, 0, 0), s=(1, 1, 1)):
    for o in liste:
        o.um(ort, dreh, s)
    return liste


# ---------- Gesicht: gefaltete Maske, rechte Hälfte wird gespiegelt ----------
KOPF = dict(
    k0=(0, 1.0, 0.05), k1=(0, 0.7, 0.6), k2=(0, 0.3, 0.8), k3=(0, 0.12, 0.7), n0=(0, -0.24, 1.08), n1=(0, -0.35, 0.8),
    l0=(0, -0.47, 0.86), l1=(0, -0.53, 0.77), l2=(0, -0.63, 0.83), l3=(0, -0.71, 0.73), c0=(0, -0.96, 0.82), c1=(0, -1.0, 0.42),
    h1=(0.44, 0.8, 0.4), t1=(0.68, 0.48, 0.15), b1=(0.13, 0.2, 0.84), b2=(0.42, 0.4, 0.74), b3=(0.7, 0.32, 0.36),
    e1=(0.17, 0.05, 0.64), e2=(0.4, 0.19, 0.62), e3=(0.62, 0.17, 0.4), e4=(0.4, -0.04, 0.6), nw=(0.17, -0.31, 0.79),
    w1=(0.66, -0.1, 0.46), w2=(0.36, -0.26, 0.68), m1=(0.28, -0.55, 0.62), j1=(0.22, -0.9, 0.66), j2=(0.52, -0.58, 0.28), j3=(0.56, -0.42, 0.0), o1=(0.74, 0.02, 0.05))
KOPFF = [('haut', x.split()) for x in ('k0 k1 h1', 'k1 k2 b1 b2', 'k1 b2 h1', 'h1 b2 b3 t1', 'k2 k3 b1', 'k3 e1 b1', 'k3 n0 nw e1', 'e1 nw w2 e4', 'e4 w2 w1 e3', 'b3 e3 w1 o1', 't1 b3 o1',
                                       'n1 l0 m1 nw', 'nw m1 w2', 'l3 c0 j1 m1', 'c0 c1 j1', 'w2 m1 j2 w1', 'm1 j1 j2', 'w1 j2 j3 o1', 'j1 c1 j3 j2')] + \
        [('schatten', x.split()) for x in ('b1 e1 e2 b2', 'b2 e2 e3 b3')] + [('nase', 'n0 n1 nw'.split())] + [('lippe', x.split()) for x in ('l0 l1 m1', 'l1 l2 m1', 'l2 l3 m1')]


def maske(liste, leucht, ort, g, haut, iris, neige=0.0, dreh=0.0, form=None, lippe=None, schatten=None, schaedel=None, strich=None, pupille=False, augh=1.0):
    """Kopf mit Brauen, Lidern, Wangen, Nase, Mund und Kinn. g: halbe Kopfhöhe. form: Punkte überschreiben. Gibt eine Funktion Punkt -> Raum zurück."""
    k = dict(KOPF)
    k.update(form or {})
    m = lage(ort, (neige, dreh, 0), (g, g, g))
    schatten = schatten or misch(haut, '#2a1028', 0.45)
    farben = dict(haut=haut, schatten=schatten, lippe=lippe or schatten, nase=misch(haut, schatten, 0.55))
    gruppe = {}
    for art, q in KOPFF:
        v, f = gruppe.setdefault(art, ([], []))
        for s in (1, -1):
            i0 = len(v)
            v += [m @ V((k[x][0] * s, k[x][1], k[x][2])) for x in q]
            idx = [i0 + i for i in range(len(q))]
            f.append(idx if s > 0 else idx[::-1])
    for art, (v, f) in gruppe.items():
        o = Form(v, f, farben[art], weich=1)
        liste.append(gefalzt(o, 0.1))
    for s in (1, -1):
        e = [V((k[x][0] * s, k[x][1], k[x][2])) for x in ('e1', 'e4', 'e3', 'e2')]
        mi = sum(e, V((0, 0, 0))) / 4
        hoehle = Form([m @ (p + V((0, 0, -0.02))) for p in e], [[0, 1, 2, 3] if s > 0 else [3, 2, 1, 0]], '#1a0a14', weich=1)
        liste.append(hoehle)
        # Augapfel: Mandel mit Lidstrich
        ein = [mi.lerp(p, 0.84) for p in e]
        ein = [V((p.x, mi.y + (p.y - mi.y) * augh, p.z + 0.02)) for p in ein]
        vorn = mi + V((0, 0.01, 0.08))
        o = Form([m @ p for p in ein + [vorn]], [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]] if s > 0 else [[1, 0, 4], [2, 1, 4], [3, 2, 4], [0, 3, 4]], iris, weich=1)
        o.toene = [0.95, 1.1, 1.0, 0.8]
        leucht.append(o)
        if pupille:
            h = 0.1
            liste.append(huelle([m @ (vorn + V((0, h * 0.8, 0))), m @ (vorn + V((0, -h * 0.8, 0))), m @ (vorn + V((0.03, 0, 0.02))), m @ (vorn + V((-0.03, 0, 0.02))), m @ (vorn + V((0, 0, -0.04)))], '#180810'))
        if strich:  # Lid und Braue als Tuschestrich
            liste.append(stab([m @ (V((k[x][0] * s, k[x][1], k[x][2])) + V((0, 0.03, 0.03))) for x in ('b1', 'b2', 'b3')], [0.05 * g, 0.075 * g, 0.012 * g], strich, n=4))
    hk = [m @ V((k[x][0] * s, k[x][1], k[x][2] - 0.03)) for x in ('k0', 'h1', 't1', 'o1', 'j3') for s in (1, -1)]
    hk += [m @ V(p) for p in ((0, 0.8, -0.6), (0.5, 0.5, -0.62), (-0.5, 0.5, -0.62), (0, 0.1, -0.78), (0.36, -0.5, -0.42), (-0.36, -0.5, -0.42))]
    liste.append(huelle(hk, schaedel or haut, weich=20))
    return lambda x, y, z: m @ V((x, y, z))


# ---------- Glieder und Rüstteile ----------
def stelze(f, x, y, haut, schiene, kante, fuss, r=0.06, aus=0.04, knie=0.05, krallen=None, reif=True):
    """Bein im Ausfallschritt nach außen: Schenkel, Kniebuckel, gefaltete Beinschiene, Schuh. Wird gespiegelt gesetzt."""
    f.meta.update(beinX=x, beinY=y, beinSpiegel=True)
    k, a = V((aus * 0.7, -y * 0.47, knie)), V((aus, -y + 0.075, -0.015))
    f.b.append(fleisch([(0, 0.05, 0), (aus * 0.3, -y * 0.18, knie * 0.6), k, (aus * 0.95, -y * 0.66, 0.0), a], [r * 1.15, r * 1.25, r * 0.7, r * 0.85, r * 0.5], haut, n=7, achse=(1, 0, 0)))
    # Schiene: breiter Bug vorn am Schienbein, oben als Zacke über das Knie gezogen
    vor = V((0, 0, r * 0.62))
    f.b += band([k + V((0, r * 1.5, r * 0.75)), k + V((0, 0.0, r * 1.0)), k.lerp(a, 0.4) + vor * 1.35, a + vor * 1.1 + V((0, 0.01, 0))], [0.004, r * 1.05, r * 1.0, r * 0.72], schiene, kante, first=0.75, glanz=0.4)
    f.b += band([k + V((0, r * 1.05, r * 1.25)), k + V((0, 0.0, r * 1.75)), k + V((0, -r * 1.3, r * 1.3))], [0.003, r * 0.55, 0.002], kante, kante, first=0.6, glanz=0.7, rand=0)
    if reif:
        f.b.append(rohr([a + V((0, 0.045, 0)), a + V((0, 0.02, 0)), a + V((0, -0.005, 0))], [r * 0.62, r * 0.82, r * 0.7], kante, n=6, glanz=0.7))
    # Fuß: Rist mit Mittelfalz
    b = r * 1.05
    ax, az = a.x, a.z
    f.b.append(gefalzt(huelle([(ax - b * 0.8, -y, az - 0.055), (ax + b * 0.8, -y, az - 0.055), (ax - b * 1.05, -y, az + 0.07), (ax + b * 1.15, -y, az + 0.07), (ax + 0.012, -y, az + 0.2),
                               (ax, -y + 0.085, az - 0.045), (ax, -y + 0.1, az + 0.03), (ax + 0.004, -y + 0.05, az + 0.12)], fuss), 0.12))
    if not krallen:  # Goldkappe
        f.b.append(gefalzt(huelle([(ax - b * 0.75, -y + 0.002, az + 0.11), (ax + b * 0.85, -y + 0.002, az + 0.11), (ax + 0.012, -y + 0.002, az + 0.225), (ax + 0.006, -y + 0.07, az + 0.1)], kante, glanz=0.7), 0.14))
    if krallen:
        for q in (-1, 0, 1):
            f.b.append(zacke((ax + q * b * 0.7, -y + 0.022, az + 0.09 + 0.05 * (1 - abs(q))), (ax + q * b * 1.15, -y + 0.004, az + 0.2 + 0.05 * (1 - abs(q))), r * 0.32, krallen, n=4))


def schulter(ort, seite, r, lagen, c, kante, rueck=None, nu=6, hoch=1.0, weit=0.62, kipp=0.0, stufe=0.3, glanz=0.4, falt=0.012, zack=0.18, c2=None):
    """Sode: überlappende Faltbahnen, die von oben über die Schulter fallen, jede mit Goldsaum."""
    aus = []
    for k in range(lagen):
        rr = r * (0.93 + 0.045 * k)
        t0, t1 = 0.02 + stufe * k, 0.05 + stufe * (k + 1.35)

        def P(u, t, rr=rr, t0=t0, t1=t1):
            w = seite * (0.5 - u) * math.pi * 2 * weit * (0.75 + 0.25 * t)
            e = (t0 + (t1 - t0) * t) * math.pi * 0.5
            q = rr + r * 0.17 * t  # jede Bahn liegt mit dem Saum über der nächsten
            return V((seite * math.cos(w) * math.sin(e) * q, math.cos(e) * q * hoch, math.sin(w) * math.sin(e) * q))
        aus += raster(P, nu, 1, c if not c2 or k % 2 == 0 else c2, rueck, (0.001, falt), kante, zack, 0.012, saumbreite=0.16, glanz=glanz)
    aus.append(rohr([(0, r * 0.4, 0), (0, r * 0.9, 0), (0, r * 1.02, 0), (0, r * 1.12, 0)], [r * 0.12, r * 0.12, r * 0.2, r * 0.03], kante, n=6, glanz=0.8))  # Knauf hält die Bahnen
    return setz(aus, ort, (0, 0, kipp * seite))


def rosette(ort, r, c, c2, n=8, dreh=(0, 0, 0), tief=0.35):
    """Gefalteter Stern (Siegel, Schnalle)."""
    v, f, toene = [V((0, 0, r * tief))], [], []
    for i in range(n * 2):
        w = i / (n * 2) * TAU + math.pi / 2
        rr = r if i % 2 == 0 else r * 0.62
        v.append(V((math.cos(w) * rr, math.sin(w) * rr, 0 if i % 2 == 0 else r * tief * 0.25)))
    for i in range(n * 2):
        f.append([0, 1 + i, 1 + (i + 1) % (n * 2)])
        toene.append(1.14 if i % 2 else 0.86)
    o = Form(v, f, c, weich=1, glanz=0.7)
    o.toene = toene
    aus = [o, gefalzt(brocken(r * 0.3, c2, (0, 0, r * tief), n=8, rau=0.0, glanz=0.8), 0.15)]
    return setz(aus, ort, dreh)


def quaste(liste, a, lang, c, gold=GOLD):
    """Knoten mit Fransen."""
    a = V(a)
    liste.append(gefalzt(brocken(lang * 0.16, gold, a, n=8, rau=0.0, glanz=0.7), 0.12))
    liste += wehen(rohr([a - V((0, lang * 0.1, 0)), a - V((0, lang * 0.45, 0)), a - V((0, lang, 0))], [lang * 0.07, lang * 0.17, lang * 0.2], c, n=6, ton=(1.18, 0.8)), a, 0.4)


def klaue(liste, wurzel, vor, innen, c, g, nagel, kruemm=0.3, zahl=4, daumen=1, spreiz=1.3):
    hand(liste, wurzel, vor, innen, c, g=g, kruemm=kruemm, zahl=zahl, daumen=daumen, spreiz=spreiz, nagel=nagel)


# ---------- 1. Häuptling Grumbasch: der Kiefer ----------
def haeuptling():
    f = Figur(gross=1.45, schwung=0.5)
    H, HD, HH, HK = '#8e4c3e', '#5c3230', '#a25e4a', '#d2a58e'  # Haut der Orks, Gesicht hell wie Stein
    TUCH, LED, EISEN = '#c8382a', '#4e2a26', '#a88c88'
    f.r.append(kugel(0.13, HD, (0, 0.66, -0.01), (1.75, 0.85, 0.95), stufe=2))  # Becken, in dem die Schenkel drehen
    stelze(f, 0.16, 0.66, HD, EISEN, GOLD, LED, r=0.075, aus=0.05, knie=0.06, krallen=BEIN)
    # Leib: geduckt, die Brust hängt vor dem Becken
    f.r.append(fleisch([(0, 0.58, -0.03), (0, 0.7, -0.03), (0, 0.84, 0.0), (0, 1.0, 0.03), (0, 1.14, 0.03), (0, 1.26, 0.0), (0, 1.33, 0.02)],
                    [(0.13, 0.1), (0.2, 0.14), (0.2, 0.155), (0.3, 0.2), (0.35, 0.21), (0.22, 0.16), (0.1, 0.09)], H, n=10, achse=(1, 0, 0)))
    f.r.append(fleisch([(0, 1.18, 0.0), (0, 1.32, 0.1), (0, 1.42, 0.2)], [0.17, 0.15, 0.11], H, n=8))
    for s in (-1, 1):  # Brustplatten und Bauchfalten
        f.r.append(gefalzt(huelle([(s * 0.02, 1.13, 0.2), (s * 0.02, 0.97, 0.24), (s * 0.16, 0.93, 0.245), (s * 0.29, 1.02, 0.17), (s * 0.27, 1.16, 0.14), (s * 0.12, 1.05, 0.05)], HH), 0.06))
        for i in range(2):
            y = 0.88 - i * 0.085
            f.r.append(gefalzt(huelle([(s * 0.012, y + 0.035, 0.15), (s * 0.012, y - 0.035, 0.145), (s * 0.1, y - 0.028, 0.12), (s * 0.11, y + 0.03, 0.13), (s * 0.055, y, 0.185), (s * 0.05, y, 0.05)], H), 0.1))
    # Kopf: kleiner Schädel, Kiefer breiter als die Brust
    kopf = dict(k0=(0, 0.72, 0.0), k1=(0, 0.6, 0.55), k2=(0, 0.3, 0.9), k3=(0, 0.1, 0.84), b1=(0.15, 0.12, 0.96), b2=(0.46, 0.34, 0.9), b3=(0.84, 0.42, 0.4), h1=(0.46, 0.66, 0.35), t1=(0.78, 0.5, 0.1),
                n0=(0, -0.2, 1.36), n1=(0, -0.34, 1.0), nw=(0.34, -0.3, 0.96), e1=(0.2, 0.0, 0.74), e2=(0.44, 0.12, 0.72), e3=(0.7, 0.14, 0.46), e4=(0.46, -0.1, 0.7),
                w1=(0.94, -0.14, 0.56), w2=(0.58, -0.28, 0.84), l0=(0, -0.44, 1.02), l1=(0, -0.56, 0.98), l2=(0, -0.62, 1.56), l3=(0, -0.82, 1.74), m1=(0.96, -0.46, 1.1),
                c0=(0, -1.5, 1.92), c1=(0, -1.66, 0.7), j1=(0.92, -1.42, 1.56), j2=(1.58, -0.72, 0.8), j3=(1.12, -0.36, 0.0), o1=(0.96, 0.05, 0.05))
    k = maske(f.r, f.g, (0, 1.43, 0.27), 0.19, HK, '#ffd23a', neige=0.1, form=kopf, lippe='#5a2420', schatten='#8a5648', strich='#4a2622', schaedel=H)
    for s in (-1, 1):  # Hauer, untere Zähne, Ohren
        f.r.append(rohr([k(s * 0.62, -0.7, 1.2), k(s * 0.88, -0.2, 1.52), k(s * 1.16, 0.44, 1.46), k(s * 1.0, 1.25, 1.1)], [0.05, 0.05, 0.036, 0.002], BEIN, n=5, je=2, ton=(1.05, 0.92), glanz=0.3))
        f.r.append(rohr([k(s * 0.74, -0.45, 1.36), k(s * 0.84, -0.27, 1.48), k(s * 0.91, -0.12, 1.53)], [0.054, 0.062, 0.054], GOLD, n=6, glanz=0.9))
        for x in (0.14, 0.36):
            f.r.append(zacke(k(s * x, -0.72, 1.54 - x * 0.35), k(s * x, -0.32 + x * 0.1, 1.58 - x * 0.35), 0.025, BEIN))
        f.r += band([k(s * 0.86, 0.1, 0.1), k(s * 1.35, 0.32, -0.15), k(s * 2.05, 0.5, -0.5)], [0.035, 0.058, 0.001], HK, '#b8705a', quer=(0, 1, 0.3), first=0.4)
        f.r.append(rohr([k(s * 1.42, 0.12, -0.18), k(s * 1.45, -0.06, -0.16), k(s * 1.42, -0.18, -0.18)], [0.012, 0.02, 0.012], GOLD, n=5, glanz=0.9))
    for s in (-1, 1):  # Kriegsbemalung auf Wange und Kiefer
        f.r += band([k(s * 0.34, -0.14, 0.9), k(s * 0.56, -0.24, 0.92), k(s * 0.84, -0.2, 0.68)], [0.004, 0.018, 0.012], '#c8382a', first=0.15, rand=0)
        f.r += band([k(s * 0.5, -0.98, 1.44), k(s * 0.86, -0.94, 1.32), k(s * 1.26, -0.72, 1.0)], [0.004, 0.024, 0.004], '#b03028', first=0.12, rand=0)  # Narbenstrich am Kiefer
    # Zahnkette quer über die Brust
    kette = [(-0.27, 1.17, 0.13), (-0.12, 1.02, 0.26), (0.08, 0.92, 0.265), (0.24, 0.8, 0.14)]
    f.r.append(stab(glatt(kette, [1] * 4, 2)[0], 0.02, LED, n=4))
    for i, q in enumerate(glatt(kette, [1] * 4, 3)[0][1:-1]):
        f.r.append(zacke(q + V((0, -0.01, 0.015)), q + V((-0.02, -0.075 - 0.02 * (i % 2), 0.03)), 0.018, BEIN if i % 3 else GOLD))
    # Geflochtener Kinnbart mit Goldhülse, wächst unter dem Kiefer hervor
    bart = [rohr([k(0, -1.3, 1.5), k(0, -1.62, 1.78), k(0, -1.95, 1.84), k(0, -2.28, 1.8), k(0, -2.6, 1.84)], [0.075, 0.075, 0.062, 0.05, 0.034], '#5a2620', n=6, je=2, ring=0.13, ton=(1.14, 0.84)),
            rohr([k(0, -2.42, 1.8), k(0, -2.54, 1.83), k(0, -2.66, 1.86)], [0.04, 0.056, 0.042], GOLD, n=6, glanz=0.9)]
    bart += band([k(0, -2.6, 1.84), k(0, -2.85, 1.92), k(0, -3.25, 2.14)], [0.025, 0.055, 0.002], '#c8382a', ORANGE, first=0.5)
    f.r += wehen(bart, k(0, -1.3, 1.5), 0.25)
    # Federkamm vom Stirnreif bis in den Nacken
    f.r += raster(lambda u, t: k(math.sin((u - 0.5) * 3.5) * 0.92, 0.52 + 0.2 * (1 - t) - 0.05 * t, 0.12 + math.cos((u - 0.5) * 3.5) * 0.74), 8, 1, GOLD, BRONZE, 0.006, glanz=0.8)
    f.r += rosette(k(0, 0.56, 0.82), 0.045, GOLD, TUCH, 6)
    for reihe, zahl in ((0, 8), (1, 6), (-1, 6)):  # drei Reihen: von vorn eine Sonne, von der Seite ein Kamm
        for i in range(zahl):
            w = (1.15 + i * 0.31) if reihe == 0 else (1.3 + i * 0.36)
            a = k(reihe * 0.28, 0.42 + 0.3 * math.sin(w), 0.6 * math.cos(w) - 0.1)
            l = (0.36 + 0.14 * math.sin(i / (zahl - 1) * math.pi) + (0.06 if i > zahl - 4 else 0)) * (1 if reihe == 0 else 0.84)
            aus = reihe * (0.62 - 0.05 * i)
            r1, r2, r3 = (V((aus * g, math.sin(q), math.cos(q))) for g, q in ((0.7, w - 0.3), (1.0, w), (1.15, w + 0.14)))
            weg = [a, a + r1 * 0.5 * l, a + r2 * l, a + r3 * 1.22 * l]
            quer = V((1.3 * reihe, math.cos(w), -math.sin(w))) * (-1 if reihe > 0 else 1)  # beide Seiten zeigen außen Rot
            fa = (TUCH, '#e0621c')[i % 2] if reihe == 0 else ('#8e2430', TUCH)[i % 2]
            feder = band(weg[:3], [0.03, 0.062, 0.05], fa, '#f0a040', quer=quer, first=0.32, je=2)
            feder += band(weg[2:], [0.05, 0.001], '#f0e4c8', '#f0e4c8', quer=quer, first=0.32)
            f.r += wehen(feder, a, 0.4)
    # Gurt, Schädelschnalle, plissierter Schurz
    f.r.append(rohr([(0, 0.64, -0.03), (0, 0.7, -0.03), (0, 0.76, -0.025)], [(0.235, 0.16), (0.255, 0.18), (0.225, 0.16)], LED, n=10, achse=(1, 0, 0)))
    f.r += rosette((0, 0.7, 0.142), 0.08, GOLD, TUCH, 8)
    for s in (-1, 1):  # Trophäen am Gurt
        f.r += totenkopf((s * 0.165, 0.665, 0.125), 0.05, (0, s * 0.75, s * 0.1))
    f.r += wehen(raster(lambda u, t: V(((u - 0.5) * (0.2 + 0.07 * t), 0.66 - 0.36 * t, 0.165 + 0.05 * math.sin(t * 2.4))), 6, 5, TUCH, ORANGE, (0.008, 0.02), GOLD, 0.14, muster=wappen(['.dxxb.', '.xqpx.', '.qbdp.', '..qp..'], '#f0a040', j0=1)), [(-0.08, 0.66, 0.16), (0, 0.66, 0.16), (0.08, 0.66, 0.16)], 0.35)
    for s in (-1, 1):
        f.r += raster(lambda u, t, s=s: V((s * (0.278 + 0.08 * t) * math.cos((0.5 - u) * s * 1.9), 0.7 - 0.24 * t, -0.03 + (0.185 + 0.13 * t) * math.sin((0.5 - u) * s * 1.9))), 6, 1, EISEN, LED, 0.012, GOLD, 0.1, glanz=0.4)
    # Umhang
    maul = ['.b........d.', '.xb......dx.', '.qxbdxxbdxp.', '...xxxxxx...', '...XbxxdX...', '.d.qxxxxp.b.', '.x..xXXx..x.', '.xb.xXXx.dx.', '.qxxxxxxxxp.', '..qxxxxxxp..']  # Hauerfratze der Sippe
    f.r += wehen(raster(lambda u, t: V(((0.5 - u) * (0.5 + 0.22 * t) + 0.05 * t * t, 1.25 - 1.02 * t - 0.12 * abs(u - 0.5) * t, -0.2 - 0.14 * math.sin(t * 1.9) - 0.12 * t * t + 0.16 * (u - 0.5) ** 2)), 12, 12, '#a83026', '#e08a3a', (0.012, 0.035), GOLD, 0.1, saumbreite=0.07,
                        muster=wappen(maul, '#f0a040', '#5c1a24', 1, uebergang(['#a83026'] * 10 + ['#74202c'] * 2))), [(x, 1.24, -0.19) for x in (-0.25, -0.12, 0, 0.12, 0.25)], 0.6)
    f.r.append(rohr([(-0.3, 1.24, 0.0), (-0.16, 1.32, -0.13), (0.0, 1.34, -0.17), (0.16, 1.32, -0.13), (0.3, 1.24, 0.0)], [0.05, 0.075, 0.085, 0.075, 0.05], '#d8c4a4', n=6, je=2, ring=0.16, ton=(1.14, 0.84)))
    # Arme
    def pranke(l, s):
        l.append(gefalzt(brocken(0.15, H, (s * 0.03, -0.01, 0), (1.05, 1.0, 1.05), n=16, rau=0.06), 0.1))
        l.append(fleisch([(s * 0.05, 0.0, 0), (s * 0.13, -0.16, -0.02), (s * 0.17, -0.31, 0.0)], [0.12, 0.125, 0.075], H, n=7))
    links = []
    pranke(links, -1)
    links.append(fleisch([(-0.17, -0.27, 0.0), (-0.21, -0.4, 0.05), (-0.212, -0.61, 0.13)], [0.075, 0.115, 0.075], H, n=7))
    links.append(rohr([(-0.2, -0.38, 0.04), (-0.21, -0.45, 0.07), (-0.21, -0.55, 0.115)], [0.142, 0.146, 0.112], EISEN, n=8, glanz=0.5))
    links.append(rohr([(-0.21, -0.53, 0.105), (-0.211, -0.552, 0.114), (-0.212, -0.575, 0.122)], [0.106, 0.122, 0.098], GOLD, n=8, glanz=0.8))
    for i in range(4):
        w = i * 1.05 + 1.6
        links.append(zacke((-0.21 + math.cos(w) * 0.12, -0.45, 0.07 + math.sin(w) * 0.12), (-0.21 + math.cos(w) * 0.235, -0.42, 0.07 + math.sin(w) * 0.235), 0.03, BEIN))
    faust(links, (-0.215, -0.69, 0.15), 0.135, H, None, vor=(0, -1, 0.3), hoch=(-0.6, 0.2, 1), daumen=-1)
    links += schulter((-0.03, -0.02, 0), -1, 0.21, 3, EISEN, GOLD, LED, nu=8, weit=0.56, kipp=-0.25)
    for i in range(3):
        links += dorn((-0.1 - i * 0.05, 0.17 - i * 0.05, 0.0), (-0.16 - i * 0.12, 0.42 - i * 0.09, -0.03), 0.045, BEIN, BEIN, quer=(0, 0, 1), first=0.6)
    f.r += [o.um((-0.33, 1.14, 0.02)) for o in links]
    f.meta['arm'] = [0.33, 1.14, 0.02]
    a = f.a
    pranke(a, 1)
    p = V((0.29, -0.28, 0.33))
    ach = V((0.24, 1, 0.1)).normalized()
    w = griff(a, p, ach, (-0.5, -0.1, -0.8), 0.03, H, g=0.17, zahl=4)
    a.append(fleisch([(0.17, -0.29, 0.0), (0.21, -0.32, 0.12), w], [0.08, 0.115, 0.07], H, n=7))
    a.append(rohr([(0.195, -0.31, 0.08), (0.213, -0.318, 0.13), (0.23, -0.31, 0.18), (0.24, -0.305, 0.205)], [0.13, 0.142, 0.115, 0.1], LED, n=8, je=2))
    a.append(rohr([(0.226, -0.311, 0.17), (0.234, -0.308, 0.19), (0.243, -0.304, 0.21)], [0.112, 0.124, 0.1], GOLD, n=8, glanz=0.8))
    a += raster(lambda u, t: V((0.088, -0.02, -0.01)) + V((math.sin(u * TAU) * (0.115 + 0.08 * t) * (1 if u < 0.5 else 0.7), 0.155 - 0.1 * t, math.cos(u * TAU) * (0.1 + 0.08 * t))), 12, 1, '#d8c4a4', '#a88a70', 0.014, None, 0.35, zu=True)
    # Spaltaxt: ein gefalteter Halbmond
    a.append(stab([p - ach * 0.42, p, p + ach * 0.78], [0.022, 0.028, 0.026], '#6e4630', n=6))
    for t in (0.18, 0.24, 0.3):
        a.append(rohr([p + ach * t, p + ach * (t + 0.022), p + ach * (t + 0.044)], [0.03, 0.038, 0.03], TUCH, n=6))
    blattform = [(0.03, -0.09), (0.12, -0.12), (0.24, -0.3), (0.36, -0.16), (0.41, 0.03), (0.38, 0.2), (0.27, 0.36), (0.13, 0.14), (0.03, 0.1)]
    ax = klinge(blattform, [0.8, 0.6, 0.7, 0.74, 0.74, 0.74, 0.7, 0.6, 0.8], 0.075, EISEN, '#e0d4cc', mitte=(0.17, 0.02), kern=EISEN)
    ax += klinge([(-0.02, 0.07), (-0.14, 0.1), (-0.27, 0.02), (-0.14, -0.05), (-0.02, -0.07)], 0.6, 0.07, EISEN, '#e0d4cc')
    ax.append(rohr([(0, -0.12, 0), (0, -0.06, 0), (0, 0.07, 0), (0, 0.13, 0)], [0.036, 0.052, 0.052, 0.03], GOLD, n=6, glanz=0.8))
    ax += setz(rosette((0, 0, 0), 0.055, GOLD, TUCH, 6), (0.16, 0.02, 0.043)) + setz(rosette((0, 0, 0), 0.055, GOLD, TUCH, 6), (0.16, 0.02, -0.043), (0, math.pi, 0))
    a += setz(ax, p + ach * 0.62, (0.1, -0.5, -0.24))
    a += wehen(band([p + ach * 0.42, p + ach * 0.42 + V((0.1, -0.1, -0.08)), p + ach * 0.42 + V((0.12, -0.3, -0.12))], [0.02, 0.045, 0.001], TUCH, ORANGE, quer=(1, 0, 0.4), je=2), p + ach * 0.42, 0.8)
    return f


# ---------- 2. Kriegsfürst Morgax: die Schwingen ----------
def drachenork():
    f = Figur(gross=1.75, schwung=0.45)
    H, P, PD, K = '#b0664a', '#5a2a44', '#3c1e34', BRONZE
    HAUTV, HAUTR = '#c8321f', '#ee7a22'
    stelze(f, 0.14, 0.68, PD, P, GOLD, PD, r=0.062, aus=0.05, knie=0.06, krallen=BEIN)
    f.r.append(rohr([(0, 0.6, -0.01), (0, 0.72, -0.01), (0, 0.84, 0.0), (0, 0.98, 0.03), (0, 1.12, 0.02), (0, 1.22, 0.0), (0, 1.32, 0.05)],
                    [(0.11, 0.09), (0.14, 0.105), (0.115, 0.09), (0.19, 0.14), (0.25, 0.145), (0.14, 0.1), (0.075, 0.07)], P, n=8, achse=(1, 0, 0)))

    def bauch(u, t):  # Schuppenpanzer rundum
        w = (u - 0.5) * TAU
        y = 1.12 - 0.4 * t
        bx = 0.232 - 0.115 * max(0, t) ** 0.9 + 0.035 * math.sin(max(0, t - 0.72) * 5.5)
        return V((math.sin(w) * bx, y, 0.01 + math.cos(w) * (bx * 0.6 + 0.02)))
    f.r += schuppen(bauch, 14, 6, [P, '#6e3450'], 0.022, 1.7, spitz='#c87838', glanz=0.35)
    for s in (-1, 1):  # Brustplatte: große ruhige Falze
        v = [(0, 1.27, 0.1), (0, 1.13, 0.225), (0, 0.95, 0.19), (s * 0.12, 1.3, 0.07), (s * 0.13, 1.12, 0.215), (s * 0.13, 0.985, 0.165), (s * 0.27, 1.26, 0.03), (s * 0.275, 1.08, 0.1)]
        f.r += papier(v, [q if s > 0 else q[::-1] for q in ([0, 1, 4, 3], [1, 2, 5, 4], [3, 4, 7, 6], [4, 5, 7])], ['#74344e', P, '#74344e', P], PD, 0.02, [1.02, 0.86, 0.9, 0.78], glanz=0.5, randfarbe=GOLD)
        f.r.append(stab([(0, 0.945, 0.2), (s * 0.13, 0.98, 0.178), (s * 0.275, 1.075, 0.108)], [0.016, 0.013, 0.008], GOLD, n=4, glanz=0.8))
        f.r.append(stab([(s * 0.03, 1.275, 0.1), (s * 0.12, 1.305, 0.08), (s * 0.27, 1.265, 0.035)], 0.012, GOLD, n=4, glanz=0.8))
        f.r += band([(s * 0.03, 1.24, -0.14), (s * 0.24, 1.2, -0.1), (s * 0.24, 1.02, -0.09), (s * 0.03, 0.86, -0.13)], [0.05, 0.075, 0.06, 0.004], P, None, quer=(0, 1, 0), first=-0.2 * s)
    f.r.append(fleisch([(-0.24, 1.2, -0.01), (-0.1, 1.29, -0.03), (0.1, 1.29, -0.03), (0.24, 1.2, -0.01)], [0.07, 0.085, 0.085, 0.07], H, n=7))
    for i in range(6):  # Rückendornen
        f.r += dorn((0, 1.26 - i * 0.095, -0.085), (0, 1.33 - i * 0.1, -0.28 + abs(i - 2) * 0.02), 0.035, BEIN, '#b89a80', quer=(0, 1, 0.4), first=0.5)
    # Glutkern in der Brust
    f.g.append(gefalzt(kristall_k(0.042, 0.13, '#f0540c', (0, 1.09, 0.25), n=4), 0.3))
    f.r += rosette((0, 1.09, 0.215), 0.115, GOLD, GOLD, 8, tief=0.16)
    f.r += raster(lambda u, t: V((0, 1.33, 0.0)) + V((math.sin(u * TAU) * (0.075 + 0.17 * t), 0.02 - 0.075 * t + 0.03 * abs(math.sin(u * TAU)) * t, math.cos(u * TAU) * (0.075 + 0.085 * t))), 16, 1, HAUTV, HAUTR, (0.004, 0.016), GOLD, 0.35, zu=True, saumbreite=0.2)
    f.r.append(fleisch([(0, 1.24, 0.0), (0, 1.35, 0.05), (0, 1.45, 0.1)], [0.09, 0.075, 0.07], H, n=8))
    # Gesicht im Schlund des Drachenschädels
    form = dict(c0=(0, -1.12, 1.0), j1=(0.34, -1.02, 0.86), l2=(0, -0.63, 0.98), l3=(0, -0.74, 0.95), m1=(0.42, -0.5, 0.74), j2=(0.68, -0.62, 0.3), w1=(0.74, -0.14, 0.5), nw=(0.22, -0.31, 0.82))
    k = maske(f.r, f.g, (0, 1.44, 0.12), 0.14, H, '#ffb020', neige=0.05, form=form, lippe='#6a3028')
    for s in (-1, 1):
        f.r.append(rohr([k(s * 0.34, -0.62, 0.9), k(s * 0.46, -0.3, 1.14), k(s * 0.44, 0.02, 1.12)], [0.018, 0.015, 0.002], BEIN, n=5))
    # Schädel als Helm: Nasenrücken, Augenhöhlen, Oberkieferzähne
    B, BD = BEIN, '#b89a80'
    sch = []
    for s in (-1, 1):
        sch.append((
            [(0, 1.02, -0.1), (0, 0.98, 0.9), (0, 0.5, 1.95), (0, 0.18, 2.1), (s * 0.24, 0.42, 1.8), (s * 0.3, 0.12, 1.85), (s * 0.36, 0.82, 0.95), (s * 0.85, 0.75, 0.75), (s * 0.95, 0.45, 0.3),
             (s * 0.72, 0.35, 0.95), (s * 0.4, 0.2, 1.3), (s * 0.95, 0.65, -0.2), (s * 0.62, 0.12, 0.9), (s * 0.5, 0.95, 0.0), (s * 1.0, 0.0, 0.1)],
            [[0, 1, 6, 13], [1, 2, 4, 6], [2, 3, 5, 4], [13, 6, 7, 11], [7, 9, 8], [11, 7, 8], [6, 4, 10], [4, 5, 10], [9, 10, 12], [9, 12, 14, 8]], s))
    for v, fl, s in sch:
        fl = [q if s > 0 else q[::-1] for q in fl]
        f.r += papier([k(*p) for p in v], fl, B, BD, 0.012, [1.0, 1.06, 1.1, 0.96, 0.9, 0.92, 0.96, 0.9, 0.86, 0.9])
        f.g.append(gefalzt(huelle([k(s * 0.44, 0.5, 1.03), k(s * 0.7, 0.6, 0.83), k(s * 0.62, 0.44, 0.9), k(s * 0.55, 0.52, 0.8)], '#f0600c'), 0.2))
        f.r.append(huelle([k(s * 0.38, 0.76, 0.9), k(s * 0.8, 0.68, 0.72), k(s * 0.68, 0.36, 0.84), k(s * 0.42, 0.26, 1.1), k(s * 0.4, 0.5, 0.4)], '#2a1016'))
        for i, (x, z) in enumerate(((0.12, 2.04), (0.28, 1.82), (0.34, 1.58), (0.42, 1.34))):
            f.r.append(zacke(k(s * x, 0.17, z), k(s * x, -0.12 + i * 0.03, z + 0.04), 0.016, B))
        f.r.append(rohr([k(s * 0.55, 0.85, -0.1), k(s * 1.3, 1.25, -0.7), k(s * 1.95, 2.0, -1.0), k(s * 1.9, 2.9, -0.7), k(s * 1.45, 3.6, -0.2)], [0.055, 0.05, 0.04, 0.024, 0.001], '#8a6a5c', n=6, je=3, ring=0.09, ton=(1.12, 0.84)))
        f.r += dorn(k(s * 0.6, 0.55, 0.05), k(s * 1.75, 0.9, -0.7), 0.035, B, BD, quer=(0, 1, 0))
        f.r += dorn(k(s * 0.6, 0.2, 0.05), k(s * 1.45, 0.15, -0.6), 0.028, B, BD, quer=(0, 1, 0))
    for i in range(4):  # Zackenkamm
        f.r += dorn(k(0, 0.95 - i * 0.08, 0.5 - i * 0.42), k(0, 1.5 - i * 0.12, 0.1 - i * 0.55), 0.03, HAUTV, HAUTR, quer=(0, 0.4, 1), first=0.5)
    # Schwingen: Armknochen, vier Finger, dazwischen plissierte Haut mit Bogenkante
    for s in (-1, 1):
        wurzel, buge = V((s * 0.1, 1.12, -0.13)), V((s * 0.66, 1.8, -0.42))
        enden = [V((s * 1.3, 2.36, -0.44)), V((s * 1.72, 1.66, -0.62)), V((s * 1.42, 0.92, -0.62)), V((s * 0.9, 0.5, -0.5)), V((s * 0.18, 0.6, -0.3))]
        w = []  # die ganze Schwinge atmet gemeinsam
        w.append(rohr([wurzel, V((s * 0.4, 1.36, -0.36)), buge], [0.05, 0.042, 0.04], PD, n=5, je=2))
        w += dorn(buge, buge + V((s * -0.08, 0.26, 0.06)), 0.035, B, BD, quer=(1, 0, 0.2), first=0.6)
        for i, e in enumerate(enden[:4]):
            m = buge.lerp(e, 0.5) + V((s * 0.05, 0.05 - 0.01 * i, -0.05))
            w.append(rohr([buge, m, e], [0.034, 0.022, 0.003], PD, n=4, je=2))
        for i in range(4):
            a, b = enden[i], enden[i + 1]

            def feld(u, t, a=a, b=b, i=i, s=s):
                x = u if s < 0 else 1 - u  # von hinten gesehen nach rechts
                g0 = buge if i < 3 else buge.lerp(wurzel, x * 0.98)
                bogen = 1 - 0.3 * max(0, math.sin(x * math.pi)) ** 0.8
                e = a.lerp(b, x)
                p = g0.lerp(g0 + (e - g0) * bogen, 0.02 + 0.98 * t)
                return p + V((0, 0, -0.07 * math.sin(x * math.pi) * t))
            glut = ['#5e1826', '#7e1e26', '#a82822', '#d8401f', '#f07424']  # zum Rand hin züngelt die Glut
            w += raster(feld, 8, 5, glut, HAUTR, (0.002, 0.022), '#ffb848', 0.0, 0.01, ton=(1.12, 0.84), saumbreite=0.035, muster=uebergang(glut))
        ast = [wurzel, V((s * 0.25, 1.24, -0.27)), V((s * 0.4, 1.38, -0.36)), V((s * 0.54, 1.58, -0.4)), buge]
        f.r += wehen(w, ast, 0.5)
    # Schuppenschwanz
    schwanz = [(0, 0.76, -0.1), (0.04, 0.6, -0.34), (0.16, 0.36, -0.5), (0.4, 0.2, -0.52), (0.62, 0.26, -0.4), (0.68, 0.44, -0.3)]
    f.r += wehen([rohr(schwanz, [0.075, 0.065, 0.05, 0.038, 0.024, 0.01], P, n=6, je=3, ton=(1.14, 0.84))] + dorn((0.67, 0.4, -0.31), (0.62, 0.68, -0.22), 0.07, HAUTV, HAUTR, quer=(1, 0.2, 0.3)) +
                 [z for i in range(5) for z in dorn(V(schwanz[1]).lerp(V(schwanz[2]), i / 5) + V((0, 0.045, 0)), V(schwanz[1]).lerp(V(schwanz[2]), i / 5) + V((0, 0.13 - i * 0.008, -0.05)), 0.024, BEIN, '#b89a80', quer=(0, 0.3, 1), first=0.5)], schwanz[0], 0.45)
    # Gurt und Schurz
    f.r.append(rohr([(0, 0.68, -0.01), (0, 0.72, -0.01), (0, 0.77, -0.005)], [(0.16, 0.12), (0.175, 0.135), (0.15, 0.115)], '#3e2226', n=10, achse=(1, 0, 0)))
    f.r += rosette((0, 0.72, 0.125), 0.06, GOLD, HAUTV, 6)
    f.r += wehen(raster(lambda u, t: V(((u - 0.5) * (0.15 + 0.08 * t), 0.69 - 0.42 * t, 0.135 + 0.05 * math.sin(t * 2.4))), 6, 5, HAUTV, HAUTR, (0.006, 0.018), GOLD, 0.2,
                        muster=wappen(['..db..', '.dxxb.', '.qxxp.', '..qp..'], '#f8a83c', j0=1)), [(-0.07, 0.69, 0.13), (0, 0.69, 0.13), (0.07, 0.69, 0.13)], 0.35)
    for s in (-1, 1):
        f.r += schuppen(lambda u, t, s=s: V((s * (0.15 + 0.1 * t) * math.cos((0.5 - u) * s * 2.0), 0.72 - 0.26 * t, -0.01 + (0.12 + 0.13 * t) * math.sin((0.5 - u) * s * 2.0))), 4, 3, P, 0.02, 1.5, spitz=K, glanz=0.35, rueck=PD)

    def arm2(l, s):
        l += schulter((0, 0.0, 0), s, 0.145, 3, P, GOLD, HAUTV, nu=6, weit=0.55, kipp=-0.15)
        l += dorn((s * 0.03, 0.12, 0), (s * 0.12, 0.4, -0.08), 0.05, B, BD, quer=(0, 0, 1), first=0.6) + dorn((s * 0.1, 0.08, 0), (s * 0.27, 0.24, -0.06), 0.04, B, BD, quer=(0, 0, 1), first=0.6)
    links = []
    arm2(links, -1)
    links.append(fleisch([(0, 0, 0), (-0.09, -0.16, -0.02), (-0.13, -0.29, -0.01), (-0.2, -0.4, 0.1), (-0.25, -0.46, 0.2)], [0.065, 0.075, 0.05, 0.066, 0.036], H, n=7))
    links.append(rohr([(-0.155, -0.33, 0.035), (-0.2, -0.4, 0.1), (-0.24, -0.45, 0.18)], [0.066, 0.078, 0.052], P, n=6, glanz=0.4))
    links += dorn((-0.2, -0.38, 0.06), (-0.33, -0.3, -0.06), 0.035, B, BD, quer=(0, 1, 0))
    klaue(links, (-0.25, -0.46, 0.2), (-0.25, 0.0, 1), (0.35, 1, 0.1), H, 0.115, BEIN, kruemm=0.42, daumen=-1)
    f.r += [o.um((-0.25, 1.14, 0)) for o in links]
    f.meta['arm'] = [0.25, 1.14, 0.0]
    a = f.a
    arm2(a, 1)
    p, ach = V((0.2, -0.38, 0.24)), V((0.12, 1, 0.16)).normalized()
    w = griff(a, p, ach, (-0.4, -0.1, -0.9), 0.022, H, g=0.12, zahl=4, nagel=BEIN)
    a.append(fleisch([(0, 0, 0), (0.09, -0.16, -0.02), (0.14, -0.3, -0.01), (0.17, -0.35, 0.09), w], [0.065, 0.075, 0.05, 0.066, 0.036], H, n=7))
    a.append(rohr([(0.145, -0.315, 0.02), (0.17, -0.35, 0.09), (0.185, -0.365, 0.15)], [0.066, 0.078, 0.052], P, n=6, glanz=0.4))
    # Glefe mit Flammenklinge
    a.append(stab([p - ach * 0.62, p, p + ach * 0.5], [0.012, 0.021, 0.02], PD, n=6))
    a.append(gefalzt(kristall_k(0.03, 0.13, GOLD, p - ach * 0.64), 0.2))
    gl = klinge([(-0.03, 0), (-0.05, 0.12), (-0.13, 0.2), (-0.05, 0.28), (-0.03, 0.46), (0.05, 0.78), (0.1, 0.5), (0.2, 0.42), (0.11, 0.3), (0.13, 0.12), (0.04, 0.0)], [0.6, 0.55, 0.45, 0.4, 0.5, 0.62, 0.45, 0.45, 0.35, 0.6, 0.6], 0.07, '#a03a2c', '#e8c8a8', mitte=(0.03, 0.28))
    gl.append(rohr([(0, -0.08, 0), (0, -0.03, 0), (0, 0.03, 0)], [0.03, 0.045, 0.03], GOLD, n=6, glanz=0.8))
    a += setz(gl, p + ach * 0.52, (0.16, -0.25, -0.12), (1.35, 1.2, 1.2))
    rune = band([(0.04, 0.52, 0), (0.0, 0.38, 0), (0.07, 0.3, 0), (0.03, 0.1, 0)], [0.002, 0.02, 0.022, 0.002], '#f0640c', first=0.2, rand=0)
    f.ga += setz(rune, p + ach * 0.52 + V(f.meta['arm']) + V((0.012, 0, 0.05)), (0.16, -0.25, -0.12), (1.35, 1.2, 1.2))
    return f


# ---------- 3. Hrimla: der Eissturm auf der Schulter ----------
def frostriesin():
    f = Figur(gross=1.7, schwung=0.2)
    H, KL, KD, W, T = '#98bcec', '#4a86cc', '#365fa4', '#a6ceff', '#70b4f0'
    trippel(f, 0.085, 0.3, '#3f74ba', '#c4e8ff', '#2c5296', vor=0.13)
    m = f.r
    # Leib in S-Linie, Mieder aus Faltschuppen
    leib2 = [(0.0, 0.72, 0.0), (0.02, 0.8, -0.005), (0.015, 0.93, 0.0), (-0.005, 1.07, 0.025), (-0.01, 1.18, 0.02), (0.0, 1.25, 0.0), (0.0, 1.43, 0.03)]
    rad = [(0.14, 0.11), (0.145, 0.11), (0.085, 0.068), (0.125, 0.098), (0.135, 0.085), (0.05, 0.045), (0.03, 0.03)]
    m.append(fleisch(leib2, rad, H, n=8, achse=(1, 0, 0)))

    def mieder(u, t):
        q, r = glatt(leib2, rad, 8)
        y = 1.15 - 0.36 * max(-0.2, min(1.3, t))
        i = min(range(len(q)), key=lambda i: abs(q[i].y - y))
        j = min(len(q) - 1, i + 1)
        h = (y - q[i].y) / max(1e-6, q[j].y - q[i].y) if j > i else 0
        c, rr = q[i].lerp(q[j], max(-1, min(1, h))), r[i].lerp(r[j], max(-1, min(1, h)))
        w = u * TAU
        return V((c.x + math.sin(w) * rr[0] * 1.06, y, c.z + math.cos(w) * rr[1] * 1.06))
    m += raster(lambda u, t: mieder(u, t * 1.12), 20, 4, '#2c5296', None, (0.004, 0.008), T, 0.06, zu=True, saumbreite=0.08, glanz=0.4)
    for s in (-1, 1):
        m.append(gefalzt(huelle([(s * 0.015 - 0.01, 1.14, 0.09), (s * 0.02 - 0.01, 1.04, 0.11), (s * 0.115 - 0.01, 1.05, 0.085), (s * 0.13 - 0.01, 1.13, 0.05), (s * 0.064 - 0.01, 1.085, 0.142), (s * 0.06, 1.09, 0.0)], '#3a68b0', glanz=0.5), 0.1))
    f.g.append(gefalzt(kristall_k(0.02, 0.075, '#48c0f4', (-0.01, 1.155, 0.125), n=4), 0.3))
    # Rock: drei geschlossene Bahnen Plissee, hinten Schleppe, vorn für die Schuhspitzen gelüpft
    def rock(u, t, r0, r1, y0, y1, schlepp):
        w = u * TAU
        r = r0 + (r1 - r0) * max(0, t) ** 1.35
        c = math.cos(w)
        return V((math.sin(w) * r + 0.015 * (1 - t), y0 + (y1 - y0) * t + 0.035 * max(0, c) ** 3 * t * t, c * r * 0.88 - schlepp * t * t * max(0, -c)))
    eis = ['#2c5296', '#2c5296', KD, KD, KL, '#6aa8e4']
    kleid = raster(lambda u, t: rock(u, t, 0.13, 0.37, 0.8, 0.03, 0.34), 32, 6, eis, T, (0.006, 0.02), '#d4f0ff', 0.0, zu=True, saumbreite=0.035, muster=uebergang(eis))
    kleid += raster(lambda u, t: rock(u, t, 0.14, 0.29, 0.82, 0.36, 0.13), 24, 3, ['#3f74ba', '#3f74ba', KL], W, (0.006, 0.018), '#c4e8ff', 0.12, zu=True, saumbreite=0.06, muster=uebergang(['#3f74ba', '#3f74ba', KL]))
    kleid += raster(lambda u, t: rock(u, t, 0.147, 0.215, 0.84, 0.62, 0.03), 18, 1, '#5c9ae0', W, (0.006, 0.014), W, 0.16, zu=True, saumbreite=0.12)
    # Vorderbahn mit Schneestern
    stern = ['....db....', '....qp....', '....db....', '...dxxb...', '..dxXXxb..', '..qxXXxp..', '...qxxp...', '....qp....', '....db....', '....qp....']
    kleid += raster(lambda u, t: rock((u - 0.5) * (0.17 + 0.05 * t), t, 0.165, 0.375, 0.8, 0.12, 0) + V((0, 0, 0.012)), 10, 16, '#5f9fe4', W, (0.003, 0.008), '#c4e8ff', 0.06, saumbreite=0.05, ton=(1.06, 0.93), muster=wappen(stern, '#b4e2ff', '#2c5296', 3))
    taille = [V((math.sin(i / 10 * TAU) * 0.15, 0.82, math.cos(i / 10 * TAU) * 0.13)) for i in range(10)]
    m += wehen(kleid, taille, 0.4)
    m.append(rohr([(0.02, 0.8, 0), (0.02, 0.825, 0), (0.02, 0.85, 0)], [(0.148, 0.118), (0.158, 0.128), (0.142, 0.114)], '#8cccff', n=12, achse=(1, 0, 0), glanz=0.8, ton=(1.12, 0.88)))
    m += rosette((0.018, 0.83, 0.13), 0.06, '#8cccff', '#48c0f4', 6)
    for s in (-1, 1):  # Schärpenenden links und rechts der Vorderbahn
        m += wehen(band([(0.02 + s * 0.05, 0.83, 0.13), (0.02 + s * 0.13, 0.62, 0.2), (0.02 + s * 0.17, 0.42, 0.27), (0.02 + s * 0.24, 0.2, 0.34)], [0.014, 0.034, 0.038, 0.001], T, W, first=0.35, je=2), (0.02 + s * 0.05, 0.83, 0.13), 0.6)
    # Gesicht
    form = dict(n0=(0, -0.2, 1.0), nw=(0.11, -0.28, 0.79), c0=(0, -1.12, 0.8), c1=(0, -1.0, 0.36), j1=(0.15, -1.04, 0.7), j2=(0.46, -0.6, 0.3), w1=(0.68, -0.06, 0.42), w2=(0.34, -0.3, 0.66), m1=(0.2, -0.56, 0.68), b2=(0.42, 0.36, 0.72), b3=(0.74, 0.46, 0.3), e3=(0.64, 0.24, 0.38), l0=(0, -0.47, 0.87))
    k = maske(m, f.g, (0, 1.47, 0.06), 0.125, '#b8d4fa', '#28b8f0', neige=-0.04, form=form, lippe='#5a7cc0', schatten='#7c9ccc', strich='#3c5a94')
    # Haar: Strähnen nach hinten, eine lange nach vorn über die rechte Schulter
    haar = ['#dcecff', W, W, W, T, T]
    m += wehen(raster(lambda u, t: k((0.5 - u) * (1.3 + 1.2 * t), 0.95 - 5.6 * t - 0.6 * math.cos((u - 0.5) * 3) * t, -0.3 - 0.62 * min(1, max(0, t) * 6) ** 0.6 - 0.75 * math.sin(t * 1.7) + 1.1 * (u - 0.5) ** 2 * (1 - t)), 12, 6, haar, T, (0.005, 0.02), None, 0.1, muster=uebergang(haar)), [k(x, 0.4, -0.5) for x in (-0.6, 0, 0.6)], 0.45)
    m += band([k(-0.6, 0.72, 0.3), k(-0.84, 0.3, 0.14), k(-0.92, -0.9, -0.1), k(-1.05, -1.9, 0.0)], [0.03, 0.042, 0.034, 0.001], W, T, quer=(0, 0, 1), first=0.35, je=2)
    zopf = [k(0.75, 0.3, 0.2), k(0.95, -0.7, 0.35), (0.12, 1.26, 0.12), (0.105, 1.08, 0.17), (0.1, 0.9, 0.16), (0.12, 0.72, 0.2)]
    flechte = [rohr(zopf, [0.03, 0.036, 0.036, 0.034, 0.028, 0.012], W, n=5, je=3, ring=0.16, ton=(1.08, 0.86))]
    flechte.append(rohr([(0.112, 0.8, 0.178), (0.117, 0.76, 0.188), (0.12, 0.72, 0.2)], [0.024, 0.032, 0.022], '#7cc8f0', n=6, glanz=0.8))
    m += wehen(flechte + dorn((0.12, 0.73, 0.2), (0.13, 0.58, 0.22), 0.032, W, T), zopf[:3], 0.18)
    # Stirnreif und Krone aus Eisnadeln
    m += raster(lambda u, t: k(math.sin((u - 0.5) * 4) * 0.8, 0.62 + 0.2 * (1 - t) - 0.12 * math.cos((u - 0.5) * 4), 0.05 + math.cos((u - 0.5) * 4) * 0.72), 10, 1, '#8fd0f4', T, 0.006, glanz=0.8)
    for i in range(9):
        w = (i - 4) * 0.4
        l = 0.3 - 0.045 * abs(i - 4) + (0.05 if i % 2 == 0 else -0.05)
        a = k(math.sin(w) * 0.72, 0.72, 0.05 + math.cos(w) * 0.6)
        (f.g if i == 4 else m).append(splitter(a, a + V((math.sin(w) * l * 0.55, l, -0.06 + math.cos(w) * 0.03)), 0.026, '#a0dcff' if i % 2 else '#7cc4f8', n=5))
    # Fellkragen als Faltfächer
    m += raster(lambda u, t: V((0, 1.24, 0)) + V((math.sin(u * TAU) * (0.075 + 0.12 * t), 0.05 - 0.05 * t + 0.05 * max(0, -math.cos(u * TAU)) * t, math.cos(u * TAU) * (0.06 + 0.085 * t))), 18, 1, W, T, 0.012, T, 0.2, zu=True)
    # Der Eissturm: Kristalle brechen aus der linken Schulter
    o = V((-0.16, 1.2, -0.06))
    # drei Fächer hintereinander: auch von der Seite eine Woge aus Eis
    for i, (w, l, r, z) in enumerate(((84, 0.62, 0.075, -0.75), (102, 0.86, 0.09, -0.8), (124, 0.96, 0.1, -0.85), (148, 0.82, 0.09, -0.8), (174, 0.6, 0.075, -0.75),
                                      (96, 0.82, 0.085, -0.3), (113, 1.18, 0.125, -0.26), (131, 1.0, 0.11, -0.2), (149, 1.04, 0.11, -0.28), (168, 0.76, 0.09, -0.2), (190, 0.58, 0.07, -0.2),
                                      (143, 0.56, 0.075, 0.3), (163, 0.6, 0.08, 0.36), (184, 0.44, 0.06, 0.3), (108, 0.42, 0.055, 0.08), (218, 0.36, 0.05, -0.1))):
        d = V((math.cos(math.radians(w)), math.sin(math.radians(w)), z)).normalized()
        q = o + d * 0.03
        m.append(splitter(q, o + d * l, r, ('#74b8f4', '#a4dcff', '#4c90e0')[i % 3], n=6, platt=0.85, glanz=0.95, stark=0.3))
    for w, l, z in ((118, 0.62, 0.02), (150, 0.55, 0.05), (90, 0.4, 0.0)):
        d = V((math.cos(math.radians(w)), math.sin(math.radians(w)), z + 0.22)).normalized()
        f.g.append(splitter(o + d * 0.1, o + d * l, 0.03, '#48c0f4', n=4))
    for x, y, l in ((-0.42, 1.24, 0.2), (-0.58, 1.2, 0.3), (-0.7, 1.26, 0.18), (-0.34, 1.12, 0.16)):  # Eiszapfen
        m.append(splitter((x, y, -0.12), (x - 0.01, y - l, -0.12), 0.024, '#94d0fc', n=4))
    # linker Arm: ausgestreckt, die Hand befiehlt
    links = [fleisch([(0, 0, 0), (-0.1, -0.2, -0.01), (-0.16, -0.32, 0.02), (-0.25, -0.38, 0.14), (-0.33, -0.36, 0.26)], [0.042, 0.042, 0.03, 0.036, 0.02], H, n=6)]
    links.append(rohr([(-0.2, -0.35, 0.08), (-0.25, -0.38, 0.14), (-0.31, -0.37, 0.225)], [0.036, 0.044, 0.034], '#8fd0f4', n=6, glanz=0.8))
    hand(links, (-0.33, -0.36, 0.26), (-0.4, 0.2, 1), (0.2, 1, 0), H, g=0.09, kruemm=0.2, zahl=4, daumen=-1, spreiz=1.3, nagel='#e8f8ff')
    links += raster(lambda u, t: V((-0.035, 0.02, 0)) + V((math.sin(u * TAU) * (0.05 + 0.05 * t), 0.02 - 0.15 * t, math.cos(u * TAU) * (0.05 + 0.05 * t))), 12, 1, '#3a68b0', W, 0.01, T, 0.2, zu=True, saumbreite=0.16)
    m += [x.um((-0.16, 1.2, 0)) for x in links]
    f.g.append(gefalzt(kristall_k(0.05, 0.17, '#48c0f4', (-0.56, 1.03, 0.4), (0.2, 0, 0.2), n=6), 0.3))
    for i in range(4):
        w = i * 1.57
        f.g.append(splitter((-0.56 + math.cos(w) * 0.09, 1.0, 0.4 + math.sin(w) * 0.09), (-0.56 + math.cos(w) * 0.12, 1.1, 0.4 + math.sin(w) * 0.12), 0.014, '#48c0f4', n=4))
    # rechter Arm mit Eislanze
    f.meta['arm'] = [0.16, 1.2, 0.0]
    a = f.a
    p, ach = V((0.24, -0.42, 0.2)), V((0.1, 1, 0.06)).normalized()
    w = griff(a, p, ach, (-0.6, 0.2, -0.7), 0.018, H, g=0.09, zahl=4, nagel='#e8f8ff')
    a.append(fleisch([(0, 0, 0), (0.1, -0.18, -0.03), (0.16, -0.33, -0.01), (0.2, -0.38, 0.08), w], [0.042, 0.042, 0.03, 0.036, 0.02], H, n=6))
    a.append(rohr([(0.17, -0.345, 0.02), (0.195, -0.375, 0.07), (0.21, -0.39, 0.12)], [0.034, 0.044, 0.034], '#8fd0f4', n=6, glanz=0.8))
    a += raster(lambda u, t: V((0.04, 0.02, 0)) + V((math.sin(u * TAU) * (0.05 + 0.05 * t) * (1 if u < 0.5 else 0.8), 0.02 - 0.15 * t, math.cos(u * TAU) * (0.05 + 0.035 * t))), 12, 1, '#3a68b0', W, 0.01, T, 0.2, zu=True, saumbreite=0.16)
    a.append(rohr([p - ach * 0.74, p - ach * 0.3, p, p + ach * 0.5, p + ach * 0.82], [0.004, 0.016, 0.017, 0.016, 0.02], '#a4d0f8', n=5, je=2, glanz=0.8))
    sp = p + ach * 0.8
    a.append(splitter(sp - ach * 0.04, sp + ach * 0.5, 0.075, '#7cc0f8', n=6, glanz=0.95, bauch=0.3))
    for s in (-1, 1):
        a.append(splitter(sp, sp + V((s * 0.17, 0.17, 0)), 0.034, '#94d0fc', n=5))
        a.append(splitter(sp, sp + V((s * 0.12, -0.12, 0)), 0.026, '#7fbcf0', n=5))
    f.ga.append(splitter(sp + ach * 0.02 + V((0.16, 1.2, 0.06)), sp + ach * 0.32 + V((0.16, 1.2, 0.06)), 0.026, '#48c0f4', n=4))
    a += wehen(band([sp - ach * 0.08, sp + V((0.08, -0.2, -0.06)), sp + V((0.06, -0.38, -0.02)), sp + V((0.14, -0.56, -0.1))], [0.012, 0.035, 0.03, 0.001], KL, W, je=2), sp - ach * 0.08, 0.9)
    return f


# ---------- 4. Sturmtitan Aeron: der Hammer ----------
def titan():
    f = Figur(gross=1.7, schwung=0.32)
    P, PD, B, BD, H = '#dcd8f0', '#a8a2d0', '#4c58a8', '#353c7c', '#8e9ad4'
    BL = '#e8a020'
    f.r.append(kugel(0.13, BD, (0, 0.69, 0), (1.6, 0.85, 1.0), stufe=2))  # Becken: die Schenkel drehen in seiner Pfanne
    for s in (-1, 1):  # Schulterpfanne: gepolsterter Kragen vom Hals bis unter die Schulterbahnen
        f.r.append(rohr([(s * 0.08, 1.27, -0.01), (s * 0.18, 1.265, -0.01), (s * 0.27, 1.23, 0), (s * 0.35, 1.2, 0)], [0.085, 0.118, 0.14, 0.13], B, n=8, je=2))
    stelze(f, 0.152, 0.7, BD, P, GOLD, B, r=0.075, aus=0.05, knie=0.05)
    m = f.r
    m.append(rohr([(0, 0.62, 0), (0, 0.74, 0), (0, 0.88, 0.0), (0, 1.04, 0.03), (0, 1.2, 0.02), (0, 1.3, 0.0), (0, 1.4, 0.03)],
                  [(0.13, 0.1), (0.18, 0.13), (0.15, 0.115), (0.24, 0.145), (0.28, 0.13), (0.16, 0.12), (0.07, 0.07)], B, n=8, achse=(1, 0, 0)))
    # Brustpanzer: große ruhige Falze, Goldkante
    for s in (-1, 1):
        v = [(0, 1.27, 0.13), (0, 1.08, 0.27), (0, 0.88, 0.17), (s * 0.13, 1.31, 0.12), (s * 0.17, 1.12, 0.25), (s * 0.12, 0.9, 0.15), (s * 0.315, 1.25, 0.09), (s * 0.31, 1.06, 0.15), (s * 0.2, 0.94, 0.09)]
        fl = [[0, 1, 4, 3], [1, 2, 5, 4], [3, 4, 7, 6], [4, 5, 8, 7]]
        m += papier(v, [q if s > 0 else q[::-1] for q in fl], P, PD, 0.02, [1.08, 0.9, 0.96, 0.84], glanz=0.6, randfarbe=GOLD)
        m.append(stab([(0, 1.275, 0.14), (s * 0.13, 1.315, 0.13), (s * 0.315, 1.255, 0.1)], 0.014, GOLD, n=4, glanz=0.8))
        m.append(stab([(0, 0.875, 0.18), (s * 0.12, 0.895, 0.15), (s * 0.2, 0.935, 0.09)], 0.014, GOLD, n=4, glanz=0.8))
        m.append(stab([(s * 0.045, 1.09, 0.262), (s * 0.17, 1.12, 0.26), (s * 0.31, 1.065, 0.16)], [0.004, 0.012, 0.004], GOLD, n=4, glanz=0.8))
    f.g.append(gefalzt(kristall_k(0.055, 0.2, BL, (0, 1.09, 0.275), n=4), 0.3))
    # Kusazuri: hängende Panzerbahnen
    m.append(rohr([(0, 0.77, 0), (0, 0.81, 0), (0, 0.86, 0)], [(0.245, 0.195), (0.262, 0.212), (0.2, 0.155)], '#40315c', n=10, achse=(1, 0, 0)))
    m += rosette((0, 0.81, 0.205), 0.07, GOLD, BL, 8)
    for i in range(9):  # neun Bahnen rundum, jede zweite liegt über den Nachbarn
        w = (i - 4) * TAU / 9
        for j in range(3):
            def Q(u, t, w=w, j=j, i=i):
                a2 = w + (u - 0.5) * 0.76
                r = 0.225 + 0.031 * j + 0.062 * t + 0.012 * (i % 2)
                return V((math.sin(a2) * r * 1.1, 0.79 - 0.095 * j - 0.115 * t, math.cos(a2) * r * 0.88))
            m += raster(Q, 2, 1, (P, B, P)[j], BD, 0.008, GOLD, 0.0, 0.01, saumbreite=0.22, glanz=0.4)
    # Kopf
    form = dict(c0=(0, -0.96, 0.86), j1=(0.36, -0.9, 0.72), j2=(0.64, -0.6, 0.3), b2=(0.42, 0.32, 0.8), b3=(0.74, 0.44, 0.38), b1=(0.13, 0.12, 0.9), nw=(0.2, -0.32, 0.8), n0=(0, -0.26, 1.12))
    k = maske(m, f.g, (0, 1.5, 0.07), 0.135, H, '#f0b030', neige=0.03, form=form, lippe='#5a62a0', strich=P, schaedel=BD)
    # Wolkenbart in Locken aus gefalzten Bahnen
    bart = []
    for i, (x, l, b) in enumerate(((-0.16, 0.42, 0.05), (0.16, 0.44, 0.05), (0, 0.42, 0.058), (-0.34, 0.4, 0.05), (0.34, 0.37, 0.05), (-0.58, 0.28, 0.04), (0.58, 0.3, 0.04), (-0.74, 0.18, 0.03), (0.74, 0.19, 0.03))):
        a0 = k(x, -0.62 + 0.25 * abs(x), 0.86 - 0.5 * abs(x))
        s = 1 if x > 0 else -1 if x < 0 else 0.4
        vor = 0.018 if i == 2 else 0.0
        bart += band([a0, a0 + V((s * 0.02, -l * 0.35, 0.07 + vor)), a0 + V((s * 0.05, -l * 0.75, 0.06 + vor)), a0 + V((s * 0.02 + 0.03, -l, 0.12 + vor))], [b * 0.7, b, b * 0.75, 0.001], ('#f4f0ff', '#dcd6f4')[i < 2], PD, first=0.5, je=2)
    for s in (-1, 1):  # Schnurrbart
        bart += band([k(s * 0.05, -0.4, 0.98), k(s * 0.5, -0.5, 0.95), k(s * 0.95, -0.95, 0.8), k(s * 1.25, -0.7, 0.7)], [0.016, 0.026, 0.02, 0.001], '#f4f0ff', PD, quer=(0, 1, 0), first=0.5, je=2)
    m += wehen(bart, [k(x, -0.6, 0.8) for x in (-0.6, -0.3, 0, 0.3, 0.6)], 0.25)
    for s in (-1, 1):
        # Helmflügel (Fukigaeshi) und Nackenschutz
        m += raster(lambda u, t, s=s: k(s * (0.72 + 0.6 * (u if s > 0 else 1 - u)), 0.7 - 0.9 * t + 0.35 * (u if s > 0 else 1 - u), 0.35 - 0.45 * (u if s > 0 else 1 - u)), 2, 1, P, GOLD, 0.006, GOLD, 0.0, 0.012, saumbreite=0.18, glanz=0.5)
    m += raster(lambda u, t: k(math.sin((u - 0.5) * 6.0) * (0.72 + 0.02 * t), 1.12 - 0.55 * t, -0.06 + math.cos((u - 0.5) * 6.0) * (0.74 + 0.04 * t) if t > 0 else 0), 12, 1, B, BD, 0.008, GOLD, 0.0, 0.012, saumbreite=0.25)
    m.append(gefalzt(huelle([k(math.sin(i / 8 * TAU) * r, y, -0.06 + math.cos(i / 8 * TAU) * r) for r, y in ((0.74, 1.1), (0.45, 1.42), (0.1, 1.55)) for i in range(8)], P, glanz=0.6), 0.14))
    for j in range(3):
        m += raster(lambda u, t, j=j: k(math.sin(math.pi + (0.5 - u) * -3.6) * (0.8 + 0.12 * j + 0.2 * t), 0.5 - 0.42 * j - 0.55 * t, -0.08 + math.cos(math.pi + (0.5 - u) * -3.6) * (0.8 + 0.12 * j + 0.2 * t)), 8, 1, (P, B, P)[j], BD, 0.007, GOLD, 0, 0.01, saumbreite=0.25)
    # Stirnzier: Blitzgeweih
    for s in (-1, 1):
        weg = [k(s * 0.1, 0.98, 0.72), k(s * 0.7, 1.5, 0.62), k(s * 0.62, 1.95, 0.55), k(s * 1.35, 2.6, 0.45), k(s * 1.3, 3.5, 0.3)]
        m.append(rohr(weg, [(0.035, 0.03), (0.062, 0.042), (0.054, 0.04), (0.046, 0.034), (0.001, 0.001)], '#ffc840', n=4, achse=(1, -s * 0.6, 0), ton=(1.12, 0.86), glanz=0.9))
    f.g.append(gefalzt(kristall_k(0.032, 0.12, BL, k(0, 1.08, 0.78), n=4), 0.3))
    # Umhang
    m.append(rohr([(-0.25, 1.25, -0.06), (-0.12, 1.31, -0.13), (0.12, 1.31, -0.13), (0.25, 1.25, -0.06)], [0.03, 0.042, 0.042, 0.03], GOLD, n=6, je=2, glanz=0.7))
    blitz = ['.....dxxxp....', '....dxxxp.....', '...dxxxp......', '...xxxxxxp....', '.....dxxp.....', '....dxxp......', '....xxp.......', '....xp........', '....p.........']
    wolke = uebergang([B] * 10 + ['#6c78c8', '#a8a2d0'])
    m += wehen(raster(lambda u, t: V(((0.5 - u) * (0.46 + 0.34 * t) - 0.08 * t * t, 1.3 - 1.16 * t - 0.1 * abs(u - 0.5) * t, -0.14 - 0.24 * math.sin(t * 1.8) - 0.16 * t * t + 0.35 * (u - 0.5) ** 2)), 14, 12, B, '#e4b04a', (0.012, 0.034), GOLD, 0.08, saumbreite=0.06, muster=wappen(blitz, '#ffc840', None, 1, wolke)), [(x, 1.29, -0.14) for x in (-0.22, -0.11, 0, 0.11, 0.22)], 0.6)

    def arm2(l, s):
        l += schulter((s * 0.02, -0.02, 0), s, 0.24, 3, P, GOLD, B, nu=8, weit=0.56, kipp=-0.2, c2=B, glanz=0.5)
        l.append(fleisch([(-s * 0.13, 0.0, 0), (0, 0.02, 0), (s * 0.09, -0.18, -0.01), (s * 0.13, -0.32, 0.0)], [0.08, 0.125, 0.1, 0.062], H, n=7))
    links = []
    arm2(links, -1)
    links.append(fleisch([(-0.13, -0.3, 0.0), (-0.17, -0.42, 0.05), (-0.185, -0.6, 0.128)], [0.062, 0.09, 0.06], H, n=7))
    links.append(rohr([(-0.145, -0.34, 0.01), (-0.165, -0.43, 0.055), (-0.18, -0.54, 0.105)], [0.085, 0.105, 0.085], P, n=8, glanz=0.6))
    links.append(rohr([(-0.176, -0.52, 0.095), (-0.18, -0.545, 0.108), (-0.183, -0.57, 0.12)], [0.09, 0.1, 0.085], GOLD, n=8, glanz=0.8))
    faust(links, (-0.19, -0.68, 0.16), 0.12, H, None, vor=(0, -1, 0.4), hoch=(-0.6, 0.2, 1), daumen=-1)
    m += [o.um((-0.36, 1.2, 0)) for o in links]
    # Hammerarm: Kopf hoch über der Schulter
    f.meta['arm'] = [0.36, 1.2, 0.0]
    a = f.a
    arm2(a, 1)
    p, ach = V((0.3, -0.28, 0.28)), V((0.2, 1, 0.04)).normalized()
    w = griff(a, p, ach, (-0.5, -0.1, -0.8), 0.034, H, g=0.15, zahl=4)
    a.append(fleisch([(0.13, -0.3, 0.0), (0.19, -0.33, 0.1), w], [0.064, 0.092, 0.055], H, n=7))
    a.append(rohr([(0.155, -0.31, 0.04), (0.2, -0.325, 0.12), (0.235, -0.31, 0.18)], [0.088, 0.105, 0.08], P, n=8, glanz=0.6))
    a.append(rohr([p - ach * 0.5, p - ach * 0.2, p, p + ach * 0.4, p + ach * 0.72], [0.026, 0.032, 0.034, 0.034, 0.036], '#6e4a60', n=6, je=2))
    a.append(gefalzt(kristall_k(0.05, 0.16, GOLD, p - ach * 0.54), 0.2))
    ha, hg = hammerkopf(P, PD, BL)
    lg = (0.05, -0.45, -0.2)
    o = p + ach * 0.92
    gr = (1.16, 1.16, 1.16)
    a += setz(ha, o, lg, gr)
    f.ga += setz(hg, o + V(f.meta['arm']), lg, gr)
    quaste(a, p - ach * 0.56 + V((0, -0.05, 0)), 0.14, B)
    return f


def hammerkopf(P, PD, BL):
    """Kissenquader aus Papier: vier Seiten mit eingefaltetem Kreuz, zwei Schlagflächen mit Pyramide, Goldbänder."""
    B, HO, T = 0.4, 0.25, 0.24  # halbe Länge, Höhe, Tiefe
    a, g = [], []

    def ring8(x, h, t, b=0.3):
        return [(x, h, t * (1 - b)), (x, h * (1 - b), t), (x, -h * (1 - b), t), (x, -h, t * (1 - b)), (x, -h, -t * (1 - b)), (x, -h * (1 - b), -t), (x, h * (1 - b), -t), (x, h, -t * (1 - b))]
    prof = [(-B, 0.8), (-B + 0.05, 1.0), (-0.15, 1.0), (-0.08, 0.84), (0.08, 0.84), (0.15, 1.0), (B - 0.05, 1.0), (B, 0.8)]
    farb = [GOLD, P, PD, '#4c58a8', PD, P, GOLD]
    for i in range(7):
        r0, r1 = ring8(prof[i][0], HO * prof[i][1], T * prof[i][1]), ring8(prof[i + 1][0], HO * prof[i + 1][1], T * prof[i + 1][1])
        v, f2, to = r0 + r1, [], []
        for k in range(8):
            l = (k + 1) % 8
            if farb[i] == P and k % 2:  # große Seiten: Kreuzfalz nach innen
                q = [V(v[z]) for z in (k, l, l + 8, k + 8)]
                mi = sum(q, V((0, 0, 0))) / 4
                nr = V((0, mi.y, mi.z)).normalized()
                z = len(v)
                v.append(mi - nr * 0.035)
                f2 += [[k, l, z], [l, l + 8, z], [l + 8, k + 8, z], [k + 8, k, z]]
                to += [0.92, 1.06, 1.12, 0.86]
            else:
                f2.append([k, l, l + 8, k + 8])
                to.append(1.0)
        o = Form(v, f2, farb[i], weich=1, glanz=0.7)
        if sum((_newell([V(v[z]) for z in q]).dot(V((0, *(sum((V(v[z]) for z in q), V((0, 0, 0))) / len(q)).yz))) for q in f2), 0) < 0:
            o.f = [q[::-1] for q in o.f]
        o.toene = to
        a.append(o)
    for s in (-1, 1):  # Schlagflächen
        r = ring8(s * B, HO * 0.8, T * 0.8)
        r2 = ring8(s * (B + 0.045), HO * 0.52, T * 0.52)
        v = r + r2 + [(s * (B + 0.02), 0, 0)]
        f2 = [[k, (k + 1) % 8, (k + 1) % 8 + 8, k + 8] for k in range(8)] + [[k + 8, (k + 1) % 8 + 8, 16] for k in range(8)]
        if _newell([V(v[z]) for z in f2[0]]).x * s < 0:
            f2 = [q[::-1] for q in f2]
        a.append(gefalzt(Form(v, f2, P, glanz=0.7), 0.16))
        g.append(gefalzt(kristall_k(0.06, 0.12, BL, (s * (B + 0.03), 0, 0), (0, 0, math.pi / 2), n=4), 0.3))
        # Lichtrauten auf den Breitseiten
        for sz in (-1, 1):
            g.append(gefalzt(huelle([(s * 0.25 + x, y, sz * z) for x, y, z in ((0, 0.12, T - 0.03), (0, -0.12, T - 0.03), (0.055, 0, T - 0.03), (-0.055, 0, T - 0.03), (0, 0, T + 0.005))], BL, weich=1), 0.3))
    a.append(gefalzt(dreh_profil([(0.085, 0.0), (0.07, 0.03), (0.035, 0.05), (0.05, 0.08), (0.003, 0.17)], 6, GOLD, glanz=0.8), 0.16).um((0, HO * 0.82, 0)))
    a.append(rohr([(0, -HO - 0.06, 0), (0, -HO + 0.02, 0), (0, -HO + 0.08, 0)], [0.06, 0.08, 0.06], GOLD, n=6, glanz=0.8))
    return a, g


# ---------- 5. Nachtkönigin Vyrr: die Mondsichel ----------
def koenigin():
    f = Figur(gross=1.45, schwung=0.18)
    N, L, M, R, H = '#3f2a68', '#6c3a94', '#a8489c', '#e088c8', '#dcc8dc'
    trippel(f, 0.085, 0.28, L, GOLD, N, vor=0.17)
    m = f.r
    le = [(0.0, 0.7, 0.0), (0.02, 0.78, 0.0), (0.012, 0.9, 0.005), (-0.004, 1.02, 0.03), (-0.008, 1.11, 0.02), (0, 1.17, 0.0), (0, 1.3, 0.03)]
    ra = [(0.1, 0.09), (0.115, 0.09), (0.062, 0.052), (0.098, 0.08), (0.108, 0.068), (0.045, 0.04), (0.03, 0.03)]
    m.append(rohr(le[:5], ra[:5], L, n=8, je=2, achse=(1, 0, 0)))
    m.append(fleisch(le[3:], [(0.09, 0.07), (0.1, 0.062), (0.04, 0.036), (0.027, 0.027)], H, n=8, achse=(1, 0, 0)))
    for s in (-1, 1):
        m.append(gefalzt(huelle([(s * 0.008, 1.06, 0.075), (s * 0.012, 0.96, 0.09), (s * 0.085, 0.97, 0.07), (s * 0.106, 1.07, 0.04), (s * 0.055, 1.02, 0.118), (s * 0.05, 1.02, 0.0)], '#8a4a9e'), 0.12))
    for s in (1, -1):  # gekreuzte Kragenbahnen (Eri), links über rechts
        o = 0.006 if s < 0 else 0
        m += band([(s * 0.05, 1.16, -0.02), (s * 0.075, 1.12, 0.055), (s * 0.035, 1.0, 0.118 + o), (-s * 0.035, 0.9, 0.09 + o), (-s * 0.055, 0.84, 0.08 + o)], [0.02, 0.028, 0.03, 0.028, 0.02], M, R, quer=[(1, s * 0.3, -0.5 * s), (1, s * 0.4, -0.3 * s), (1, s * 0.5, 0), (1, s * 0.5, 0), (1, 0, 0)], first=0.25, je=2)
    m += rosette((0, 0.965, 0.128), 0.026, GOLD, '#ffe49a', 6)
    # Robe: Sternplissee, darüber vier Blütenblätter mit umgeschlagenem Rand
    def rock(u, t, r0, r1, y0, y1, sch=0.0, w0=0.0, wb=1.0):
        w = (w0 + u * wb) * TAU
        r = r0 + (r1 - r0) * (0.25 * t + 0.75 * max(0, t) ** 2.2)
        return V((math.sin(w) * r + 0.02 * (1 - t), y0 + (y1 - y0) * t + 0.035 * max(0, math.cos(w)) ** 3 * t ** 4, math.cos(w) * r * 0.9 - sch * t ** 2 * max(0, -math.cos(w))))
    nacht = ['#34225a', N, N, '#54307e', L, '#8a3e9a', M]
    kleid = raster(lambda u, t: rock(u, t, 0.1, 0.4, 0.79, 0.02, 0.22), 32, 7, nacht, M, (0.005, 0.024), GOLD, 0.0, zu=True, saumbreite=0.045, muster=uebergang(nacht))

    def sterne(i, j):  # Rautensterne im Überwurf
        return wappen(['.db.', '.qp.'], '#ffc860', None, 2 if (i // 4) % 2 else 1)(i % 4, j) if j < 5 else None
    kleid += raster(lambda u, t: rock(u, 0.6 * t, 0.112, 0.43, 0.8, 0.02, 0.22) + V((math.sin(u * TAU), 0, math.cos(u * TAU))) * (0.012 + 0.02 * t), 24, 6, [L, L, L, '#7e429e'], R, (0.004, 0.02), R, 0.3, zu=True, saumbreite=0.07, muster=sterne)
    m += wehen(kleid, [V((0.02 + math.sin(i / 10 * TAU) * 0.11, 0.8, math.cos(i / 10 * TAU) * 0.1)) for i in range(10)], 0.4)
    # Obi mit großer Schleife im Rücken
    m.append(rohr([(0.02, 0.76, 0), (0.02, 0.79, 0), (0.016, 0.85, 0), (0.013, 0.89, 0.004)], [(0.118, 0.096), (0.13, 0.106), (0.106, 0.088), (0.078, 0.066)], M, n=12, achse=(1, 0, 0), ton=(1.1, 0.9)))
    m.append(rohr([(0.018, 0.812, 0), (0.018, 0.824, 0), (0.017, 0.838, 0)], [(0.12, 0.1), (0.128, 0.108), (0.114, 0.096)], GOLD, n=12, achse=(1, 0, 0), glanz=0.8))
    for s in (-1, 1):
        m += raster(lambda u, t, s=s: V((0.02 + s * (0.02 + 0.2 * (u if s < 0 else 1 - u)), 0.84 + (0.03 + 0.12 * (u if s < 0 else 1 - u)) * (1 - 2 * t), -0.1 - 0.05 * math.sin(math.pi * t) - 0.03 * (u if s < 0 else 1 - u))), 3, 4, M, R, 0.006, None, ton=(1.12, 0.88))
        m += wehen(band([(0.02, 0.82, -0.11), (0.02 + s * 0.06, 0.62, -0.26), (0.02 + s * 0.11, 0.36, -0.4), (0.02 + s * 0.13, 0.26, -0.5)], [0.025, 0.05, 0.06, 0.002], M, R, quer=(-1, 0, 0), first=0.3, je=2), (0.02, 0.82, -0.11), 0.7)
    m.append(gefalzt(brocken(0.04, GOLD, (0.02, 0.84, -0.125), n=10, rau=0.05, glanz=0.8), 0.15))
    m += rosette((0.018, 0.825, 0.108), 0.045, GOLD, M, 8)
    m += wehen(band([(0.02, 0.8, 0.115), (0.02, 0.56, 0.22), (0.03, 0.32, 0.33), (0.02, 0.12, 0.45)], [0.018, 0.034, 0.05, 0.001], M, R, first=0.3, je=2), (0.02, 0.8, 0.115), 0.55)
    # Gesicht
    form = dict(n0=(0, -0.22, 0.98), nw=(0.1, -0.29, 0.78), c0=(0, -1.16, 0.78), c1=(0, -1.0, 0.36), j1=(0.13, -1.06, 0.68), j2=(0.44, -0.62, 0.3), w1=(0.68, -0.02, 0.42), w2=(0.33, -0.3, 0.66), m1=(0.2, -0.55, 0.68),
                b1=(0.12, 0.16, 0.82), b2=(0.4, 0.38, 0.74), b3=(0.78, 0.6, 0.3), e3=(0.68, 0.32, 0.36), e2=(0.4, 0.2, 0.62), l0=(0, -0.46, 0.88), l2=(0, -0.64, 0.85))
    k = maske(m, f.g, (0, 1.36, 0.065), 0.122, '#ecdcec', '#ff5ae0', neige=-0.06, form=form, lippe='#a02468', schatten='#9a6aa8', strich='#40204c', schaedel='#40204c')
    # Haar: glatter Rabenflügel
    HA, HR = '#46285e', '#8a4a9c'
    for s in (-1, 1):
        m += wehen(band([k(s * 0.05, 1.0, 0.35), k(s * 0.7, 0.72, 0.3), k(s * 0.92, 0.0, 0.05), k(s * 0.9, -0.9, -0.2), k(s * 1.05, -2.0, -0.3)], [0.03, 0.045, 0.042, 0.034, 0.001], HA, HR, quer=(0, 0, -s), first=0.35, je=2), [k(s * 0.05, 1.0, 0.35), k(s * 0.7, 0.72, 0.3), k(s * 0.92, 0.0, 0.05)], 0.25)
    m += wehen(raster(lambda u, t: k((0.5 - u) * (1.35 + 0.7 * t), 0.95 - 3.6 * t, -0.3 - 0.6 * min(1, max(0, t) * 4) ** 0.6 - 0.35 * math.sin(t * 1.7) + 1.1 * (u - 0.5) ** 2 * (1 - t)), 8, 5, HA, HR, (0.006, 0.014), None, 0.16, muster=uebergang([HA, HA, HA, HA, '#6a3a80'])), [k(x, 0.5, -0.5) for x in (-0.5, 0, 0.5)], 0.22)
    # Mondsichel: riesiger geschliffener Bogen hinter dem Haupt, vierkantig im Schnitt, die Spitzen neigen sich nach vorn
    mi, R0, n = V((0, 1.68, -0.26)), 0.52, 20

    def bogen_(t):
        w = math.radians(-248 + 316 * t)
        q = math.sin(max(0, min(1, t)) * math.pi)
        return V((math.cos(w), math.sin(w), 0)), 0.2 * q ** 0.8 + 0.004, 0.115 * q ** 0.7 + 0.004, V((0, 0, 0.5 * (2 * abs(t - 0.5)) ** 2.4))
    v, fl, fa = [], [], []
    for i in range(n + 1):
        d, b, dick, vor = bogen_(i / n)
        o = mi + vor
        v += [o + d * (R0 + 0.02), o + d * (R0 - b * 0.4) + V((0, 0, dick)), o + d * (R0 - b), o + d * (R0 - b * 0.4) - V((0, 0, dick))]
    for i in range(n):
        for j in range(4):
            a0, b0 = i * 4 + j, i * 4 + (j + 1) % 4
            fl.append([a0, a0 + 4, b0 + 4, b0])
            fa.append((GOLD, '#6a3c98', '#532e80', BRONZE)[j])
    if _newell([v[z] for z in fl[0]]).z < 0:
        fl = [q[::-1] for q in fl]
    for farb in dict.fromkeys(fa):
        m.append(gefalzt(Form(v, [q for q, z in zip(fl, fa) if z == farb], farb, glanz=0.8), 0.2))
    for i in range(1, 14):  # Sterne auf der Emaille
        d, b, dick, vor = bogen_(0.12 + 0.76 * i / 14)
        m += rosette(mi + vor + d * (R0 - b * 0.68) + V((0, 0, dick * 0.53 + 0.004)), 0.017 + 0.013 * (i % 2), '#ffe49a', '#ffe49a', 4, dreh=(d.y * 0.8, -d.x * 0.8, 0), tief=0.2)[:1]
    for s in (-1, 1):  # Halterung
        m.append(stab([(s * 0.03, 1.05, -0.03), (s * 0.05, 1.13, -0.13), (s * 0.05, 1.22, -0.2)], [0.014, 0.018, 0.012], GOLD, n=4, glanz=0.8))
    for i in range(9):  # Strahlen an der Sichel
        d, b, dick, vor = bogen_(0.5 + (i - 4) * 0.105)
        m += dorn(mi + vor + d * (R0 + 0.01), mi + vor + d * (R0 + 0.13 + 0.05 * (i % 2)), 0.028, R, M, quer=(0, 0, 1) if i % 2 else (-d.y, d.x, 0))
    # Mond im Bogen und Sterntropfen
    f.g.append(gefalzt(brocken(0.085, '#d848c0', k(0, 2.9, -0.6), n=22, rau=0.02), 0.35))
    for s in (-1, 1):
        m += dorn(k(s * 0.3, 0.95, 0.4), k(s * 0.75, 1.95, 0.2), 0.03, GOLD, BRONZE, quer=(1, -s * 0.4, 0), glanz=0.8)
        m += dorn(k(s * 0.6, 0.85, 0.2), k(s * 1.35, 1.45, -0.05), 0.026, GOLD, BRONZE, quer=(1, -s, 0), glanz=0.8)
    m += dorn(k(0, 0.92, 0.55), k(0, 2.15, 0.4), 0.034, GOLD, BRONZE, glanz=0.8)
    f.g.append(gefalzt(kristall_k(0.022, 0.075, '#e850d0', k(0, 1.0, 0.72), n=4), 0.3))
    # Kragenfächer
    m += raster(lambda u, t: V((0, 1.14, -0.05)) + V((math.sin((0.5 - u) * 3.3) * (0.06 + 0.3 * t), math.cos((0.5 - u) * 3.3) * (0.03 + 0.17 * t) + 0.02, -0.03 - 0.06 * t + 0.09 * abs(math.sin((0.5 - u) * 3.3)) * t)), 16, 2, [M, L], R, (0.003, 0.016), GOLD, 0.12, saumbreite=0.1)

    def aermel(s):
        """Furisode: weiter Ärmel, der bis zum Boden fällt."""
        aus = [rohr([(0, 0, 0), (s * 0.1, -0.12, 0.0), (s * 0.17, -0.24, 0.05), (s * 0.24, -0.3, 0.16)], [0.045, 0.055, 0.06, 0.06], L, n=7, je=2, ton=(1.0, 1.0), weich=33)]
        # Tuchbahn: Oberkante längs des Unterarms, Unterkante weit unten

        def P(u, t):
            x = u if s > 0 else 1 - u
            o2 = V((s * 0.09, -0.12, 0.0)).lerp(V((s * 0.28, -0.32, 0.2)), x)
            un = V((s * 0.3, -0.82, -0.2)).lerp(V((s * 0.52, -0.92, 0.12)), x)
            return o2.lerp(un, t) + V((s * 0.07 * math.sin(t * math.pi), 0, -0.03 * math.sin(t * math.pi)))
        lagen = ['#54307e', L, L, '#8a3e9a', M, M, '#c05aac']
        aus += wehen(raster(P, 8, 7, lagen, R, (0.004, 0.022), GOLD, 0.06, saumbreite=0.06, muster=wappen(['...db...', '..dxxb..', '..qxxp..', '...qp...'], '#ffc860', None, 2, uebergang(lagen))), [P(x, 0) for x in (0, 0.25, 0.5, 0.75, 1)], 0.5)
        aus.append(rohr([(s * 0.19, -0.26, 0.09), (s * 0.235, -0.293, 0.15), (s * 0.262, -0.312, 0.196)], [0.05, 0.05, 0.036], N, n=8))  # Futter: der Ärmel ist innen nicht leer
        # Stulpe: gefächerter Trichter am Handgelenk
        a0, b0 = V((s * 0.205, -0.272, 0.115)), V((s * 0.262, -0.312, 0.2))
        d = (b0 - a0).normalized()
        q = d.cross(V((0, 1, 0))).normalized()
        h = q.cross(d)
        aus += raster(lambda u, t: a0.lerp(b0, t) + (q * math.sin(u * TAU) + h * math.cos(u * TAU)) * (0.057 + 0.03 * t * t), 14, 1, M, R, (0.001, 0.008), GOLD, 0.12, zu=True, saumbreite=0.3)
        aus.append(rohr([a0 - d * 0.012, a0 + d * 0.004, a0 + d * 0.02], [0.058, 0.068, 0.06], GOLD, n=8, glanz=0.8))
        return aus
    links = aermel(-1)
    links.append(rohr([(-0.22, -0.29, 0.14), (-0.29, -0.31, 0.24)], [0.026, 0.017], H, n=6))
    hand(links, (-0.29, -0.31, 0.24), (-0.35, 0.3, 1), (0.3, 1, -0.2), H, g=0.075, kruemm=0.28, zahl=4, daumen=-1, spreiz=1.3, nagel='#a02468')
    m += [o.um((-0.11, 1.1, 0)) for o in links]
    f.g += [gefalzt(kristall_k(0.034, 0.12, '#e850d0', (-0.45, 0.94, 0.33), n=5), 0.3)]
    f.meta['arm'] = [0.11, 1.1, 0.0]
    a = f.a
    a += aermel(1)
    p, ach = V((0.36, -0.31, 0.28)), V((0.24, 1, 0.07)).normalized()
    w = griff(a, p, ach, (-0.6, 0.0, -0.7), 0.015, H, g=0.075, zahl=4, nagel='#a02468')
    a.append(rohr([(0.22, -0.29, 0.14), w], [0.026, 0.017], H, n=6))
    a.append(stab([p - ach * 0.6, p, p + ach * 0.5], [0.01, 0.015, 0.016], '#5a3450', n=6))
    kz = p + ach * 0.7
    for s in (-1, 1):
        a += band([p + ach * 0.44, p + ach * 0.54 + V((s * 0.12, 0, 0)), p + ach * 0.72 + V((s * 0.15, 0, 0)), p + ach * 0.92 + V((s * 0.05, 0, 0))], [0.012, 0.028, 0.026, 0.001], GOLD, BRONZE, quer=[(s * 0.3, 1, 0), (-s, 1, 0), (-1, 0.1, 0), (-1, -s, 0)] if s < 0 else [(0.3, 1, 0), (-1, 1, 0), (-1, 0.1, 0), (-1, -1, 0)], first=0.3, je=2, glanz=0.8)
    f.ga.append(gefalzt(kristall_k(0.075, 0.24, '#c838ec', kz + V(f.meta['arm']), n=6), 0.35))
    quaste(a, p + ach * 0.44 + V((0.03, -0.03, 0.02)), 0.12, M)
    return f


# ---------- 6. Der Namenlose: das Auge ----------
def namenlos():
    f = Figur(gross=1.75, schwung=0.25)
    S, SH, L, M, R = '#5a4696', '#7658b0', '#8a40a4', '#c04a98', '#f490bc'
    stelze(f, 0.15, 0.84, S, SH, M, S, r=0.052, aus=0.09, knie=0.12, krallen='#c8a0c0', reif=False)
    m = f.r
    m.append(rohr([(0, 0.78, 0.0), (0, 0.9, -0.01), (0, 1.03, -0.02), (0, 1.18, -0.01), (0, 1.3, -0.02), (0, 1.44, -0.04)], [(0.12, 0.09), (0.15, 0.11), (0.1, 0.08), (0.21, 0.14), (0.25, 0.13), (0.1, 0.1)], S, n=8, je=2, achse=(1, 0, 0)))
    for i in range(4):  # Rippenfalten
        for s in (-1, 1):
            y = 1.25 - i * 0.075
            m += band([(s * 0.015, y - 0.02, 0.14 - i * 0.012), (s * (0.13 - i * 0.012), y + 0.012, 0.115 - i * 0.012), (s * (0.21 - i * 0.03), y + 0.05, 0.02)], [0.012, 0.022, 0.001], SH, M, quer=(0, 1, 0), first=0.5)
    # Augapfel und Iris
    o = V((0, 1.74, -0.06))
    R0 = 0.42
    m.append(gefalzt(huelle([o + V((math.sin(a2) * math.cos(b2) * R0, math.sin(b2) * R0, -abs(math.cos(a2) * math.cos(b2)) * R0 * 0.95)) for b2 in (-1.2, -0.7, -0.2, 0.3, 0.8, 1.25) for a2 in (-1.57, -0.9, -0.3, 0.3, 0.9, 1.57)], S), 0.1))
    n = 16
    zone = [(0.0, 0.0, 0.0), (0.12, 0.3, 0), (0.24, 0.27, 1), (0.33, 0.2, 2), (0.4, 0.1, 3)]
    farb = ['#f0ac38', '#e060b8', '#a82cd0', '#7a2ab0']
    for q in range(1, 4):
        r0, z0 = zone[q][:2]
        r1, z1 = zone[q + 1][:2]
        v, fl, to = [], [], []
        for i in range(n):
            w = i / n * TAU
            z2 = 0.5 / n * TAU * (q % 2)
            v += [o + V((math.cos(w + z2) * r0, math.sin(w + z2) * r0, z0 + 0.03)), o + V((math.cos(w + 0.5 / n * TAU - z2) * r1, math.sin(w + 0.5 / n * TAU - z2) * r1, z1 + 0.03))]
        for i in range(n):
            a0, a1, b0, b1 = 2 * i, 2 * i + 1, 2 * ((i + 1) % n), 2 * ((i + 1) % n) + 1
            fl += [[a0, a1, b0], [a1, b1, b0]] if q % 2 == 0 else [[a0, a1, b1], [a0, b1, b0]]
            to += [1.15, 0.8]
        x = Form(v, fl, farb[q - 1], weich=1)
        x.toene = to
        f.g.append(x)
    m.append(gefalzt(huelle([o + V((math.cos(i / n * TAU) * 0.155, math.sin(i / n * TAU) * 0.155, 0.315)) for i in range(n)] + [o + V((0, 0, 0.2))], '#2a0c30'), 0.05))  # dunkler Grund: kein Loch hinter der Pupille
    # Schlitzpupille, scharf gefalzt
    pz = o + V((0, 0, 0.36))
    m.append(gefalzt(huelle([pz + V(q) for q in ((0, 0.24, -0.02), (0, -0.24, -0.02), (0.055, 0.02, 0.0), (-0.055, 0.02, 0.0), (0, 0.02, 0.03), (0, 0, -0.04))], '#220a2c', glanz=0.8), 0.4))
    f.g.append(gefalzt(huelle([o + V((-0.15, 0.17, 0.345)), o + V((-0.1, 0.2, 0.34)), o + V((-0.08, 0.14, 0.365)), o + V((-0.13, 0.11, 0.36)), o + V((-0.11, 0.15, 0.3))], '#ffffff'), 0.0))

    m += schuppen(lambda u, t: o + V((-math.sin((u - 0.5) * 3.4) * math.sin(0.15 + 2.6 * t), math.cos(0.15 + 2.6 * t), -math.cos((u - 0.5) * 3.4) * math.sin(0.15 + 2.6 * t))) * R0, 9, 8, [SH, L], 0.03, 1.8, spitz=M)

    # Lider: vier Ringe überlappender Faltblätter, wie eine aufgehende Blüte
    def lid(anz, r0, r1, z0, z1, breit, c, rueck, versatz=0.0, oben=1.0, spitz=1.0):
        aus = []
        for i in range(anz):
            w = (i + versatz) / anz * TAU
            d, q = V((math.cos(w), math.sin(w), 0)), V((-math.sin(w), math.cos(w), 0))
            y = math.sin(w)
            l = 1 + (0.5 * max(0, y) ** 2 + 0.12 * abs(math.cos(w))) * oben
            a0, b0 = o + d * r0 + V((0, 0, z0)), o + d * (r0 + (r1 - r0) * l) + V((0, 0, z1))
            mi = a0.lerp(b0, 0.45) + V((0, 0, 0.05))
            aus += band([a0, mi, b0 + d * 0.0], [breit * 0.75, breit, 0.002], c, rueck, quer=q, first=-0.3)
        return aus
    m += lid(12, 0.36, 0.6, 0.12, -0.14, 0.12, L, M, 0.0, 1.0)
    m += lid(12, 0.375, 0.52, 0.16, 0.06, 0.1, M, R, 0.5, 0.5)
    # dunkler Tränenrand schließt die Lücke zwischen Iris und Lidern
    m += raster(lambda u, t: o + V((math.sin(u * TAU) * (0.36 + 0.13 * t), math.cos(u * TAU) * (0.36 + 0.13 * t), 0.15 - 0.12 * t)), 16, 1, '#3a1440', None, 0.0, zu=True, rand=0)[:1]
    # Oberlid und Unterlid als schwere gefaltete Hauben: der böse Blick
    def ober(u, t):
        x = (u - 0.5) * 2
        w = x * 1.32
        innen = V((math.sin(w) * 0.42, 0.19 + 0.13 * abs(x), math.cos(w) * 0.32 + 0.06))
        aussen = V((math.sin(w) * 0.43, 0.42 * math.cos(w * 0.72), math.cos(w) * 0.12))
        return o + aussen.lerp(innen, t) + V((0, 0.05, 0.1)) * math.sin(t * math.pi)
    m += raster(ober, 10, 3, [L, SH, SH], M, (0.006, 0.014), M, 0.0, 0.02, saumbreite=0.18)

    def unter(u, t):  # Sichel, an den Enden schmal
        w = math.radians(178 + 184 * u)
        q = math.sin(math.pi * min(1, max(0, u))) ** 0.6 if 0 < u < 1 else 0
        r = 0.392 - 0.03 * q + (0.05 + 0.12 * q) * (1 - t)
        return o + V((math.cos(w) * r, math.sin(w) * r, 0.1 + 0.1 * t + 0.09 * q * math.sin(t * math.pi * 0.8)))
    m += raster(lambda u, t: unter(1 - u, t), 14, 3, [L, SH, SH], M, (0.004, 0.012), M, 0.0, 0.02, saumbreite=0.18)
    # Krone aus Hörnern, nach oben greifend
    for s in (-1, 1):
        m.append(rohr([o + V((s * 0.3, 0.26, -0.1)), o + V((s * 0.56, 0.42, -0.2)), o + V((s * 0.66, 0.68, -0.18)), o + V((s * 0.5, 0.92, -0.06))], [0.075, 0.06, 0.04, 0.001], '#8a5a86', n=6, je=3, ring=0.1, ton=(1.12, 0.84)))
        m.append(rohr([o + V((s * 0.36, -0.02, -0.14)), o + V((s * 0.68, 0.0, -0.26)), o + V((s * 0.9, 0.16, -0.24))], [0.06, 0.042, 0.001], '#8a5a86', n=5, je=3, ring=0.1, ton=(1.12, 0.84)))
        # Mantelschwingen
        glut = [S, S, L, L, M, '#e8609c', '#f8a070']
        m += wehen(raster(lambda u, t, s=s: V((s * (0.13 + 0.62 * t * (0.55 + 0.45 * (u if s < 0 else 1 - u)) + 0.02), 1.36 - 0.98 * t + 0.2 * t * (u if s < 0 else 1 - u), -0.115 - 0.3 * math.sin(t * 1.6) * (0.4 + 0.6 * (1 - (u if s < 0 else 1 - u))))), 8, 7, glut, R, (0.006, 0.03), None, 0.2, muster=uebergang(glut)), [(s * 0.15, 1.36, -0.1), (s * 0.22, 1.25, -0.14)], 0.7)
    auge = ['.....db.....', '....dxxb....', '...dxXXxb...', '...qxXXxp...', '....qxxp....', '.....qp.....']  # das Mal des Auges
    m += wehen(raster(lambda u, t: V(((0.5 - u) * (0.36 + 0.3 * t) + 0.08 * t * t, 1.4 - 1.3 * t, -0.14 - 0.34 * math.sin(t * 1.7) - 0.12 * t * t)), 12, 14, S, M, (0.01, 0.032), None, 0.12,
                      muster=wappen(auge, M, '#f0ac38', 4, uebergang([S] * 11 + [L, M, '#e8609c']))), [(x, 1.4, -0.15) for x in (-0.16, -0.08, 0, 0.08, 0.16)], 0.6)
    m += raster(lambda u, t: V((0, 1.36, -0.02)) + V((math.sin(u * TAU) * (0.1 + 0.2 * t), 0.08 - 0.12 * t, math.cos(u * TAU) * (0.1 + 0.1 * t))), 18, 1, L, R, 0.016, M, 0.3, zu=True, saumbreite=0.2)
    m += raster(lambda u, t: V(((u - 0.5) * (0.2 - 0.04 * t), 0.88 - (0.5 - 0.5 * abs(u - 0.5)) * t, 0.11 + 0.05 * math.sin(t * 2.5))), 6, 2, L, R, (0.006, 0.016), M, 0.2)
    f.g.append(gefalzt(kristall_k(0.03, 0.11, '#e050ff', (0, 0.93, 0.13), n=4), 0.3))
    m += rosette((0, 0.93, 0.1), 0.075, M, L, 6, tief=0.2)

    for i in range(8):  # Hüftblätter verdecken den Beinansatz
        w = (i + 0.5) / 8 * TAU
        d = V((math.sin(w), 0, math.cos(w) * 0.8))
        m += band([d * 0.11 + V((0, 0.95, 0)), d * 0.2 + V((0, 0.84, 0)), d * 0.235 + V((0, 0.62 - 0.05 * (i % 2), 0))], [0.03, 0.068, 0.002], L if i % 2 else M, R, quer=(math.cos(w), 0, -math.sin(w)), first=0.3, je=2)

    def langarm(l, s):
        l.append(rohr([(0, 0.02, 0), (s * 0.13, -0.22, -0.04), (s * 0.21, -0.42, -0.02), (s * 0.24, -0.58, 0.09), (s * 0.26, -0.74, 0.2)], [0.055, 0.05, 0.034, 0.046, 0.026], S, n=6, je=2))
        l += dorn((s * 0.2, -0.4, -0.02), (s * 0.3, -0.34, -0.2), 0.035, SH, M, quer=(1, 0.5, 0), first=0.6)
        l += schulter((0, 0.0, 0), s, 0.12, 2, L, M, R, nu=6, weit=0.55, kipp=-0.2, stufe=0.36, zack=0.3)
        l.append(rohr([(s * 0.235, -0.55, 0.07), (s * 0.245, -0.62, 0.12), (s * 0.255, -0.7, 0.17)], [0.05, 0.056, 0.036], SH, n=6))
        klaue(l, (s * 0.26, -0.74, 0.2), (s * 0.15, -0.75, 0.7), (-s * 0.5, -0.2, -0.3), S, 0.13, '#e0b8d4', kruemm=0.3, daumen=-s if s < 0 else -1, spreiz=1.5)
    links = []
    langarm(links, -1)
    m += [x.um((-0.27, 1.26, 0)) for x in links]
    f.meta['arm'] = [0.27, 1.26, 0.0]
    langarm(f.a, 1)
    for i in range(9):  # Splitter der anderen Welt
        w = math.pi * (0.92 + 1.16 * i / 8)
        r, h = 0.8 + 0.1 * (i % 2), 0.13 + 0.05 * (i % 3)
        c = V((math.cos(w) * r, 1.8 + 0.3 * math.cos(i * 2.1), math.sin(w) * r * 0.7))
        f.g.append(splitter(c - V((0.02, h, 0)), c + V((0.03, h, 0)), 0.05, ('#d86cff', '#ff7ad0')[i % 2], n=4, platt=0.4))
    return f


def anwenden(figuren, tuerme):
    figuren.GEGNER.update(haeuptling=haeuptling, drachenork=drachenork, frostriesin=frostriesin, titan=titan, koenigin=koenigin, namenlos=namenlos)
