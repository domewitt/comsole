"""Meisterfassungen des Fußvolks: Goblin, Ork, Schildträger, Dunkelelf, Troll, Schamane.

Alles ist aus gefalteten Bögen gedacht: papier() ist ein Bogen mit farbiger Rückseite und heller Schnittkante,
halbform() ein gespiegelt gefalteter Körper (Gesichter, Leiber, Kapuzen), findling() ein gespaltener Stein.
"""
from mathutils import geometry

from figuren import *


# ---------- Faltwerkzeug ----------
def flachform(v, f, c, toene=None, **kw):
    """Form mit messerscharfen Falten."""
    kw.setdefault('weich', 1)
    o = Form(v, f, c, **kw)
    o.toene = toene or [1.0] * len(f)
    return o


def setze(formen, ort=(0, 0, 0), dreh=(0, 0, 0), s=1.0):
    s = s if isinstance(s, tuple) else (s, s, s)
    return [o.um(ort, dreh, s) for o in formen]


def kurve(punkte, n):
    """Weicher Zug durch die Punkte (Catmull-Rom), n Punkte gleichmäßig im Lauf."""
    p = [Vector(q) for q in punkte]
    aus = []
    for i in range(n):
        x = i / (n - 1) * (len(p) - 1)
        k = min(int(x), len(p) - 2)
        t = x - k
        a, b, c, d = p[max(k - 1, 0)], p[k], p[k + 1], p[min(k + 2, len(p) - 1)]
        aus.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return aus


def papier(gitter, c, rueck, vorn, dicke=0.012, saum=None, saumreihen=1, ton=(1.1, 0.86), mitte=None, kante=None):
    """Bogen aus Punktreihen. vorn: Blickrichtung der Vorderseite. saum: Farbe der letzten Reihen (umgeschlagene Kante)."""
    g = [[Vector(q) for q in r] for r in gitter]
    m, n = len(g), len(g[0])
    # Eckennormalen aus dem Gitter
    nr = [[Vector((0, 0, 0)) for _ in range(n)] for _ in range(m)]
    summe = Vector((0, 0, 0))
    for j in range(m - 1):
        for i in range(n - 1):
            k = (g[j + 1][i + 1] - g[j][i]).cross(g[j + 1][i] - g[j][i + 1])
            summe += k
            for a, b in ((j, i), (j, i + 1), (j + 1, i), (j + 1, i + 1)):
                nr[a][b] += k
    um = summe.dot(Vector(vorn)) < 0
    v = []
    for seite in (0.5, -0.5):
        for j in range(m):
            for i in range(n):
                q = nr[j][i]
                q = q.normalized() * (-1 if um else 1) if q.length > 1e-10 else Vector(vorn).normalized()
                v.append(g[j][i] + q * dicke * seite)
    h = m * n
    teile = {}

    def dazu(farbe, flaeche, t):
        f, toene = teile.setdefault(farbe, ([], []))
        f.append(flaeche if not um else flaeche[::-1])
        toene.append(t)

    achse = (n - 1) / 2 if mitte is None else mitte
    for j in range(m - 1):
        rand = saum and j >= m - 1 - saumreihen
        for i in range(n - 1):
            a, b, e, d = j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i
            feld = int(abs(i + 0.5 - achse) + 0.5) if (n - 1) % 2 == 0 else i
            t = ton[(feld + (i + 0.5 > achse)) % 2] if mitte is None else ton[int(abs(i + 0.5 - achse)) % 2]
            for q in ([a, b, e], [a, e, d]) if (g[j][i] - g[j + 1][i + 1]).length < (g[j][i + 1] - g[j + 1][i]).length else ([a, b, d], [b, e, d]):
                dazu(saum if rand else c, q, t)
                dazu(rueck, [x + h for x in q[::-1]], 2 - t if not rand else t)
    umlauf = [i for i in range(n)] + [j * n + n - 1 for j in range(1, m)] + [(m - 1) * n + i for i in range(n - 2, -1, -1)] + [j * n for j in range(m - 2, 0, -1)]
    for k, a in enumerate(umlauf):  # helle Schnittkante
        b = umlauf[(k + 1) % len(umlauf)]
        if (v[a] - v[b]).length > 1e-4:
            dazu(kante or saum or misch(c, '#fff0dc', 0.45), [b, a, a + h, b + h], 1.25)
    return [flachform(v, f, farbe, t) for farbe, (f, t) in teile.items()]


def plissee(schienen, reihen, falten, tiefe, c, rueck, vorn, zack=0.0, saum=None, saumbreit=0.12, **kw):
    """Plissierter Bogen zwischen Schienen (oben nach unten): Berg- und Talfalten, die nach unten aufgehen."""
    s = [kurve(q, reihen) for q in schienen]
    sp = falten * 2 + 1
    g = [[p for p in kurve([q[j] for q in s], sp)] for j in range(reihen)]
    vo = Vector(vorn).normalized()
    for j in range(reihen):
        t = j / (reihen - 1)
        for i in range(sp):
            l, r = g[j][max(i - 1, 0)], g[j][min(i + 1, sp - 1)]
            quer = (r - l)
            ab = g[min(j + 1, reihen - 1)][i] - g[max(j - 1, 0)][i]
            nrm = quer.cross(ab)
            nrm = nrm.normalized() if nrm.length > 1e-9 else vo
            if nrm.dot(vo) < 0 and abs(nrm.dot(vo)) > 0.02:
                nrm = -nrm
            g[j][i] = g[j][i] + nrm * tiefe * (0.35 + 0.65 * t) * (1 if i % 2 else -1) * 0.5
    if zack:
        for i in range(sp):
            ab = (g[-1][i] - g[-2][i]).normalized()
            g[-1][i] = g[-1][i] + ab * zack * (1 if i % 2 else -0.4)
    if saum:
        g.insert(-1, [a.lerp(b, 1 - saumbreit) for a, b in zip(g[-2], g[-1])])
    return papier(g, c, rueck, vorn, saum=saum, **kw)


def klinge(pfad, breiten, c, rueck, vorn, quer=(1, 0, 0), first=0.35, n=5, saum=None, **kw):
    """Langes, spitz zulaufendes Papierblatt mit Mittelfalz. breiten: halbe Breiten, werden mit verteilt."""
    p = kurve(pfad, n)
    b = [x.x for x in kurve([(w, 0, 0) for w in breiten], n)]
    g = []
    for i, q in enumerate(p):
        t = (p[min(i + 1, n - 1)] - p[max(i - 1, 0)]).normalized()
        k = Vector(quer)
        k = (k - t * k.dot(t)).normalized()
        h = t.cross(k)
        if h.dot(Vector(vorn)) < 0:
            h = -h
        w = max(b[i], 0.003)
        if saum:
            g.append([q - k * w, q - k * w * 0.72 + h * w * first * 0.28, q + h * w * first, q + k * w * 0.72 + h * w * first * 0.28, q + k * w])
        else:
            g.append([q - k * w, q + h * w * first, q + k * w])
    teile = papier(g, c, rueck, vorn, **kw)
    return teile


def halbform(zeilen, c, farben=None, glanz=0.0, ton=None, weich=1):
    """Gespiegelter Körper aus halben Ringen (vorn Mitte über die Seite nach hinten Mitte). farben(reihe, feld) -> Farbe oder None."""
    m, h = len(zeilen), len(zeilen[0])
    v, nr = [], {}
    for j, z in enumerate(zeilen):
        for i, (x, y, zz) in enumerate(z):
            if i in (0, h - 1):
                x = 0.0
            for s in (1, -1):
                if s < 0 and x == 0.0:
                    nr[j, i, s] = nr[j, i, 1]
                else:
                    nr[j, i, s] = len(v)
                    v.append(Vector((x * s, y, zz)))
    teile, alle = {}, []
    for j in range(m - 1):
        for i in range(h - 1):
            a, b, e, d = ((j, i), (j, i + 1), (j + 1, i + 1), (j + 1, i))
            pa, pb, pe, pd = (v[nr[(*q, 1)]] for q in (a, b, e, d))
            felder = ((a, b, e), (a, e, d)) if (pa - pe).length <= (pb - pd).length else ((a, b, d), (b, e, d))
            farbe = (farben(j, i) if farben else None) or c
            t = ton(j, i) if ton else 1.0 + 0.05 * math.sin(j * 2.3 + i * 4.1)
            for s in (1, -1):
                for q in felder:
                    f = [nr[(*k, s)] for k in q]
                    if len(set(f)) == 3:
                        alle.append((farbe, f if s > 0 else f[::-1], t))
    for j, um in ((0, False), (m - 1, True)):  # Deckel
        ringel = [nr[j, i, 1] for i in range(h)] + [nr[j, i, -1] for i in range(h - 2, 0, -1)]
        if len({tuple(round(x, 4) for x in v[k]) for k in ringel}) > 2:
            alle.append(((farben(min(j, m - 2), 0) if farben else None) or c, ringel if um else ringel[::-1], 1.0))
    vol = sum(v[f[0]].dot(v[f[k]].cross(v[f[k + 1]])) for _, f, _ in alle for k in range(1, len(f) - 1))
    for farbe, f, t in alle:
        l = teile.setdefault(farbe, ([], []))
        l[0].append(f if vol > 0 else f[::-1])
        l[1].append(t)
    return [flachform(v, f, farbe, t, glanz=glanz, weich=weich) for farbe, (f, t) in teile.items()]


def rohr(punkte, radien, c, n=6, hoch=(0, 0, 1), ton=(1.07, 0.92), drall=0.0, **kw):
    """Gefaltete Röhre: Radien als Zahl oder (quer, hoch). Falten laufen gerade durch, mit drall gedreht wie ein Seil."""
    p = [Vector(q) for q in punkte]
    v, f, toene = [], [], []
    for i, q in enumerate(p):
        t = (p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]).normalized()
        a = Vector(hoch) - t * Vector(hoch).dot(t)
        a = a.normalized() if a.length > 1e-4 else t.orthogonal().normalized()
        b = t.cross(a)
        r = radien[i] if isinstance(radien[i], tuple) else (radien[i], radien[i])
        for k in range(n):
            w = k / n * TAU + i * drall
            v.append(q + b * math.sin(w) * r[0] + a * math.cos(w) * r[1])
    for i in range(len(p) - 1):
        for k in range(n):
            a, b = i * n + k, i * n + (k + 1) % n
            f.append([a, b, b + n, a + n])
            toene.append(ton[k % 2])
    f += [[k for k in reversed(range(n))], [(len(p) - 1) * n + k for k in range(n)]]
    toene += [1, 1]
    return flachform(v, f, c, toene, **kw)


def eck(punkte, c, **kw):
    """Hülle mit messerscharfen Flächen, ohne Grat."""
    o = huelle(punkte, c, weich=1, **kw)
    o.toene = [1.0 + 0.06 * math.sin(i * 2.7) for i in range(len(o.f))]
    return o


def schuppe(ort, runter, vorn, b, l, c, hub=0.3):
    """Ein gefaltetes Dreieck mit Mittelfalz, wie eine Dachschindel."""
    o, r, z = Vector(ort), Vector(runter).normalized(), Vector(vorn)
    z = (z - r * z.dot(r)).normalized()
    q = r.cross(z)
    v = [o - q * b, o + q * b, o + r * l + z * b * hub * 0.8, o + z * b * hub * 0.7, o + r * l * 0.45 - q * b * 0.92 + z * b * 0.1, o + r * l * 0.45 + q * b * 0.92 + z * b * 0.1, o + r * l * 0.5 + z * b * hub * 1.5, o + r * l * 0.35 - z * b * 0.35]
    f = [[0, 4, 6, 3], [4, 2, 6], [3, 6, 5, 1], [6, 2, 5], [0, 3, 1], [4, 0, 7], [2, 4, 7], [5, 2, 7], [1, 5, 7]]
    vol = (v[4] - v[0]).cross(v[6] - v[0]).dot(z)
    if vol < 0:
        f = [x[::-1] for x in f]
    return flachform(v, f, c, [1.12, 1.16, 0.84, 0.88, 1.2, 0.8, 0.8, 0.8, 0.8])


def findling(r, c, ort=(0, 0, 0), s=(1, 1, 1), n=11, rau=0.13, dreh=(0, 0, 0)):
    """Gespaltener Stein: ein Block, von allen Seiten abgeschlagen. Wenige große, ebene Flächen."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=4 * r)
    w0 = zufall.random() * 6
    for i in range(n):
        y = 1 - 2 * (i + 0.5) / n
        q = math.sqrt(1 - y * y)
        w = i * 2.39996 + w0 + (zufall.random() - 0.5) * 0.6
        nr = Vector((math.cos(w) * q, y + (zufall.random() - 0.5) * 0.25, math.sin(w) * q)).normalized()
        ab = r * (0.86 + (zufall.random() - 0.5) * 2 * rau)
        erg = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=nr * ab, plane_no=nr, clear_outer=True)
        rand = [e for e in erg['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
        if rand:
            bmesh.ops.edgeloop_fill(bm, edges=rand)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=r * 0.09)
    pkt = [v.co.copy() for v in bm.verts]
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.verts.index_update()
    f = [[v.index for v in q.verts] for q in bm.faces]
    bm.free()
    return Form(pkt, f, c, weich=8).um(ort, dreh, s)


def goldnaht(form, start, laenge, r=0.009, c=GOLD):
    """Kintsugi: eine Goldader läuft über die Bruchkanten des Steins."""
    nach = {}
    for q in form.f:
        for i, a in enumerate(q):
            nach.setdefault(a, set()).add(q[(i + 1) % len(q)])
            nach.setdefault(q[(i + 1) % len(q)], set()).add(a)
    mitte = sum(form.v, Vector((0, 0, 0))) / len(form.v)
    s = Vector(start)
    weg = [max(nach, key=lambda k: (form.v[k] - mitte).normalized().dot(s.normalized()))]
    while len(weg) < laenge:
        frei = [k for k in nach[weg[-1]] if k not in weg]
        if not frei:
            break
        weg.append(max(frei, key=lambda k: (form.v[k] - mitte).normalized().dot(s.normalized()) + 0.4 * (form.v[k] - form.v[weg[-1]]).length))
    p = [form.v[k] + (form.v[k] - mitte).normalized() * r * 0.1 for k in weg]
    return rohr(p, [r * 0.5] + [r] * (len(p) - 2) + [r * 0.4], c, n=4, glanz=0.9)


def blicke(leucht, x, y, z, b, h, c, schraeg=0.4, rueck=0.5):
    """Schmale, schräge Augenschlitze."""
    for s in (-1, 1):
        leucht.append(eck([(s * (x - b), y - schraeg * b * 0.9, z + b * 0.12), (s * (x + b), y + schraeg * b + h * 0.35, z - b * rueck), (s * (x - b * 0.1), y + h * 0.62, z),
                           (s * (x + b * 0.15), y - h * 0.6, z), (s * x, y, z - b), (s * x, y, z + h * 0.35)], c))


def gesicht(haut, dunkel, nase=0.5, hang=0.2, kiefer=1.0, kinn=0.0, wange=1.0, braue=1.0, schaedel=1.0, lippe=None, breit=1.0, flach=0.0):
    """Schädel im Einheitsmaß: Kinn y=-1, Scheitel y=1, Gesicht nach +z. Augen liegen bei (0.36, 0.12, ~0.6)."""
    k, w, b, s = kiefer * breit, wange * breit, braue, schaedel * breit
    z = [
        [(0, -1.0, 0.28 + kinn), (0.12 * k, -1.0, 0.26 + kinn), (0.26 * k, -0.94, 0.1 + kinn * 0.5), (0.36 * k, -0.8, -0.12), (0.28, -0.72, -0.42), (0, -0.72, -0.5)],
        [(0, -0.92, 0.6 + kinn), (0.17 * k, -0.88, 0.55 + kinn), (0.4 * k, -0.76, 0.3 + kinn * 0.5), (0.58 * k, -0.52, -0.06), (0.44, -0.46, -0.56), (0, -0.46, -0.68)],
        [(0, -0.62, 0.68 + kinn), (0.24 * k, -0.6, 0.6 + kinn), (0.46 * k, -0.52, 0.36 + kinn * 0.4), (0.68 * k, -0.3, 0.0), (0.56, -0.2, -0.66), (0, -0.2, -0.8)],
        [(0, -0.53, 0.62), (0.22 * k, -0.53, 0.56), (0.44 * k, -0.45, 0.36), (0.7 * w, -0.2, 0.04), (0.6, -0.08, -0.7), (0, -0.08, -0.86)],
        [(0, -0.44, 0.74), (0.2, -0.42, 0.68), (0.46 * w, -0.3, 0.5), (0.74 * w, -0.1, 0.12), (0.64 * s, 0.04, -0.72), (0, 0.04, -0.9)],
        [(0, -0.26 - hang * 0.4, 0.76 + nase * 0.55), (0.16, -0.22, 0.74), (0.5 * w, -0.12, 0.62), (0.8 * w, 0.02, 0.2), (0.68 * s, 0.16, -0.72), (0, 0.16, -0.92)],
        [(0, -0.12 - hang, 0.78 + nase), (0.13, 0.0, 0.74), (0.48 * w, 0.0, 0.56), (0.78 * w, 0.14, 0.18), (0.7 * s, 0.28, -0.7), (0, 0.28, -0.92)],
        [(0, 0.16, 0.8 + nase * 0.55), (0.12, 0.16, 0.6), (0.42, 0.14, 0.44), (0.72 * w, 0.24, 0.12), (0.7 * s, 0.4, -0.66), (0, 0.4, -0.88)],
        [(0, 0.34, 0.8 + 0.1 * b), (0.16, 0.36, 0.78 + 0.1 * b), (0.46, 0.46, 0.66 + 0.1 * b), (0.76 * s, 0.5, 0.16), (0.66 * s, 0.56, -0.58), (0, 0.56, -0.8)],
        [(0, 0.62, 0.68), (0.2, 0.64, 0.66), (0.42 * s, 0.68, 0.5), (0.62 * s, 0.7, 0.08), (0.54 * s, 0.76, -0.44), (0, 0.78, -0.6)],
        [(0, 0.96, 0.24), (0.12, 0.96, 0.22), (0.24 * s, 0.95, 0.12), (0.3 * s, 0.95, -0.04), (0.22 * s, 0.96, -0.22), (0, 0.96, -0.28)],
    ]

    if flach:  # Stirn flieht nach hinten
        z[9] = [(x, y - flach * (0.5 + 0.2 * (q < 0)), q - flach * 0.5) for x, y, q in z[9]]
        z[10] = [(x, y - flach * 0.75, q - flach * 1.6) for x, y, q in z[10]]

    def farben(j, i):
        if j == 2 and i < 2 or j == 3 and i < 2 and lippe is None:
            return '#2a1014'
        if j in (6, 7) and i in (1, 2) and not (j == 6 and i == 2):
            return dunkel
        return None

    return halbform(z, haut, farben)


def kranich(ort, dreh, s, c, c2):
    """Gefalteter Papierkranich, Blick nach +z."""
    aus = []
    for k in (-1, 1):  # Schwingen, zweimal geknickt
        v = [(0, 0.02, 0.2), (0, 0.02, -0.24), (k * 0.42, 0.3, -0.02), (k * 0.46, 0.3, -0.2), (k * 0.98, 0.22, -0.2)]
        v = [Vector(q) for q in v] + [Vector(q) - Vector((0, 0.03, 0)) for q in v]
        f = [[0, 2, 3, 1], [2, 4, 3], [5, 6, 8, 7], [7, 8, 9]]
        if k > 0:
            f = [q for q in f]
        else:
            f = [q[::-1] for q in f]
        aus.append(flachform(v, f, c, [1.12, 0.86, 0.8, 0.95]))
    aus += [eck([(0, 0.06, 0.2), (0.07, 0, 0), (-0.07, 0, 0), (0, -0.12, 0.02), (0, 0.06, -0.24)], c2),
            eck([(0.03, 0, 0.12), (-0.03, 0, 0.12), (0, -0.05, 0.16), (0, 0.36, 0.44), (0, 0.3, 0.42)], c),
            eck([(0.03, 0.37, 0.42), (-0.03, 0.37, 0.42), (0, 0.42, 0.42), (0, 0.24, 0.62)], c2),
            eck([(0.03, 0, -0.14), (-0.03, 0, -0.14), (0, -0.05, -0.18), (0, 0.36, -0.52)], c)]
    return setze(aus, ort, dreh, s)


def fuss(liste, y, c, kralle, g=0.09, z=0.0, zehen=3):
    """Krallenfuß: gefalteter Spann, gespreizte Zehen, Afterkralle."""
    liste.append(eck([(-g * 0.42, y, z - g * 0.5), (g * 0.42, y, z - g * 0.5), (-g * 0.55, y, z + g * 0.6), (g * 0.55, y, z + g * 0.6), (0, y + g * 0.95, z - g * 0.25), (0, y + g * 0.55, z + g * 0.5)], c))
    for k in range(zehen):
        a = (k - (zehen - 1) / 2) / max(1, (zehen - 1) / 2)
        liste.append(eck([(a * g * 0.42 - g * 0.17, y, z + g * 0.4), (a * g * 0.42 + g * 0.17, y, z + g * 0.4), (a * g * 0.45, y + g * 0.42, z + g * 0.4), (a * g * 0.85, y + g * 0.3, z + g * 1.15),
                          (a * g * 0.85 - g * 0.12, y, z + g * 1.15), (a * g * 0.85 + g * 0.12, y, z + g * 1.15)], c))
        liste.append(zacke((a * g * 0.84, y + g * 0.15, z + g * 1.08), (a * g * 1.15, y + 0.004, z + g * 1.85), g * 0.13, kralle, n=4))
    liste.append(zacke((0, y + g * 0.2, z - g * 0.4), (0, y + 0.004, z - g * 1.15), g * 0.16, kralle, n=4))


def steinfaust(liste, ort, r, c, vor, hoch, daumen=1, c2=None):
    """Aus Blöcken gehauene Faust: Handrücken, vier Finger aus je zwei Steinen, Daumen quer davor."""
    o = Vector(ort)
    v = Vector(vor).normalized()
    u = Vector(hoch) - v * Vector(hoch).dot(v)
    u.normalize()
    q = v.cross(u)
    c2 = c2 or c

    def block(a0, a1, b0, b1, q0, q1, farbe, eng=0.86):
        pkt = []
        for a, e in ((a0, 1), (a1, eng)):
            for b in (b0, b1):
                for k in (q0, q1):
                    qm, bm = (q0 + q1) / 2, (b0 + b1) / 2
                    pkt.append(o + v * a * r + u * (bm + (b - bm) * e + (zufall.random() - 0.5) * 0.05) * r + q * (qm + (k - qm) * e + (zufall.random() - 0.5) * 0.04) * r)
        return huelle(pkt, farbe, weich=8)

    pkt = []
    for a, br, bo, bu in ((-0.95, 0.52, 0.46, -0.44), (-0.4, 0.92, 0.72, -0.62), (0.3, 0.94, 0.66, -0.5)):
        for k in (-1, 1):
            pkt += [o + v * a * r + u * bo * r + q * k * br * r * 0.72, o + v * a * r + u * bo * 0.35 * r + q * k * br * r, o + v * a * r + u * bu * r + q * k * br * 0.8 * r]
    liste.append(huelle(pkt, c, weich=8))
    for k in range(4):
        x, l = (k - 1.5) * 0.46, 1 - 0.09 * abs(k - 1.4)
        liste += [block(0.22, 0.86 * l, 0.14, 0.72, x - 0.215, x + 0.215, c, 0.9), block(0.3, 0.8 * l, -0.52, 0.13, x - 0.2, x + 0.2, c2, 0.88)]
    d = daumen
    liste += [huelle([o + v * a * r + u * b * r + q * d * k * r for a, b, k in ((-0.4, -0.2, 1.08), (-0.4, -0.6, 0.98), (-0.35, -0.3, 0.7), (0.3, -0.36, 1.1), (0.36, -0.8, 0.96), (0.3, -0.7, 0.66), (0.4, -0.38, 0.8))], c, weich=8),
              huelle([o + v * a * r + u * b * r + q * d * k * r for a, b, k in ((0.3, -0.36, 1.0), (0.34, -0.8, 0.92), (0.92, -0.34, 0.7), (0.96, -0.7, 0.62), (0.9, -0.36, 0.06), (0.94, -0.64, 0.1), (0.5, -0.8, 0.2), (0.6, -0.4, 0.2))], c2, weich=8)]


def quaste(liste, ort, h, c, knoten=GOLD):
    """Knoten mit geschlitztem Papierbüschel."""
    x, y, z = ort
    liste.append(eck([(x, y + h * 0.16, z), (x - h * 0.13, y, z), (x + h * 0.13, y, z), (x, y, z + h * 0.13), (x, y, z - h * 0.13), (x, y - h * 0.14, z)], knoten, glanz=0.8))
    for k in range(3):
        w = k / 3 * TAU + 0.4
        liste.append(eck([(x, y - h * 0.08, z), (x + math.cos(w) * h * 0.2, y - h * 0.9, z + math.sin(w) * h * 0.2), (x + math.cos(w + 0.9) * h * 0.2, y - h, z + math.sin(w + 0.9) * h * 0.2), (x + math.cos(w + 0.4) * h * 0.06, y - h * 0.5, z + math.sin(w + 0.4) * h * 0.06)], c))


def leibform(ringe, c, farben=None):
    """Leib aus Ringen (y, halbe Breite, vorn, hinten, z): Brustbein- und Rückenfalz, Flanken."""
    return halbform([[(0, y, z + v), (b * 0.5, y, z + v * 0.86), (b * 0.94, y, z + v * 0.3), (b, y, z - h * 0.25), (b * 0.56, y, z - h * 0.9), (0, y, z - h)] for y, b, v, h, z in ringe], c, farben)


def neige(f, ab, punkt, dreh):
    """Kippt alles, was seit ab = (len(r), len(g)) dazukam, samt Schultergelenk um einen Punkt: gibt der Figur Haltung."""
    m = Matrix.Translation(punkt) @ lage(dreh=dreh) @ Matrix.Translation([-x for x in punkt])
    for o in f.r[ab[0]:] + f.g[ab[1]:]:
        o.v = [m @ q for q in o.v]
    f.meta['arm'] = [round(x, 4) for x in m @ Vector(f.meta['arm'])]


def grätsche(f, k):
    """Beine nach außen gestellt; das zweite Bein kommt gespiegelt."""
    f.meta['beinSpiegel'] = True
    for o in f.b:
        o.v = [Vector((q.x - q.y * k, q.y, q.z)) for q in o.v]


def strich(ziele, ort, vorn, hoch, zug, breit, c, n=5, hub=0.006, weit=0.35, **kw):
    """Pinselstrich auf der Oberfläche der Formen ziele: zug in der Ebene quer zu vorn (rechts, hoch), breit wie bei klinge()."""
    ziele = ziele if isinstance(ziele, list) else [ziele]
    v, fl = [], []
    for o in ziele:
        fl += [[i + len(v) for i in q] for q in o.f]
        v += o.v
    baum = BVHTree.FromPolygons(v, fl)
    o, z = Vector(ort), Vector(vorn).normalized()
    u = Vector(hoch) - z * Vector(hoch).dot(z)
    u.normalize()
    q = u.cross(z)
    p, b = kurve([(x, y, 0) for x, y in zug], n), [max(0.0015, x.x) for x in kurve([(w, 0, 0) for w in breit], n)]
    ecken, zeile = [], 0
    for i in range(n):
        t = (p[min(i + 1, n - 1)] - p[max(i - 1, 0)]).normalized()
        quer = Vector((-t.y, t.x, 0))
        tref = []
        for k in (-1, 0, 1):
            w = p[i] + quer * k * b[i]
            h = baum.ray_cast(o + q * w.x + u * w.y + z * weit, -z, weit * 2)
            tref.append(h[0])
        if None in tref:
            continue
        l, m, r = tref
        ecken += [l + z * hub * 0.6, m + z * hub * 1.3, r + z * hub * 0.6, r - z * hub * 2, l - z * hub * 2]
        zeile += 1
    if zeile < 2:
        return []
    f = [[4, 3, 2, 1, 0]] + [[(zeile - 1) * 5 + k for k in range(5)]]
    ton = [1, 1]
    for i in range(zeile - 1):
        for k in range(5):
            f.append([i * 5 + k, i * 5 + (k + 1) % 5, i * 5 + 5 + (k + 1) % 5, i * 5 + 5 + k])
            ton.append((1.08, 0.94, 0.8, 0.8, 0.8)[k])
    form = flachform(ecken, f, c, ton, **kw)
    if (ecken[1] - ecken[0]).cross(ecken[6] - ecken[0]).dot(z) < 0:
        form.f = [x[::-1] for x in f]
    return [form]


def shide(ort, h, vorn=(0, 0, 1), c='#f0e4dc', stufen=3):
    """Gefalteter Zickzackstreifen, wie er an heiligen Seilen hängt."""
    z = Vector(vorn).normalized()
    q, o, aus = Vector((0, 1, 0)).cross(z).normalized(), Vector(ort), []
    for i in range(stufen):
        x, y, b, s = (0.16 * h if i % 2 else 0.0), -i * h / (stufen + 0.4), h * 0.17, h / stufen
        v = [o + q * (x + a) + Vector((0, y + k, 0)) + z * (d + 0.03 * h * (i % 2)) for d in (0.006, -0.004) for a, k in ((-b, 0.0), (b, -0.12 * s), (b, -1.1 * s), (-b, -0.98 * s))]
        aus.append(flachform(v, [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [1, 2, 6, 5], [0, 4, 7, 3]], c, [1.12 if i % 2 else 0.9] * 6))
        aus[-1].f = [k[::-1] for k in aus[-1].f]
    return aus


def b_mitte(o):
    return sum(o.v, Vector((0, 0, 0))) / len(o.v)


def bund(b, y, z=0.0, t=0.08):
    """Ankerpunkte rund um eine Hüfte, für wehen()."""
    return [(math.sin(k / 8 * TAU) * b, y, z + math.cos(k / 8 * TAU) * t) for k in range(8)]


def zopf(a, m, b, r, c, n=5):
    """Gebogener Dorn mit scharfen Längsfalten."""
    p = kurve([a, m, b], n)
    return rohr(p, [r * (1 - (i / (n - 1)) ** 1.3) + 0.001 for i in range(n)], c, n=4, ton=(1.12, 0.86))


def hüftplatten(f, x, y, b, farben, z=0.0):
    """Zwei lange Schindeln über jedem Hüftgelenk."""
    for s in (-1, 1):
        for k, (dz, dy, dx) in enumerate(((-0.055, 0.0, 0.0), (0.05, 0.01, 0.004))):
            f.r.append(schuppe((s * (x + dx), y + dy, z + dz), (s * 0.42, -1, dz * 0.6), (s, 0.3, dz * 4), b, b * 2.3, farben[k], 0.22))


# ---------- Goblin: die Ohren ----------
def goblin():
    f = Figur(gross=0.92, schwung=0.85)
    H, D, L, OHR, ST, SR = '#a8908e', '#6e5254', '#cbb4ae', '#d0704a', '#5e6a2c', '#a4a44c'
    f.meta.update(beinX=0.1, beinY=0.5)
    f.b += [rohr([(-0.02, 0.05, -0.04), (0, 0.02, -0.01), (0, -0.06, 0.055), (0, -0.19, 0.17), (0, -0.23, 0.165)], [0.015, (0.042, 0.05), (0.05, 0.062), (0.03, 0.034), (0.02, 0.022)], H),
            eck([(-0.026, -0.2, 0.16), (0.026, -0.2, 0.16), (0, -0.15, 0.225), (0, -0.25, 0.19), (0, -0.2, 0.13)], D),
            rohr([(0, -0.21, 0.165), (0, -0.28, 0.07), (0, -0.4, -0.07), (0, -0.46, -0.03)], [(0.022, 0.026), (0.028, 0.036), (0.015, 0.016), (0.02, 0.022)], H, n=5),
            zacke((0, -0.38, -0.06), (0, -0.36, -0.15), 0.014, D)]
    f.b.append(rohr([(0, -0.07, 0.063), (0, -0.1, 0.09)], [(0.052, 0.063), (0.046, 0.056)], OHR, n=6))  # Schenkelband
    fuss(f.b, -0.5, D, BEIN, 0.068, 0.0)
    # Leib: Buckel, dünne Mitte
    f.r += [rohr([(0, 0.46, -0.05), (0, 0.53, -0.07), (0, 0.63, -0.06), (0, 0.72, 0.0), (0, 0.76, 0.1), (0, 0.76, 0.2), (0, 0.775, 0.3)],
                 [(0.05, 0.04), (0.09, 0.07), (0.075, 0.06), (0.125, 0.1), (0.135, 0.105), (0.075, 0.066), (0.05, 0.05)], H, n=8, hoch=(0, 0.4, 1))]
    for i, (y, z, b) in enumerate(((0.81, 0.16, 0.05), (0.8, 0.08, 0.06), (0.795, 0.005, 0.075), (0.72, -0.075, 0.07), (0.62, -0.12, 0.06), (0.54, -0.135, 0.05))[::-1]):
        ab = ((0, -0.1, -1), (0, -0.5, -1), (0, -0.7, -1), (0, -1, -0.8), (0, -1, -0.5), (0, -1, -0.3))[5 - i]
        f.r.append(schuppe((0, y, z), ab, (0, 1, -0.5), b, b * 1.75, L if i % 2 else D, 0.5))
    for i in range(3):
        f.r.append(schuppe((0, 0.72 - i * 0.055, 0.105 - i * 0.045), (0, -1, -0.45), (0, -0.4, 1), 0.075 - i * 0.012, 0.085, L, 0.3))
    # Schurz und Schalkragen
    f.r += wehen(plissee([[(-0.07, 0.52, 0.03), (-0.06, 0.4, 0.09), (-0.05, 0.29, 0.1)], [(0.07, 0.52, 0.03), (0.06, 0.4, 0.09), (0.05, 0.27, 0.1)]], 4, 2, 0.03, ST, SR, (0, 0, 1), zack=0.03, saum=SR), [(x, 0.5, 0.03) for x in (-0.07, 0, 0.07)], 0.5)
    f.r += wehen(plissee([[(-0.07, 0.53, -0.12), (-0.08, 0.4, -0.18), (-0.05, 0.27, -0.24)], [(0.07, 0.53, -0.12), (0.08, 0.4, -0.18), (0.07, 0.24, -0.25)]], 4, 2, 0.03, ST, SR, (0, 0, -1), zack=0.03, saum=SR), [(x, 0.52, -0.12) for x in (-0.07, 0, 0.07)], 0.7)
    f.r.append(rohr([(0, 0.51, -0.055), (0, 0.55, -0.065)], [(0.1, 0.085), (0.094, 0.08)], '#3e241e', n=8))
    f.r += halbform([[(0, 0.7, 0.32), (0.09, 0.74, 0.3), (0.13, 0.82, 0.2), (0.07, 0.88, 0.12), (0, 0.89, 0.1)], [(0, 0.64, 0.28), (0.13, 0.7, 0.26), (0.18, 0.8, 0.14), (0.1, 0.89, 0.04), (0, 0.9, 0.0)],
                     [(0, 0.7, 0.2), (0.1, 0.72, 0.18), (0.13, 0.79, 0.1), (0.07, 0.85, 0.06), (0, 0.86, 0.04)]], ST, lambda j, i: SR if j == 0 else None)
    # Zwei Schalenden, nass gefaltet, umgeschlagene helle Kante
    lang = klinge([(-0.1, 0.84, 0.06), (-0.17, 0.87, -0.12), (-0.2, 0.8, -0.3), (-0.3, 0.8, -0.46), (-0.32, 0.72, -0.62)], [0.05, 0.075, 0.065, 0.06, 0.0], ST, SR, (-0.3, 1, 0), quer=(0.3, 0.6, 0.2), n=7, kante=SR)
    lang += klinge([(-0.08, 0.85, 0.03), (-0.1, 0.85, -0.14), (-0.08, 0.72, -0.28), (-0.13, 0.66, -0.42)], [0.04, 0.055, 0.04, 0.0], SR, ST, (-0.3, 1, 0), quer=(0.6, 0.5, 0.0), kante=ST)
    f.r += wehen(lang, (-0.1, 0.84, 0.04), 1.0)
    f.r.append(huelle([(-0.03, 0.53, 0.035), (0.03, 0.53, 0.035), (0, 0.565, 0.03), (0, 0.49, 0.03), (0, 0.53, 0.06)], GOLD, glanz=0.8))
    grätsche(f, 0.1)
    # Kopf: weit vorgereckt, hakige Nase
    k = gesicht(L, D, nase=0.75, hang=0.32, kiefer=0.72, kinn=0.14, wange=1.0, braue=1.5, flach=0.36)
    for i in range(3):  # Streifen über den Hinterkopf
        k += strich(k[:4], (0, 0.3 + i * 0.02, -0.5 - i * 0.12), (0, 0.6, -1), (0, 1, 0), [(-0.5 + i * 0.1, 0.3 - i * 0.28), (0, 0.42 - i * 0.28), (0.5 - i * 0.1, 0.3 - i * 0.28)], [0.01, 0.07, 0.01], D, n=5, hub=0.03, weit=2)
    k += [zacke((s * 0.2, -0.56, 0.66), (s * 0.24, -0.3, 0.76), 0.055, BEIN) for s in (-1, 1)]
    k += [eck([(s * 0.05, 0.3, 0.94), (s * 0.2, 0.44, 0.96), (s * 0.62, 0.66, 0.62), (s * 0.5, 0.42, 0.74), (s * 0.3, 0.56, 0.7)], D) for s in (-1, 1)]
    for i in range(3):  # Kamm aus Faltzungen
        k.append(eck([(-0.07, 0.8 - i * 0.12, 0.3 - i * 0.34), (0.07, 0.8 - i * 0.12, 0.3 - i * 0.34), (0, 0.7 - i * 0.1, 0.52 - i * 0.34), (0, 0.6, -0.1 - i * 0.3), (0, 1.36 - i * 0.18, -0.24 - i * 0.42)], OHR))
    g = []
    blicke(g, 0.36, 0.14, 0.66, 0.17, 0.16, SONNE)
    for s in (-1, 1):  # Ohrfächer: innen rot, außen grau, der Bogen fast so lang wie der ganze Kerl
        wurzel, lang = Vector((s * 0.62, 0.05, -0.02)), []
        kontur = kurve([(s * 1.3, -0.55, -0.3), (s * 2.3, -0.2, -0.75), (s * 3.2, 0.7, -1.25), (s * 3.9, 1.9, -1.75), (s * 2.5, 1.5, -1.15), (s * 1.2, 1.0, -0.55)], 11)
        for t in (0.0, 0.5, 0.86, 1.0):
            reihe = []
            for i, p in enumerate(kontur):
                rand = p if i % 2 == 0 else wurzel.lerp(p, 0.92)
                a = wurzel + Vector((0, (i / 10 - 0.5) * 0.5, -(i / 10 - 0.5) * 0.1))
                q = a.lerp(rand, t)
                reihe.append(q + Vector((-s * 0.3, 0, 1)).normalized() * (0.1 if i % 2 else -0.1) * (0.4 + t))
            lang.append(reihe)
        ohr = papier(lang, OHR, '#9a5a4e', (-s * 0.2, 0, 1), dicke=0.06, saum=L)
        ohr.append(rohr([(s * 0.5, 0.16, 0.0), (s * 1.2, 0.68, -0.36), (s * 2.5, 1.42, -1.08), (s * 3.95, 1.99, -1.78)], [0.18, 0.15, 0.1, 0.01], H, n=5))
        if s < 0:
            ohr.append(ring(0.17, 0.035, GOLD, (s * 2.2, -0.36, -0.72), (math.pi / 2, 0, 0), n=10, m=4, glanz=0.8))
        k += wehen(ohr, wurzel, 0.35)
    f.r += setze(k, (0, 0.83, 0.4), (0.16, 0, 0.09), 0.125)
    f.g += setze(g, (0, 0.83, 0.4), (0.16, 0, 0.09), 0.125)
    # Arme: der linke greift vor, der rechte schleift
    e, h = (-0.29, 0.6, 0.0), (-0.24, 0.5, 0.27)
    f.r += [rohr([(-0.09, 0.77, 0.1), (-0.17, 0.76, 0.09), (-0.24, 0.67, 0.03), e], [0.05, 0.046, 0.032, 0.024], H), rohr([e, (-0.28, 0.56, 0.1), h], [0.026, 0.032, 0.016], H),
            zacke((-0.29, 0.61, 0.02), (-0.36, 0.64, -0.12), 0.024, D)]
    f.r.append(rohr([Vector(e).lerp(Vector(h), t) + Vector((0, 0.012 * (0.5 - abs(t - 0.5)), 0)) for t in (0.3, 0.45, 0.7, 0.88)], [0.03, 0.034, 0.029, 0.022], ST, n=6))
    hand(f.r, h, (0.1, -0.12, 1), (0.25, -1, -0.1), H, g=0.088, kruemm=0.36, daumen=1, spreiz=2.2, nagel=BEIN)
    f.meta['arm'] = [0.14, 0.76, 0.08]
    e, h = (0.17, -0.19, -0.1), (0.13, -0.42, 0.05)
    f.a += [rohr([(-0.03, 0.0, 0), (0.04, -0.01, -0.01), (0.11, -0.09, -0.06), e], [0.05, 0.046, 0.032, 0.024], H), rohr([e, (0.165, -0.3, -0.03), h], [0.026, 0.032, 0.016], H),
            zacke((0.17, -0.18, -0.09), (0.24, -0.13, -0.22), 0.024, D)]
    f.a.append(rohr([Vector(e).lerp(Vector(h), t) for t in (0.3, 0.45, 0.7, 0.88)], [0.03, 0.036, 0.031, 0.022], ST, n=6))
    hand(f.a, h, (-0.1, -1, 0.5), (-0.9, 0, 0.5), H, g=0.088, kruemm=0.36, daumen=-1, spreiz=2.0, nagel=BEIN)
    return f


# ---------- Ork: die eine Steinfaust ----------
def ork():
    f = Figur(gross=1.0)
    H, D, K, T, G = '#865044', ASTD, '#c49a86', '#982a2c', '#d8783c'
    f.meta.update(beinX=0.115, beinY=0.6)
    f.b += [rohr([(-0.03, 0.06, 0), (0, 0.02, 0), (0, -0.1, 0.03), (0, -0.25, 0.055)], [0.015, (0.046, 0.055), (0.054, 0.066), (0.03, 0.034)], H),
            eck([(-0.035, -0.27, 0.05), (0.035, -0.27, 0.05), (0, -0.2, 0.115), (0, -0.33, 0.085), (0, -0.27, 0.01)], K),
            rohr([(0, -0.27, 0.05), (0, -0.37, 0.0), (0, -0.54, -0.02)], [(0.028, 0.032), (0.036, 0.046), (0.022, 0.024)], H),
            rohr([(0, -0.4, 0.0), (0, -0.44, -0.005), (0, -0.535, -0.018), (0, -0.55, -0.015)], [0.03, 0.044, 0.034, 0.042], '#54342c', n=6)]
    fuss(f.b, -0.6, H, BEIN, 0.085)
    grätsche(f, 0.13)
    ab = (len(f.r), len(f.g))
    # Leib lehnt gegen das Gewicht der Faust
    f.r += setze(leibform([(-0.1, 0.05, 0.03, 0.04, 0), (0.0, 0.12, 0.07, 0.08, 0), (0.12, 0.078, 0.055, 0.05, 0.0), (0.24, 0.15, 0.11, 0.09, 0.01), (0.36, 0.2, 0.125, 0.12, 0.02), (0.44, 0.15, 0.08, 0.12, 0.02), (0.5, 0.06, 0.05, 0.07, 0.05)], H),
                 (0, 0.6, 0), (0.12, 0, 0.1))
    # Bauchbinde, zweimal gewickelt
    f.r += setze(leibform([(0.03, 0.134, 0.092, 0.094, 0), (0.1, 0.108, 0.078, 0.074, 0), (0.095, 0.094, 0.066, 0.062, 0)], WEIN) + leibform([(0.085, 0.092, 0.068, 0.062, 0), (0.15, 0.108, 0.082, 0.07, 0.003), (0.145, 0.09, 0.068, 0.056, 0)], T) +
                 leibform([(0.093, 0.105, 0.077, 0.073, 0), (0.106, 0.104, 0.076, 0.072, 0)], G), (0, 0.6, 0), (0.12, 0, 0.1))
    # Gürtel mit Schnalle, Plisseeschurz vorn und hinten
    f.r += [rohr([(0, 0.575, 0), (0, 0.6, 0), (0, 0.645, 0)], [(0.12, 0.085), (0.138, 0.1), (0.115, 0.085)], '#3e241e', n=8),
            huelle([(-0.04, 0.6, 0.1), (0.04, 0.6, 0.1), (0, 0.65, 0.095), (0, 0.55, 0.095), (0, 0.6, 0.125)], GOLD, glanz=0.8)]
    # Rücken: Wirbelkamm und gefaltete Schulterblätter
    for i in range(5):
        f.r.append(schuppe((-0.055 + i * 0.012 + (0.02 if i < 2 else 0), 0.98 - i * 0.065, -0.125 + (0, 0.004, 0.02, 0.045, 0.062)[i]), (0.1, -1, 0.25 if i > 1 else 0), (0, 0.2, -1), 0.05 - i * 0.004, 0.095, D, 0.6))
    for s in (-1, 1):
        f.r.append(eck([(s * 0.05 - 0.04, 0.97, -0.115), (s * 0.17 - 0.04, 1.0, -0.075), (s * 0.12 - 0.035, 0.84, -0.09), (s * 0.055 - 0.03, 0.87, -0.1), (s * 0.12 - 0.04, 0.95, -0.14)], '#9c6252'))
    hüftplatten(f, 0.15, 0.6, 0.075, (WEIN, T))
    f.r += wehen(plissee([[(-0.085, 0.585, 0.085), (-0.075, 0.43, 0.13), (-0.055, 0.27, 0.15)], [(0.085, 0.585, 0.085), (0.075, 0.43, 0.13), (0.06, 0.22, 0.15)]], 4, 3, 0.036, T, G, (0, 0, 1), zack=0.04, saum=G), [(x, 0.57, 0.085) for x in (-0.08, 0, 0.08)], 0.5)
    f.r += wehen(plissee([[(0.1, 0.59, -0.08), (0.12, 0.42, -0.15), (0.09, 0.24, -0.22)], [(-0.1, 0.59, -0.08), (-0.12, 0.42, -0.15), (-0.1, 0.2, -0.24)]], 4, 3, 0.04, WEIN, G, (0, 0, -1), zack=0.04, saum=T), [(x, 0.58, -0.08) for x in (-0.09, 0, 0.09)], 0.7)
    # Kragen: zwei Lagen umgeschlagenes Papier
    f.r += halbform([[(0, 1.0, 0.19), (0.09, 1.04, 0.17), (0.13, 1.1, 0.06), (0.08, 1.14, -0.06), (0, 1.15, -0.09)], [(0, 0.87, 0.22), (0.15, 0.95, 0.2), (0.23, 1.06, 0.06), (0.13, 1.08, -0.13), (0, 1.06, -0.17)],
                     [(0, 0.98, 0.12), (0.1, 1.0, 0.1), (0.14, 1.03, 0.02), (0.08, 1.03, -0.08), (0, 1.02, -0.1)]], T, ton=lambda j, i: 1.12 if i % 2 else 0.86)
    f.r += halbform([[(0, 0.885, 0.205), (0.145, 0.96, 0.19), (0.215, 1.055, 0.06), (0.12, 1.08, -0.12), (0, 1.07, -0.16)], [(0, 0.845, 0.225), (0.155, 0.93, 0.205), (0.24, 1.045, 0.06), (0.135, 1.06, -0.135), (0, 1.04, -0.175)],
                     [(0, 0.9, 0.12), (0.12, 0.97, 0.1), (0.18, 1.03, 0.04), (0.1, 1.05, -0.08), (0, 1.04, -0.1)]], G, ton=lambda j, i: 1.1 if i % 2 else 0.9)
    # Kopf mit Unterbiss und Kapuze
    k = gesicht(K, '#7a4a44', nase=0.22, hang=0.02, kiefer=1.72, kinn=0.44, wange=1.12, braue=2.4, schaedel=0.94, flach=0.3)
    haupt = k[:]
    for s in (-1, 1):  # Hauer: ein Paar sichelt bis über die Wangen, daneben ein kleines
        k += [horn((s * 0.4, -0.64, 0.74), (s * 0.82, -0.62, 1.12), (s * 0.78, 0.22, 1.02), 0.15, BEIN, n=6), horn((s * 0.17, -0.6, 0.98), (s * 0.2, -0.45, 1.14), (s * 0.17, -0.2, 1.08), 0.07, BEIN, n=4),
              rohr([(s * 0.41, -0.65, 0.75), (s * 0.5, -0.62, 0.85)], [0.175, 0.16], GOLD, n=6, glanz=0.8)]
        # Wangenbein als Grat, Kriegsbemalung quer über Auge und Kiefer
        k.append(eck([(s * 0.42, -0.16, 0.66), (s * 0.74, 0.1, 0.44), (s * 0.94, 0.22, 0.06), (s * 0.78, -0.14, 0.2), (s * 0.66, -0.04, 0.56)], '#d4ae9a'))
        for i in range(2):
            k += strich(haupt, (s * (0.62 + i * 0.14), -0.52 + i * 0.1, 0.2), (s * 1, 0, 0.6), (0, 1, 0), [(0, -0.2), (s * 0.05, 0), (0, 0.2)], [0.015, 0.06, 0.015], T, n=3, hub=0.03, weit=2)
    k += [eck([(s * 0.02, 0.24, 1.08), (s * 0.1, 0.52, 1.04), (s * 0.84, 0.74, 0.56), (s * 0.62, 0.42, 0.76), (s * 0.3, 0.3, 0.98), (s * 0.4, 0.62, 0.8)], '#5a3430') for s in (-1, 1)]
    for s in (-1, 1):  # Ohren
        k.append(eck([(s * 0.7, 0.2, 0.1), (s * 0.68, -0.2, 0.05), (s * 0.95, 0.02, 0.05), (s * 1.9, 0.56, -0.5), (s * 0.8, 0.0, -0.15)], K))
    schopf = []
    k += [eck([(-0.24, 0.72, -0.3), (0.24, 0.72, -0.3), (0, 0.84, -0.02), (0, 0.6, -0.66), (-0.13, 1.2, -0.3), (0.13, 1.2, -0.3), (0, 1.2, -0.12), (0, 1.12, -0.48)], '#3a2022'),
          rohr([(0, 1.06, -0.28), (0, 1.22, -0.32)], [0.2, 0.2], GOLD, n=7, glanz=0.8)]
    for x, l, b, fa in ((0.0, 1.0, 0.34, T), (-0.3, 0.8, 0.26, WEIN), (0.3, 0.72, 0.26, '#b83a30')):  # Haarknoten: drei Papierschwingen
        schopf += klinge([(x * 0.15, 1.12, -0.28), (x * 0.5, 1.66, -0.5), (x * 1.1, 1.72, -1.2 * l), (x * 1.6, 1.1, -2.0 * l), (x * 1.9, 0.3 + (1 - l), -2.5 * l)], [0.1, b, b * 1.05, b * 0.7, 0], fa, G, (0, 1, -0.3), dicke=0.05, n=7)
    k += wehen(schopf, (0, 1.2, -0.3), 0.7)
    for x, h in ((-0.2, 0.2), (0, 0.32), (0.2, 0.2)):  # Drei Striche auf der Stirn
        k += strich(haupt, (x, 0.66, 0.6), (0, 0.8, 1), (0, 1, 0), [(0, -h * 0.6), (0, 0), (0, h)], [0.05, 0.05, 0.01], T, n=3, hub=0.03, weit=2)
    k += [ring(0.13, 0.03, GOLD, (s * 1.42, 0.18, -0.23), (math.pi / 2, 0, 0), n=10, m=4, glanz=0.8) for s in (-1, 1)]
    g = []
    blicke(g, 0.35, 0.12, 0.62, 0.17, 0.13, SONNE)
    f.r.append(rohr([(-0.03, 1.02, 0.03), (-0.03, 1.13, 0.12)], [0.085, 0.07], H))
    f.r += setze(k, (-0.02, 1.215, 0.19), (-0.1, 0.05, 0.0), 0.158)
    f.g += setze(g, (-0.02, 1.215, 0.19), (-0.1, 0.05, 0.0), 0.158)
    # Linker Arm: dürr, angewinkelt, Krallenhand
    e, h = (-0.4, 0.86, -0.06), (-0.36, 0.72, 0.16)
    f.r += [rohr([(-0.14, 1.03, 0.02), (-0.25, 1.05, 0.01), (-0.34, 0.95, -0.03), e], [0.07, 0.07, 0.05, 0.034], H), rohr([e, (-0.4, 0.8, 0.04), h], [0.036, 0.046, 0.026], H), zacke(e, (-0.47, 0.86, -0.16), 0.03, D),
            rohr([(-0.4, 0.82, 0.0), (-0.395, 0.795, 0.045), (-0.375, 0.755, 0.105), (-0.37, 0.745, 0.125)], [0.04, 0.056, 0.044, 0.036], '#54342c')]
    hand(f.r, h, (0.12, -0.35, 1), (0.8, -0.5, 0), H, g=0.11, kruemm=0.45, daumen=1, spreiz=1.6, nagel=BEIN)
    for i in range(3):
        f.r.append(schuppe((-0.2 - i * 0.045, 1.13 - i * 0.03, 0.015), (-1, -0.75 - i * 0.15, 0), (-0.4, 1, 0), 0.085 - i * 0.008, 0.13, (T, G, T)[i], 0.5))
    # Rechter Arm: trägt eine Faust, größer als der Kopf
    f.meta['arm'] = [0.21, 1.06, 0.02]
    e, h = (0.2, -0.2, -0.05), (0.2, -0.36, 0.05)
    f.a += [rohr([(-0.07, -0.02, 0), (0.05, 0.02, 0), (0.15, -0.08, -0.03), e], [0.08, 0.085, 0.066, 0.05], H), rohr([e, (0.205, -0.27, -0.01), h], [0.05, 0.07, 0.07], H)]
    v = Vector((-0.05, -1, 0.5)).normalized()
    m = Vector((0.24, -0.6, 0.1))
    f.a += [rohr([m - v * x for x in (0.36, 0.33, 0.21, 0.17)], [0.085, 0.13, 0.155, 0.13], '#54342c', n=8),
            rohr([m - v * x for x in (0.315, 0.285)], [0.156, 0.162], G, n=8), rohr([m - v * x for x in (0.25, 0.22)], [0.166, 0.17], G, n=8)]
    n0 = len(f.a)
    steinfaust(f.a, m, 0.225, FELS, v, (0.45, 0.4, 0.8), 1, FELSD)
    hr = f.a[n0]  # Zeichen auf dem Handrücken: offener Kreis mit Dorn
    zv = (0.45, 0.4, 0.8)
    f.a += strich(hr, m - v * 0.045, zv, -v, [(math.sin(w) * 0.085, math.cos(w) * 0.085) for w in (0.7, 1.7, 2.7, 3.7, 4.7, 5.6)], [0.006, 0.016, 0.02, 0.018, 0.014, 0.003], T, n=9, hub=0.007)
    f.a += strich(hr, m - v * 0.045, zv, -v, [(0.0, 0.1), (0.008, 0.02), (0, -0.045)], [0.004, 0.017, 0.003], T, n=3, hub=0.007)
    for i in range(4):  # Schulterschuppen
        f.a.append(schuppe((0.0 + i * 0.05, 0.1 - i * 0.03 - (i > 2) * 0.02, -0.005), (1, -0.45 - i * 0.28, 0), (0.4, 1, 0), 0.125 - i * 0.012, 0.15, (T, G, T, WEIN)[i], 0.55))
    neige(f, ab, (0, 0.6, 0), (0.24, 0.12, 0.08))
    return f


# ---------- Schildträger: der Schild ----------
def schild():
    f = Figur(gross=1.05, schwung=0.45)
    H, D, K, P, P2 = '#7a4c46', ASTD, '#b4968e', '#6c5466', '#8c7280'
    f.meta.update(beinX=0.12, beinY=0.56)
    f.b += [rohr([(-0.03, 0.06, 0), (0, 0.02, 0), (0, -0.09, 0.04), (0, -0.23, 0.08)], [0.015, (0.042, 0.05), (0.048, 0.06), (0.026, 0.03)], H),
            eck([(-0.032, -0.25, 0.07), (0.032, -0.25, 0.07), (0, -0.17, 0.135), (0, -0.31, 0.1), (0, -0.25, 0.03)], GOLD, glanz=0.5),
            rohr([(0, -0.24, 0.07), (0, -0.34, 0.01), (0, -0.5, -0.02)], [(0.024, 0.028), (0.032, 0.04), (0.02, 0.022)], H),
            eck([(-0.034, -0.31, 0.055), (0.034, -0.31, 0.055), (0, -0.29, 0.085), (-0.026, -0.47, 0.012), (0.026, -0.47, 0.012), (0, -0.48, 0.045), (0, -0.38, 0.075)], P2)]
    fuss(f.b, -0.56, H, BEIN, 0.078)
    grätsche(f, 0.1)
    # Gebückter Leib
    f.r.append(rohr([(0, 0.48, -0.02), (0, 0.56, -0.03), (0, 0.67, -0.05), (0, 0.8, -0.06), (0, 0.92, -0.01), (0, 0.98, 0.07)], [(0.05, 0.04), (0.11, 0.08), (0.07, 0.055), (0.14, 0.1), (0.15, 0.1), (0.05, 0.045)], H, n=8))
    f.r += [rohr([(0, 0.545, -0.025), (0, 0.6, -0.035)], [(0.128, 0.096), (0.112, 0.085)], '#3e241e', n=8), huelle([(-0.035, 0.575, 0.065), (0.035, 0.575, 0.065), (0, 0.615, 0.06), (0, 0.53, 0.06), (0, 0.575, 0.09)], GOLD, glanz=0.8)]
    hüftplatten(f, 0.145, 0.575, 0.066, (P, P2), -0.02)
    f.r += wehen(plissee([[(-0.08, 0.56, 0.055), (-0.07, 0.42, 0.1), (-0.05, 0.28, 0.12)], [(0.08, 0.56, 0.055), (0.07, 0.42, 0.1), (0.05, 0.25, 0.12)]], 3, 3, 0.03, WEIN, GOLD, (0, 0, 1), zack=0.03, saum=GOLD), [(x, 0.56, 0.055) for x in (-0.08, 0, 0.08)], 0.45)
    f.r += wehen(plissee([[(0.11, 0.57, -0.1), (0.14, 0.42, -0.17), (0.12, 0.27, -0.22)], [(-0.11, 0.57, -0.1), (-0.14, 0.42, -0.17), (-0.13, 0.24, -0.24)]], 4, 3, 0.036, WEIN, GOLD, (0, 0, -1), zack=0.035, saum=GOLD), [(x, 0.56, -0.1) for x in (-0.1, 0, 0.1)], 0.65)
    for j in range(4):  # Rückenpanzer aus überlappenden Schindeln
        y = 0.7 + j * 0.075
        for x in ((-0.08, 0.0, 0.08) if j % 2 else (-0.042, 0.042)):
            f.r.append(schuppe((x, y + 0.03, -0.165 + max(0, j - 2) * 0.03 + abs(x) * 0.4), (x * 1.2, -1, -0.2), (x * 3, 0.2, -1), 0.054, 0.11, ('#8c7280', P, '#a88e98', GOLD)[j], 0.45, ))
    # Kopf: späht am Schild vorbei, Helm mit langem Nackenhorn
    k = gesicht(K, '#6a4448', nase=0.42, hang=0.2, kiefer=0.95, kinn=0.1, wange=1.0, braue=1.4)
    k += halbform([[(0, 0.36, 1.06), (0.4, 0.5, 0.86), (0.8, 0.36, 0.3), (0.84, -0.3, 0.06), (0.7, -0.62, -0.2)], [(0, 0.5, 1.14), (0.42, 0.66, 0.92), (0.9, 0.42, 0.32), (0.94, -0.42, 0.06), (0.8, -0.78, -0.26)],
                   [(0, 1.12, 0.6), (0.4, 1.0, 0.44), (0.86, 0.6, -0.1), (0.9, 0.0, -0.3), (0.72, -0.6, -0.56)], [(0, 1.42, -0.2), (0.26, 1.14, -0.36), (0.66, 0.7, -0.66), (0.68, 0.1, -0.8), (0.46, -0.5, -0.86)],
                   [(0, 1.56, -1.1), (0.12, 1.36, -1.1), (0.28, 1.0, -1.05), (0.26, 0.6, -1.0), (0.16, 0.1, -0.95)], [(0, 1.96, -2.5), (0.01, 1.95, -2.5), (0.02, 1.93, -2.5), (0.01, 1.9, -2.5), (0, 1.88, -2.5)]],
                  P, lambda j, i: GOLD if j == 0 else P2 if i == 0 else None, glanz=0.3, ton=lambda j, i: (1.08, 0.92)[(i + j) % 2])
    # Helmzier: goldenes Sichelpaar ragt über den Schildrand, roter Schweif fällt bis zur Hüfte
    for s in (-1, 1):
        k += klinge([(s * 0.12, 0.8, 0.95), (s * 0.85, 1.6, 0.8), (s * 1.35, 2.9, 0.5), (s * 0.95, 4.4, 0.35)], [0.12, 0.27, 0.22, 0.0], GOLD, '#b87a24', (0, 0, 1), n=6, dicke=0.09)
    k.append(eck([(-0.2, 0.75, 1.0), (0.2, 0.75, 1.0), (0, 1.25, 0.9), (0, 0.45, 1.12), (0, 0.8, 1.26)], '#ff7a2a'))
    k.append(rohr([(0, 1.2, -0.5), (0, 1.75, -0.7)], [0.26, 0.2], GOLD, n=6, glanz=0.7))
    schweif = []
    for x, l, b, fa in ((-0.45, 0.82, 0.42, WEIN), (0.45, 0.9, 0.42, WEIN), (0.0, 1.0, 0.5, '#b0302c')):
        schweif += klinge([(x * 0.2, 1.6, -0.66), (x * 0.8, 3.0, -1.2), (x * 1.3, 2.7, -2.5), (x * 1.5, 0.6, -3.3 * l), (x * 1.4, -1.8 * l, -3.1), (x * 1.9, -4.4 * l, -3.7)], [0.1, b, b * 1.1, b * 0.9, b * 0.7, 0], fa, '#d8783c', (0, 1, -0.6), n=9, dicke=0.07, kante='#e08a4a')
    k += wehen(schweif, (0, 1.6, -0.66), 0.8)
    g = []
    blicke(g, 0.35, 0.12, 0.63, 0.18, 0.14, SONNE)
    f.r.append(rohr([(0.0, 0.93, 0.0), (0.05, 1.03, 0.07), (0.125, 1.11, 0.11)], [0.07, 0.05, 0.045], H))
    f.r += setze(k, (0.16, 1.185, 0.14), (0.14, 0.0, -0.14), 0.112)
    f.g += setze(g, (0.16, 1.185, 0.14), (0.14, 0.0, -0.14), 0.112)
    # Der Schild: höher als sein Träger, goldener Faltrahmen mit Kerben, Miura-Feld
    aussen = [(0, 0.76), (0.1, 0.6), (0.25, 0.52), (0.37, 0.34), (0.33, 0.22), (0.36, 0.1), (0.27, -0.24), (0.17, -0.36), (0.14, -0.5), (0, -0.76)]
    innen = [(0, 0.6), (0.075, 0.49), (0.19, 0.42), (0.28, 0.29), (0.265, 0.2), (0.275, 0.08), (0.2, -0.2), (0.125, -0.3), (0.1, -0.42), (0, -0.59)]
    w = []

    def wölb(x, y, z):
        return Vector((x, y, z - 1.1 * x * x - 0.1 * y * y))
    for farbe, ringe, gl in ((GOLD, ((1.0, 0, 0.0), (0.4, 0.6, 0.06), (0.0, 1.0, 0.03)), 0.7),):
        n = len(aussen)
        for s in (-1, 1):
            v, fl, to = [], [], []
            for (ax, ay), (ix, iy) in zip(aussen, innen):
                for a, b, z in ringe:
                    v.append(wölb(s * (ax * a + ix * b), ay * a + iy * b, z))
                v.append(wölb(s * ix * 0.98, iy * 0.98, -0.03))
                v.append(wölb(s * ax * 0.98, ay * 0.98, -0.03))
            for i in range(n - 1):
                for q in range(5):
                    a, b = i * 5 + q, i * 5 + (q + 1) % 5
                    fl.append([a, a + 5, b + 5, b] if s < 0 else [b, b + 5, a + 5, a])
                    to.append((1.0, 1.16, 0.9, 0.6, 0.8)[q] * (1.07 if i % 2 else 0.95))
            w.append(flachform(v, fl, farbe, to, glanz=gl))
    reihen, spalten = 9, 9
    g = []
    for j in range(reihen):  # Miura-Faltung: Zickzack in beiden Richtungen
        y = 0.62 - j / (reihen - 1) * 1.24
        b = next((innen[i][0] + (innen[i + 1][0] - innen[i][0]) * (innen[i][1] - y) / (innen[i][1] - innen[i + 1][1]) for i in range(len(innen) - 1) if innen[i + 1][1] <= y <= innen[i][1]), 0.01)
        g.append([wölb((i / (spalten - 1) * 2 - 1) * b * 1.1, y + (0.035 if i % 2 else -0.035) * (0 < j < reihen - 1), 0.012 + 0.07 * (1 - abs(i / 4 - 1)) + (0.014 if j % 2 else -0.014) * (0 < i < spalten - 1)) for i in range(spalten)])
    w += papier(g, P2, '#4a3434', (0, 0, 1), dicke=0.03, ton=(1.2, 0.76))
    v = [wölb(q * x * 1.03, y * 1.02, 0.0) for x, y in innen for q in (-1, 0, 1)]
    w.append(flachform(v, [f for i in range(9) for f in ([i * 3, i * 3 + 3, i * 3 + 4, i * 3 + 1], [i * 3 + 1, i * 3 + 4, i * 3 + 5, i * 3 + 2])], '#4a3440'))
    # Mittelgrat mit Siegel
    w += [eck([(0, 0.56, 0.08), (-0.022, 0.3, 0.09), (0.022, 0.3, 0.09), (0, 0.3, 0.125), (0, 0.1, 0.1)], GOLD, glanz=0.8), eck([(0, -0.56, 0.04), (-0.022, -0.2, 0.08), (0.022, -0.2, 0.08), (0, -0.2, 0.12), (0, 0.0, 0.1)], GOLD, glanz=0.8),
          huelle([(-0.1, 0.05, 0.085), (0.1, 0.05, 0.085), (0, 0.21, 0.085), (0, -0.11, 0.085), (-0.055, 0.05, 0.125), (0.055, 0.05, 0.125), (0, 0.14, 0.125), (0, -0.04, 0.125)], GOLD, glanz=0.8)]
    feld = [o for o in w if o.c == P2]
    for s in (-1, 1):  # Der Schild schaut: Brauen und Augenschlitze, Runenkerben darunter
        w += strich(feld, (0, 0.24, 0.05), (0, 0, 1), (0, 1, 0), [(s * 0.04, -0.03), (s * 0.12, 0.03), (s * 0.2, 0.12)], [0.012, 0.026, 0.004], GOLD, n=4, hub=0.012, glanz=0.6)
        w += strich(feld, (0, 0.17, 0.05), (0, 0, 1), (0, 1, 0), [(s * 0.07, -0.02), (s * 0.13, 0.015), (s * 0.19, 0.06)], [0.004, 0.024, 0.003], '#2c1422', n=4, hub=0.01)
        for i in range(3):
            w += strich(feld, (0, -0.1 - i * 0.075, 0.05), (0, 0, 1), (0, 1, 0), [(s * 0.05, -0.045), (s * 0.1, -0.01), (s * (0.17 - i * 0.02), 0.04)], [0.003, 0.012, 0.003], '#43303c', n=3, hub=0.008)
    for y, b in ((0.3, 0.26), (-0.2, 0.18)):  # Innenseite: Spanten mit Goldnieten
        w.append(rohr([wölb(x * b, y, -0.035) for x in (-1, -0.5, 0, 0.5, 1)], [(0.022, 0.016)] * 5, '#7a5238', n=4))
        w += [huelle([wölb(x * b, y, -0.035) + Vector(q) for q in ((-0.022, 0, 0), (0.022, 0, 0), (0, 0.022, 0), (0, -0.022, 0), (0, 0, -0.03), (0, 0, 0.01))], GOLD, glanz=0.8) for x in (-0.55, 0.55)]
    glut = [eck([(-0.052, 0.05, 0.12), (0.052, 0.05, 0.12), (0, 0.135, 0.12), (0, -0.035, 0.12), (0, 0.05, 0.17)], '#ff5a20')]
    for s in (-1, 1):  # Zacken aus dem Rahmen
        w.append(eck([(s * 0.3, 0.44, -0.12), (s * 0.36, 0.33, -0.15), (s * 0.31, 0.37, -0.06), (s * 0.33, 0.38, -0.16), (s * 0.46, 0.5, -0.2)], GOLD, glanz=0.7))
    lage_s = dict(ort=(-0.19, 0.8, 0.32), dreh=(-0.17, -0.3, 0.16))
    f.r += setze(w, **lage_s)
    f.g += setze(glut, **lage_s)
    # Linker Arm trägt ihn: Unterarm quer, Hand am Griff
    e = (-0.34, 0.8, 0.02)
    f.r += [rohr([(-0.1, 0.93, -0.01), (-0.2, 0.95, -0.02), (-0.29, 0.88, -0.01), e], [0.062, 0.062, 0.044, 0.032], H), rohr([(-0.02, 0.7, 0.29), (-0.02, 0.93, 0.27)], [0.02, 0.02], '#3e241e', n=5)]
    h = griff(f.r, (-0.02, 0.81, 0.28), (0, 1, -0.08), (-1, 0, -0.6), 0.02, K, g=0.1, dreh=-1)
    f.r += [rohr([e, (-0.24, 0.79, 0.12), h], [0.034, 0.042, 0.026], H)]
    for i in range(3):
        f.r.append(schuppe((-0.12 - i * 0.05, 1.03 - i * 0.02, -0.02), (-1, -0.5 - i * 0.3, 0), (-0.4, 1, 0), 0.1 - i * 0.008, 0.13, (P2, GOLD, P)[i], 0.5))
    # Waffenarm mit Glefe
    f.meta['arm'] = [0.18, 0.95, -0.02]
    s0 = Vector((0.2, -0.3, 0.12))
    ac = Vector((0.04, 1, 0.1)).normalized()
    h = griff(f.a, s0, ac, (-0.7, 0, -1), 0.018, K, g=0.1)
    e = (0.17, -0.2, -0.09)
    f.a += [rohr([(-0.06, 0, 0), (0.03, 0.01, 0), (0.12, -0.09, -0.04), e], [0.06, 0.062, 0.044, 0.032], H), rohr([e, (0.17, -0.25, -0.01), h], [0.034, 0.042, 0.026], H),
            rohr([s0 - ac * 0.5, s0, s0 + ac * 0.72], [0.012, 0.019, 0.016], '#54342c', n=6), zacke(s0 - ac * 0.48, s0 - ac * 0.6, 0.022, GOLD)]
    b0 = s0 + ac * 0.72
    f.a += [eck([b0 + Vector(q) for q in ((-0.03, -0.03, 0), (0.03, -0.03, 0), (0, -0.03, 0.03), (0, -0.03, -0.03), (-0.045, 0.02, 0), (0.045, 0.02, 0), (0, 0.05, 0.03), (0, 0.05, -0.03))], GOLD, glanz=0.8),
            eck([b0 + Vector(q) for q in ((-0.02, 0.02, 0), (0.05, 0.05, 0), (0.085, 0.14, 0), (0.0, 0.34, 0), (-0.022, 0.14, 0), (0.02, 0.13, 0.02), (0.02, 0.13, -0.02))], '#e4d8dc', glanz=0.7)]
    qu = []
    quaste(qu, b0 + Vector((0.024, -0.06, 0.012)), 0.17, '#b0302c')
    f.a += wehen(qu, b0 + Vector((0.024, -0.04, 0.012)), 0.7)
    for i in range(3):
        f.a.append(schuppe((-0.03 + i * 0.048, 0.085 - i * 0.025, 0), (1, -0.5 - i * 0.3, 0), (0.4, 1, 0), 0.1 - i * 0.008, 0.13, (P2, GOLD, P)[i], 0.5))
    return f


# ---------- Dunkelelf: der Umhang ----------
def elf():
    f = Figur(gross=1.02, schwung=0.95)
    H, D, K = '#5c3446', '#46263a', '#7e5068'
    U, UD, UH, INN = '#78307a', '#50235a', '#8a3a88', '#c8507e'
    f.meta.update(beinX=0.085, beinY=0.72)
    f.b += [rohr([(-0.02, 0.05, 0), (0, 0.015, 0), (0, -0.12, 0.05), (0, -0.32, 0.12)], [0.01, (0.032, 0.04), (0.038, 0.046), (0.018, 0.022)], H),
            eck([(-0.022, -0.33, 0.115), (0.022, -0.33, 0.115), (0, -0.25, 0.165), (0, -0.4, 0.13), (0, -0.33, 0.085)], INN),
            rohr([(0, -0.33, 0.115), (0, -0.45, 0.03), (0, -0.67, -0.06)], [(0.018, 0.022), (0.025, 0.034), (0.013, 0.015)], H, n=5),
            zacke((0, -0.58, -0.02), (0, -0.52, -0.13), 0.013, D),
            rohr([(0, -0.45, 0.03), (0, -0.5, 0.01), (0, -0.58, -0.022), (0, -0.62, -0.04)], [(0.028, 0.036), (0.024, 0.031), (0.024, 0.028), (0.018, 0.021)], UD, n=5), rohr([(0, -0.5, 0.01), (0, -0.52, 0.002)], [(0.03, 0.036), (0.03, 0.035)], INN, n=5),
            eck([(-0.024, -0.72, 0.03), (0.024, -0.72, 0.03), (-0.014, -0.69, -0.06), (0.014, -0.69, -0.06), (0, -0.63, -0.05), (0, -0.715, 0.17), (0, -0.67, 0.05)], D), zacke((0, -0.68, -0.05), (0, -0.72, -0.1), 0.012, D)]
    grätsche(f, 0.07)
    # Leib nach vorn geworfen
    f.r.append(rohr([(0, 0.64, -0.01), (0, 0.73, -0.01), (0, 0.83, 0.03), (0, 0.94, 0.1), (0, 1.02, 0.18), (0, 1.07, 0.27)], [(0.03, 0.03), (0.082, 0.06), (0.046, 0.04), (0.1, 0.075), (0.105, 0.07), (0.034, 0.034)], H, n=8))
    f.r += [rohr([(0, 0.71, -0.01), (0, 0.755, 0.0)], [(0.092, 0.072), (0.082, 0.064)], UD, n=8), huelle([(-0.028, 0.735, 0.062), (0.028, 0.735, 0.062), (0, 0.77, 0.062), (0, 0.69, 0.055), (0, 0.735, 0.085)], GOLD, glanz=0.8)]
    for s in (-1, 1):  # Überkreuzte Brustbinde
        f.r.append(rohr([(s * 0.1, 1.05, 0.2), (s * 0.03, 0.93, 0.19), (-s * 0.06, 0.8, 0.09)], [(0.022, 0.012), (0.024, 0.012), (0.018, 0.01)], INN if s > 0 else UD, n=4))
    f.r += wehen(klinge([(0.02, 0.72, 0.07), (0.03, 0.56, 0.12), (0.01, 0.42, 0.1), (0.04, 0.28, 0.16)], [0.05, 0.055, 0.045, 0], U, INN, (0, 0, 1), kante='#d8749c'), (0.02, 0.72, 0.07), 0.5)
    f.r += wehen(klinge([(0, 0.72, -0.07), (-0.02, 0.58, -0.2), (0.02, 0.48, -0.32), (-0.03, 0.4, -0.5)], [0.07, 0.08, 0.06, 0], UD, INN, (0, 0.5, -1), kante='#d8749c'), (0, 0.72, -0.07), 0.8)
    # Maske: spitz wie ein Rabenschnabel
    k = gesicht(K, '#2c1220', nase=0.62, hang=0.5, kiefer=0.62, kinn=0.12, wange=0.9, braue=1.6)
    k += [eck([(s * 0.03, 0.24, 1.02), (s * 0.12, 0.42, 1.0), (s * 0.74, 0.72, 0.56), (s * 0.5, 0.42, 0.74)], D) for s in (-1, 1)]
    k += [eck([(s * 0.7, 0.1, 0.1), (s * 0.66, -0.2, 0.05), (s * 0.85, 0.0, 0.0), (s * 1.9, 0.5, -0.9), (s * 0.7, 0.0, -0.2)], K) for s in (-1, 1)]
    g = []
    blicke(g, 0.36, 0.14, 0.68, 0.21, 0.17, SONNE, 0.5)
    f.r += setze(k, (0, 1.065, 0.38), (0.02, 0, -0.08), 0.1)
    f.g += setze(g, (0, 1.065, 0.38), (0.02, 0, -0.08), 0.1)
    # Kapuze: breit wie ein Rochen, spitze Krempe, innen rosenrot
    halb = [[(0, 1.186, 0.74), (0.008, 1.184, 0.735), (0.016, 1.181, 0.725), (0.022, 1.176, 0.71)],
            [(0, 1.275, 0.5), (0.1, 1.25, 0.48), (0.19, 1.19, 0.42), (0.235, 1.12, 0.36)],
            [(0, 1.35, 0.24), (0.15, 1.31, 0.22), (0.29, 1.22, 0.14), (0.37, 1.07, 0.08)],
            [(0, 1.39, -0.06), (0.16, 1.35, -0.08), (0.31, 1.22, -0.14), (0.4, 1.06, -0.18)],
            [(0, 1.36, -0.34), (0.13, 1.32, -0.35), (0.25, 1.2, -0.38), (0.32, 1.02, -0.4)]]
    voll = [[(-x, y, z) for x, y, z in r[:0:-1]] + r for r in halb]
    f.r += papier(voll, U, INN, (0, 1, 0), dicke=0.016, mitte=3, ton=(1.1, 0.88))
    for s in (-1, 1):  # Krempe umgeschlagen
        rand = [Vector((s * r[-1][0], r[-1][1], r[-1][2])) for r in halb]
        ein = [Vector((s * r[-2][0], r[-2][1], r[-2][2])).lerp(q, 0.72) + Vector((0, 0.012, 0)) for r, q in zip(halb, rand)]
        f.r += papier([ein, [q + Vector((s * 0.012, -0.012, 0)) for q in rand]], INN, INN, (s, 1, 0), dicke=0.02, ton=(1.1, 0.95))
    # Lamellen: laufen von der Krempe über den Scheitel und im Bogen nach hinten hinab
    schwingen, fest = [], []
    for x, xe, y2, z2, b, farbe in ((-0.32, -0.5, 0.2, -0.56, 0.115, UD), (0.32, 0.5, 0.42, -0.72, 0.115, UD), (-0.17, -0.3, 0.42, -0.86, 0.12, U), (0.17, 0.27, 0.66, -0.98, 0.12, U), (0.0, 0.03, 0.52, -1.08, 0.135, UH)):
        q = abs(x)
        weg = [(x * 0.25, 1.19 - q * 0.02, 0.8 - q * 0.8), (x * 0.8, 1.335 - q * 0.36, 0.38 - q * 0.3), (x * 1.08, 1.44 - q * q * 2.6, 0.0), (x * 1.2, 1.43 - q * q * 3.0, -0.36),
               (x * 1.25, 1.22 - q * 0.4, -0.66 + q * 0.2), ((x * 1.25 + xe) / 2, (1.1 + y2) / 2 - q * 0.25, (-0.8 + z2) / 2 - 0.08 + q * 0.2), (xe, y2, z2)]
        fest += weg[:4]
        blattl = klinge(weg, [0.012, b * 0.75, b * 1.15, b * 1.2, b * 1.05, b * 0.7, 0.0], farbe, INN, (0, 1, -0.25), first=0.42, n=10, kante='#d8749c')
        # Falterauge auf jeder Schwinge
        mal = Vector(weg[4]).lerp(Vector(weg[5]), 0.45)
        ab = Vector(weg[4]) - Vector(weg[5])
        for hoch_, br, fa, hub in ((0.13, 0.05, INN, 0.006), (0.075, 0.03, '#2a1030', 0.011), (0.035, 0.013, SONNE, 0.016)):
            blattl += strich(blattl[:1], mal, (0, 0.45, -1), ab, [(0, -hoch_), (0, 0), (0, hoch_ * 0.7)], [0.002, br, 0.002], fa, n=3, hub=hub)
        schwingen += blattl
    f.r += wehen(schwingen, fest, 1.0)
    for s in (-1, 1):  # Zwei Kopfsicheln
        f.r += wehen(klinge([(s * 0.09, 1.35, 0.16), (s * 0.13, 1.5, -0.12), (s * 0.18, 1.6 - (s > 0) * 0.03, -0.44), (s * 0.2, 1.56 - (s > 0) * 0.05, -0.78 - (s > 0) * 0.08)], [0.004, 0.034, 0.026, 0], UH, INN, (s * 0.3, 1, 0), n=5), (s * 0.11, 1.42, 0.05), 0.7)
    # Linker Arm: greift voraus
    e, h = (-0.24, 0.84, 0.18), (-0.21, 0.88, 0.44)
    f.r += [rohr([(-0.07, 1.0, 0.16), (-0.13, 1.0, 0.16), (-0.2, 0.91, 0.15), e], [0.036, 0.034, 0.022, 0.016], H), rohr([e, (-0.235, 0.85, 0.27), h], [0.018, 0.024, 0.012], H, n=5), zacke(e, (-0.29, 0.8, 0.06), 0.017, D),
            rohr([(-0.236, 0.848, 0.24), (-0.23, 0.858, 0.31), (-0.217, 0.873, 0.39)], [0.024, 0.03, 0.022], INN, n=5)]
    hand(f.r, h, (0.1, 0.05, 1), (0.2, -1, 0), K, g=0.078, kruemm=0.4, daumen=1, spreiz=1.8, nagel=BEIN)
    # Waffenarm: Sicheldolch
    f.meta['arm'] = [0.12, 1.01, 0.16]
    p = Vector((0.13, -0.42, 0.1))
    ac = Vector((0.12, -0.25, 1)).normalized()
    h = griff(f.a, p, ac, (-0.2, 1, 0), 0.014, K, g=0.08, nagel=BEIN)
    e = (0.16, -0.2, -0.1)
    f.a += [rohr([(-0.03, 0, 0), (0.02, 0, 0), (0.1, -0.1, -0.05), e], [0.036, 0.034, 0.022, 0.016], H), rohr([e, (0.155, -0.27, -0.03), h], [0.018, 0.024, 0.012], H, n=5), zacke(e, (0.21, -0.16, -0.2), 0.017, D),
            rohr([p - ac * 0.07, p + ac * 0.06], [0.014, 0.014], '#3e241e', n=5), eck([p + ac * 0.055 + Vector(q) for q in ((-0.03, 0, 0), (0.03, 0, 0), (0, 0.045, 0), (0, -0.045, 0), (0, 0, 0.025))], GOLD, glanz=0.8)]
    f.a += klinge([p + ac * 0.06, p + ac * 0.17 + Vector((0, -0.03, 0)), p + ac * 0.29 + Vector((0, -0.02, 0)), p + ac * 0.42 + Vector((0, 0.07, 0))], [0.02, 0.034, 0.03, 0], '#e6dcf0', '#b8a4cc', (1, 0, 0), quer=(0, 1, 0), first=0.3, dicke=0.014)
    return f


# ---------- Troll: die Felsarme ----------
def troll():
    f = Figur(gross=1.3, schwung=0.5)
    H, D, K, T = AST, ASTD, '#c4a8a0', '#78263a'
    f.meta.update(beinX=0.14, beinY=0.66)
    f.b += [rohr([(-0.03, 0.06, 0), (0, 0.02, 0), (0, -0.12, 0.02), (0, -0.3, 0.05)], [0.015, (0.044, 0.052), (0.05, 0.06), (0.028, 0.032)], H),
            eck([(-0.038, -0.32, 0.045), (0.038, -0.32, 0.045), (0, -0.23, 0.11), (0, -0.4, 0.08), (0, -0.32, 0.0)], K),
            rohr([(0, -0.31, 0.045), (0, -0.42, 0.0), (0, -0.6, -0.02)], [(0.026, 0.03), (0.034, 0.042), (0.022, 0.024)], H)]
    fuss(f.b, -0.66, D, BEIN, 0.09)
    grätsche(f, 0.14)
    ab = (len(f.r), len(f.g))
    # Dürrer Leib, Rippen, breites Joch
    f.r += leibform([(0.56, 0.05, 0.035, 0.035, 0), (0.66, 0.12, 0.075, 0.075, 0), (0.78, 0.062, 0.05, 0.045, -0.01), (0.92, 0.13, 0.09, 0.08, 0.0), (1.06, 0.21, 0.12, 0.12, 0.02), (1.16, 0.2, 0.08, 0.13, 0.01), (1.22, 0.08, 0.05, 0.08, 0.04)], H)
    for i in range(3):  # Rippenfalten
        y, b = 0.9 + i * 0.055, 0.08 + i * 0.03
        for s in (-1, 1):
            f.r.append(eck([(s * 0.015, y, 0.098 + i * 0.012), (s * b, y + 0.035, 0.07 + i * 0.012), (s * 0.02, y + 0.022, 0.1 + i * 0.012), (s * b * 0.6, y + 0.002, 0.105 + i * 0.013)], K))
    f.r += [rohr([(0, 0.63, 0), (0, 0.665, 0), (0, 0.71, 0)], [(0.12, 0.08), (0.14, 0.098), (0.115, 0.08)], '#3e241e', n=8), huelle([(-0.045, 0.67, 0.095), (0.045, 0.67, 0.095), (0, 0.72, 0.09), (0, 0.61, 0.09), (0, 0.67, 0.125)], GOLD, glanz=0.8)]
    hüftplatten(f, 0.165, 0.67, 0.078, (WEIN, T))
    f.r += wehen(plissee([[(-0.09, 0.65, 0.085), (-0.075, 0.46, 0.13), (-0.06, 0.26, 0.14)], [(0.09, 0.65, 0.085), (0.075, 0.46, 0.13), (0.05, 0.2, 0.14)]], 4, 3, 0.036, T, '#d8783c', (0, 0, 1), zack=0.05, saum='#d8783c'), [(x, 0.64, 0.085) for x in (-0.09, 0, 0.09)], 0.45)
    f.r += wehen(plissee([[(0.11, 0.65, -0.08), (0.14, 0.46, -0.15), (0.1, 0.24, -0.22)], [(-0.11, 0.65, -0.08), (-0.14, 0.46, -0.15), (-0.12, 0.2, -0.24)]], 4, 3, 0.04, WEIN, '#d8783c', (0, 0, -1), zack=0.05, saum='#d8783c'), [(x, 0.64, -0.08) for x in (-0.1, 0, 0.1)], 0.6)
    # Joch: zwei gefaltete Schärpen laufen vom Hals über die Schultern
    f.r += halbform([[(0, 1.12, 0.17), (0.08, 1.18, 0.16), (0.12, 1.25, 0.05), (0.07, 1.28, -0.08), (0, 1.29, -0.11)], [(0, 0.98, 0.2), (0.17, 1.08, 0.19), (0.26, 1.24, 0.04), (0.15, 1.24, -0.16), (0, 1.2, -0.2)],
                     [(0, 1.08, 0.1), (0.12, 1.12, 0.1), (0.18, 1.16, 0.0), (0.1, 1.16, -0.1), (0, 1.15, -0.12)]], T, ton=lambda j, i: 1.1 if i % 2 else 0.86)
    f.r += halbform([[(0, 1.0, 0.19), (0.165, 1.09, 0.18), (0.25, 1.235, 0.04)], [(0, 0.95, 0.205), (0.18, 1.06, 0.195), (0.275, 1.225, 0.04)], [(0, 1.02, 0.1), (0.14, 1.1, 0.1), (0.2, 1.2, 0.0)]], '#d8783c')
    f.r += wehen(klinge([(0.05, 1.24, -0.16), (0.06, 1.02, -0.26), (0.0, 0.78, -0.28), (0.05, 0.5, -0.42)], [0.1, 0.12, 0.09, 0], T, '#d8783c', (0, 0, -1), n=6, kante='#d8783c'), (0.05, 1.22, -0.16), 0.7)
    # Winziger Kopf, tief zwischen den Schultern vorgestreckt
    k = gesicht(K, '#6a4448', nase=0.5, hang=0.36, kiefer=0.9, kinn=0.16, wange=1.0, braue=1.6)
    k += [horn((s * 0.24, -0.6, 0.66), (s * 0.34, -0.44, 0.84), (s * 0.3, -0.16, 0.8), 0.07, BEIN, n=4) for s in (-1, 1)]
    k += halbform([[(0, 0.5, 0.92), (0.42, 0.6, 0.78), (0.78, 0.34, 0.28), (0.74, -0.2, 0.0), (0.6, -0.8, -0.1)], [(0, 0.66, 1.16), (0.46, 0.76, 0.86), (0.92, 0.4, 0.3), (0.9, -0.3, 0.02), (0.74, -1.02, -0.08)],
                   [(0, 1.16, 0.4), (0.42, 1.0, 0.24), (0.92, 0.5, -0.2), (0.92, -0.2, -0.4), (0.66, -0.96, -0.5)], [(0, 1.44, -0.4), (0.26, 1.14, -0.56), (0.62, 0.6, -0.86), (0.58, -0.1, -0.92), (0.4, -0.8, -0.8)],
                   [(0, 1.74, -1.3), (0.12, 1.5, -1.24), (0.2, 1.16, -1.16), (0.16, 0.8, -1.1), (0.1, 0.4, -1.0)], [(0, 2.1, -2.7), (0.01, 2.08, -2.7), (0.02, 2.04, -2.7), (0.01, 2.0, -2.7), (0, 1.98, -2.7)]],
                  WEIN, lambda j, i: '#d8783c' if j == 0 else None, ton=lambda j, i: (1.1, 0.9)[(i + j) % 2])
    g = []
    blicke(g, 0.36, 0.13, 0.64, 0.19, 0.15, SONNE)
    f.r.append(rohr([(0, 1.17, 0.04), (0.02, 1.26, 0.11), (0.05, 1.33, 0.17)], [0.075, 0.05, 0.045], H))
    f.r += setze(k, (0.05, 1.375, 0.2), (0.12, -0.3, -0.16), 0.112)
    f.g += setze(g, (0.05, 1.375, 0.2), (0.12, -0.3, -0.16), 0.112)

    # Arme aus gespaltenen Findlingen, mit Gold geflickt. g: Größe, der eine schleift am Boden, der andere holt aus
    def felsarm(liste, s, o, schulter, unter, faustort, vor, g):
        q = lambda p: Vector(o) + Vector((s * p[0], p[1], p[2]))
        a = findling(0.25 * g, FELS, q(schulter), (1.12, 1.0, 1.05), 12, dreh=(0.3, s * 0.4, s * 0.3))
        innen = q(schulter).x - s * 0.15 * g  # zum Hals hin glatt abgeschlagen, damit nichts durch den Ärmel sticht
        a.v = [Vector((max(p.x * s, innen * s) * s, p.y, p.z)) for p in a.v]
        b = findling(0.235 * g, FELSD, q(unter), (1.0, 1.25, 1.0), 12, dreh=(0.2, s * 0.8, s * 0.15))
        liste += [a, b, goldnaht(b, (s * 0.3, 0.2, 1), 5, 0.016 * g)]
        liste.append(rohr([q((-0.14, -0.02, 0)), q((0.02, 0, 0)), q(schulter)], [0.09, 0.1, 0.08], H))
        liste.append(rohr([q(schulter), q(unter), q(unter).lerp(q(faustort), 0.7)], [0.1 * g, 0.09 * g, 0.08 * g], D))
        n0 = len(liste)
        steinfaust(liste, q(faustort), 0.205 * g, '#a88480', (s * vor[0], vor[1], vor[2]), (s * 0.5, 0.4, 0.8), s, '#8a6866')
        return q, a, b, liste[n0]

    # Links die Last: nackter Fels bis zum Boden, heiliges Seil mit Papierstreifen, Steinsplitter aus der Schulter
    g = 1.24
    q, a, b, hr = felsarm(f.r, -1, (-0.24, 1.13, 0), (0.24, 0.05, 0), (0.38, -0.36, 0.12), (0.36, -0.72, 0.34), (-0.1, -0.8, 0.7), g)
    mt = q((0.24, 0.05, 0))
    baum = BVHTree.FromPolygons(a.v, a.f)
    for d, h, r in (((-0.35, 1, 0.1), 0.36, 0.1), ((-1, 0.75, 0.25), 0.27, 0.085), ((0.12, 1, -0.4), 0.22, 0.08), ((-0.75, 0.9, -0.6), 0.27, 0.085), ((-0.2, 1, 0.75), 0.17, 0.07)):
        d = Vector(d).normalized()  # Splitter wachsen aus der Oberfläche, vierkantig und schief gebrochen
        fu = baum.ray_cast(mt + d * 2, -d)[0]
        u = d.cross(Vector((0.3, 0.2, 1))).normalized()
        w = d.cross(u)
        ringe = [fu + d * l + (u * math.cos(k * TAU / 4 + 0.5) + w * math.sin(k * TAU / 4 + 0.5)) * r * z for l, z in ((-0.09, 1.0), (h * 0.55, 0.72)) for k in range(4)]
        f.r.append(eck(ringe + [fu + d * h + u * r * 0.3], '#c8a49a' if h > 0.3 else FELS))
    # Das Seil liegt straff an: Schnitt durch beide Blöcke, davon die Hülle, etwas geneigt
    unten = lambda x: -0.06 + 0.22 * x
    v, fl = a.v + b.v, a.f + [[k + len(a.v) for k in x] for x in b.f]
    kanten = {tuple(sorted((x[k - 1], x[k]))) for x in fl for k in range(len(x))}
    schnitt = []
    for k, l in kanten:
        p, o = v[k] - mt, v[l] - mt
        dp, do = p.y - unten(p.x), o.y - unten(o.x)
        if dp * do < 0:
            p = p.lerp(o, dp / (dp - do))
            schnitt.append(Vector((p.x, p.z)))
    rand = [schnitt[k] for k in geometry.convex_hull_2d(schnitt)]
    lang = [(rand[k] - rand[k - 1]).length for k in range(len(rand))]
    kreis, n = [], 30
    for i in range(n + 1):
        weg, k = (i % n) / n * sum(lang), 0
        while weg > lang[k]:
            weg, k = weg - lang[k], k + 1
        p = rand[k - 1].lerp(rand[k], weg / lang[k])
        p += p.normalized() * 0.014
        kreis.append(mt + Vector((p.x, unten(p.x), p.y)))
    f.r.append(rohr(kreis, [0.034 if i % 2 else 0.04 for i in range(n + 1)], '#ecd9a6', n=4, drall=0.75, ton=(1.15, 0.76)))
    for w in (-2.6, -1.5, -0.5, 1.0):  # Winkel im Grundriss, 0 ist außen: das Tor vorn bleibt frei
        p = max(kreis, key=lambda x: (x.x - mt.x) * -math.cos(w) + (x.z - mt.z) * math.sin(w))
        nach = Vector((p.x - mt.x, 0, p.z - mt.z)).normalized()
        f.r += wehen(shide(p + nach * 0.05 - Vector((0, 0.01, 0)), 0.24, nach), p + nach * 0.045, 0.7)
    # Rune auf dem Unterarmblock und Kerben auf dem Handrücken
    rot = '#8e2c30'
    vo = (-0.35, 0.1, 1)
    for zug, br in (([(-0.1, 0.085), (0.0, 0.1), (0.1, 0.085)], [0.006, 0.018, 0.006]), ([(-0.075, 0.035), (0.0, 0.03), (0.075, 0.04)], [0.004, 0.012, 0.004]), ([(-0.045, 0.09), (-0.05, 0), (-0.075, -0.13)], [0.012, 0.015, 0.003]), ([(0.045, 0.09), (0.05, 0), (0.07, -0.12)], [0.012, 0.015, 0.003])):
        f.r += strich(b, b_mitte(b), vo, (0, 1, 0), zug, br, rot, n=5, hub=0.009, weit=0.8)

    # Rechts der leichtere Arm im Plisseeärmel, hebt sich gegen das Gewicht
    s, g = 1, 0.9
    q, a, b, hr = felsarm(f.a, 1, (0, 0, 0), (0.17, 0.02, 0), (0.29, -0.31, -0.02), (0.28, -0.6, 0.06), (0.0, -1, 0.35), g)
    mt = q((0.17, 0.02, 0))
    f.a.append(goldnaht(a, (1.0, 0.1, 0.9), 6, 0.014))
    for o, seite, liste, gr in (((-0.24, 1.13, 0), -1, f.r, 1.1), ((0, 0, 0), 1, f.a, 0.92)):  # Papierärmel fassen den Stein
        q = lambda p: Vector(o) + Vector((seite * p[0], p[1] * gr, p[2]))
        liste += [rohr([q((-0.15, -0.01, 0)), q((-0.08, 0.0, 0)), q((0.02, 0.01, 0)), q((0.0, 0.01, 0))], [0.1, 0.17 * gr, 0.245 * gr, 0.2 * gr], T, n=9, ton=(1.0, 0.9)), rohr([q((0.005, 0.01, 0)), q((0.035, 0.012, 0))], [0.236 * gr, 0.258 * gr], '#d8783c', n=9)]

    def auf(w, z, rr):
        return mt + Vector((math.cos(w) * rr * 1.08, math.sin(w) * rr, z))
    f.a += plissee([[auf(w, z * g, rr * g) for w in (2.3, 1.75, 1.15, 0.55)] for z, rr in ((0.2, 0.26), (0.08, 0.31), (-0.08, 0.31), (-0.2, 0.26))], 5, 3, 0.045, T, WEIN, (0, 1, 0), zack=0.04, saum='#d8783c', saumbreit=0.2, dicke=0.016)
    f.meta['arm'] = [0.24, 1.14, 0.0]
    neige(f, ab, (0, 0.66, 0), (0.12, 0.16, 0.13))
    return f


# ---------- Schamane: die hohle Kapuze ----------
def schamane():
    f = Figur(gross=1.08, stab=True, schwung=0.42)
    H, D, U, UD, UH, S = '#54303e', ASTD, LILA, LILAD, '#c884b8', '#8a6a78'
    f.meta.update(beinX=0.08, beinY=0.58)
    f.b += [rohr([(0, 0.035, 0), (0, 0.0, 0.0), (0, -0.1, 0.02), (0, -0.27, 0.045)], [0.012, 0.03, 0.034, 0.02], H), eck([(-0.024, -0.28, 0.04), (0.024, -0.28, 0.04), (0, -0.21, 0.085), (0, -0.34, 0.06), (0, -0.28, 0.01)], S),
            rohr([(0, -0.28, 0.04), (0, -0.37, 0.01), (0, -0.53, -0.02)], [0.02, 0.028, 0.015], H, n=5)]
    fuss(f.b, -0.58, D, BEIN, 0.066)
    # Schmaler Leib in S-Kurve
    f.r.append(rohr([(0, 0.5, 0), (0, 0.6, 0), (0, 0.72, -0.03), (0, 0.86, -0.04), (0, 0.96, -0.02), (0, 1.08, 0.0), (0, 1.14, -0.03)], [(0.04, 0.03), (0.095, 0.07), (0.054, 0.045), (0.1, 0.075), (0.11, 0.07), (0.04, 0.036), (0.04, 0.04)], UD, n=8))
    # Robe: Plisseebahnen, vorn offen, links als Schleppe
    robe = plissee([[(-0.03, 0.64, 0.08), (-0.1, 0.4, 0.16), (-0.13, 0.12, 0.2)], [(-0.1, 0.65, 0.0), (-0.22, 0.38, 0.03), (-0.34, 0.05, 0.05)], [(-0.05, 0.65, -0.08), (-0.15, 0.36, -0.2), (-0.32, 0.02, -0.38)]], 5, 5, 0.05, U, UD, (-1, 0.2, 0), zack=0.03, saum=GOLD, saumbreit=0.13)
    robe += plissee([[(0.05, 0.64, 0.075), (0.13, 0.46, 0.12), (0.17, 0.27, 0.15)], [(0.1, 0.65, 0.0), (0.2, 0.42, 0.0), (0.27, 0.2, 0.0)], [(0.05, 0.65, -0.08), (0.12, 0.38, -0.18), (0.16, 0.1, -0.28)]], 5, 4, 0.045, U, UD, (1, 0.2, 0), zack=0.03, saum=GOLD, saumbreit=0.16)
    robe += plissee([[(0.06, 0.65, -0.07), (0.1, 0.38, -0.16), (0.12, 0.12, -0.25)], [(-0.06, 0.65, -0.07), (-0.1, 0.36, -0.18), (-0.22, 0.03, -0.38)]], 4, 3, 0.045, UD, UD, (0, 0.2, -1), zack=0.03, saum=GOLD, saumbreit=0.14)
    # Aufgemaltes Rautenmuster, wird zum Saum hin dichter
    grund = [o for o in robe if o.c in (U, UD)]
    for w, y, gr in ((-1.45, 0.2, 1.0), (-1.95, 0.2, 1.0), (-2.45, 0.18, 1.0), (-1.7, 0.33, 0.75), (-2.2, 0.32, 0.75), (-1.95, 0.44, 0.55), (1.35, 0.36, 0.8), (1.9, 0.32, 0.8), (1.6, 0.47, 0.6), (2.75, 0.24, 0.9), (3.25, 0.2, 0.9), (3.0, 0.36, 0.7)):
        ri = Vector((math.sin(w), 0.15, math.cos(w)))
        robe += strich(grund, Vector((0, y, -0.04)) + ri * 0.2, ri, (0, 1, 0), [(0, -0.042 * gr), (0, 0), (0, 0.042 * gr)], [0.002, 0.02 * gr, 0.002], UH, n=3, hub=0.006, weit=0.5)
    f.r += wehen(robe, bund(0.09, 0.62), 0.6)
    # Obi mit Papierstreifen
    f.r += [rohr([(0, 0.62, 0), (0, 0.65, -0.005), (0, 0.72, -0.025)], [(0.108, 0.085), (0.105, 0.085), (0.075, 0.064)], UH, n=8), rohr([(0, 0.66, -0.008), (0, 0.685, -0.014)], [(0.104, 0.084), (0.094, 0.077)], GOLD, n=8)]
    f.r += wehen(klinge([(0.0, 0.66, 0.085), (0.01, 0.5, 0.12), (-0.01, 0.36, 0.13), (0.015, 0.26, 0.15)], [0.034, 0.038, 0.034, 0.012], UH, UD, (0, 0, 1), kante=GOLD), (0, 0.66, 0.085), 0.6)
    # Kragen aus drei Fächerlagen
    for i in range(2):
        yo, b = 1.03 - i * 0.055, 0.14 + i * 0.055
        f.r += halbform([[(0, yo + 0.03, 0.07), (0.06, yo + 0.04, 0.05), (0.08, yo + 0.05, 0.0), (0.05, yo + 0.05, -0.05), (0, yo + 0.05, -0.07)], [(0, yo - 0.1, 0.12), (b * 0.7, yo - 0.05, 0.1), (b, yo - 0.045, -0.02), (b * 0.7, yo - 0.05, -0.12), (0, yo - 0.12, -0.15)],
                         [(0, yo - 0.02, 0.05), (0.06, yo - 0.02, 0.04), (0.08, yo - 0.02, 0.0), (0.05, yo - 0.02, -0.05), (0, yo - 0.02, -0.06)]], (UH, U)[i], ton=lambda j, i: 1.12 if i % 2 else 0.86)
    # Die Kapuze: hohler Rabenschädel, größer als der ganze Leib
    z = [
        [(0, 1.3, -0.16), (0.03, 1.3, -0.16), (0.04, 1.28, -0.16), (0.04, 1.26, -0.16), (0.03, 1.25, -0.16), (0, 1.24, -0.16)],
        [(0, 1.5, -0.02), (0.13, 1.46, -0.02), (0.19, 1.34, -0.02), (0.15, 1.18, 0.04), (0.06, 1.11, 0.16), (0, 1.09, 0.24)],
        [(0, 1.62, 0.24), (0.15, 1.55, 0.21), (0.25, 1.38, 0.16), (0.21, 1.19, 0.2), (0.09, 1.08, 0.42), (0, 1.045, 0.6)],
        [(0, 1.69, 0.27), (0.18, 1.61, 0.225), (0.3, 1.39, 0.16), (0.255, 1.155, 0.2), (0.11, 1.035, 0.43), (0, 0.985, 0.72)],
        [(0, 1.7, 0.08), (0.17, 1.63, 0.04), (0.3, 1.4, -0.02), (0.25, 1.17, 0.0), (0.11, 1.06, 0.14), (0, 1.02, 0.24)],
        [(0, 1.68, -0.16), (0.11, 1.6, -0.18), (0.21, 1.42, -0.2), (0.17, 1.24, -0.18), (0.08, 1.14, -0.1), (0, 1.11, -0.06)],
        [(0, 1.74, -0.36), (0.045, 1.69, -0.36), (0.08, 1.6, -0.34), (0.07, 1.5, -0.3), (0.03, 1.42, -0.27), (0, 1.4, -0.26)],
        [(0, 1.9, -0.56), (0.005, 1.89, -0.56), (0.008, 1.88, -0.56), (0.007, 1.87, -0.56), (0.004, 1.86, -0.56), (0, 1.86, -0.56)],
    ]
    kap = halbform([[(x, y - 1.3, q) for x, y, q in r] for r in z], S, lambda j, i: ('#1a0a22', '#3a1846', UH)[j] if j < 3 else None, ton=lambda j, i: 1.0 if j < 2 else (1.08, 0.92)[(i + j) % 2])
    for s in (-1, 1):  # Seitliche Dornen und Naht
        kap.append(zopf((s * 0.27, 0.1, 0.02), (s * 0.4, 0.13, -0.08), (s * 0.46, 0.3, -0.24), 0.055, S))
        kap.append(zopf((s * 0.15, 0.32, -0.02), (s * 0.24, 0.42, -0.12), (s * 0.24, 0.56, -0.3), 0.045, S))
    haut = [o for o in kap[:4] if o.c == S]
    for s in (-1, 1):  # Schläfenzeichen: Spirale
        kap += strich(haut, (s * 0.26, -0.025, -0.01), (s, 0.1, -0.2), (0, 1, 0), [(math.sin(w * s) * (0.01 + w * 0.0095), math.cos(w) * (0.01 + w * 0.0095)) for w in (0, 1.1, 2.2, 3.3, 4.4, 5.5, 6.6)], [0.004, 0.01, 0.014, 0.016, 0.016, 0.012, 0.002], UH, n=13, hub=0.006)
    aug = []
    blicke(aug, 0.075, 0.02, 0.12, 0.045, 0.042, '#e070ff', 0.45)
    lage_k = dict(ort=(0, 1.27, 0.02), dreh=(0.12, 0, 0.07), s=0.94)
    f.r += setze(kap, **lage_k)
    f.g += setze(aug, **lage_k)
    for s, tief in ((-1, 0.62), (1, 0.8)):  # Bänder am Hinterkopf
        f.r += wehen(klinge([(s * 0.09, 1.36, -0.16), (s * 0.13, 1.18, -0.3), (s * 0.17, (1.18 + tief) / 2, -0.32), (s * 0.24, tief, -0.52)], [0.05, 0.075, 0.07, 0], U if s < 0 else UD, UH, (0, 0, -1), n=6, kante=UH), (s * 0.09, 1.36, -0.16), 0.9)
    # Gebannte Papierkraniche
    for ort, dreh, gr in (((-0.48, 0.86, 0.16), (0.1, 2.4, 0.3), 0.19), ((-0.56, 1.3, -0.1), (-0.2, 1.7, -0.2), 0.25), ((0.5, 1.56, -0.3), (0.0, -1.0, 0.25), 0.19), ((-0.3, 1.68, -0.42), (-0.3, 0.6, 0.1), 0.14)):
        f.g += wehen(kranich(ort, dreh, gr, '#b85cf4', '#e4b0ff'), ort, 0.6)
    # Linker Arm: beschwörend erhoben
    e, h = (-0.27, 0.8, 0.02), (-0.31, 0.95, 0.22)
    f.r += [rohr([(-0.07, 0.96, -0.02), (-0.14, 0.95, -0.02), (-0.22, 0.87, -0.01), e], [0.036, 0.034, 0.022, 0.017], H), rohr([e, (-0.29, 0.86, 0.11), h], [0.018, 0.024, 0.012], H, n=5)]
    f.r += wehen(plissee([[(-0.275, 0.82, 0.02), (-0.24, 0.7, 0.03), (-0.21, 0.56, 0.02)], [(-0.308, 0.93, 0.2), (-0.31, 0.76, 0.21), (-0.33, 0.62, 0.22)]], 3, 2, 0.03, U, UH, (-1, 0, 0), zack=0.03, saum=GOLD), [(-0.275, 0.82, 0.02), (-0.308, 0.93, 0.2)], 0.7)
    hand(f.r, h, (-0.1, 0.9, 0.55), (0.3, -0.3, 1), S, g=0.082, kruemm=0.32, daumen=-1, spreiz=2.0, nagel=BEIN)
    # Stabarm
    f.meta['arm'] = [0.14, 0.96, -0.02]
    p = Vector((0.27, -0.2, 0.2))
    h = griff(f.a, p, (0, 1, 0), (-0.6, 0, -1), 0.02, S, g=0.088, nagel=BEIN)
    e = (0.13, -0.19, -0.05)
    f.a += [rohr([(-0.05, 0, 0), (0.02, -0.01, 0), (0.09, -0.1, -0.03), e], [0.036, 0.034, 0.022, 0.017], H), rohr([e, (0.15, -0.2, 0.05), h], [0.018, 0.024, 0.012], H, n=5)]
    f.a += wehen(plissee([[(0.13, -0.18, -0.05), (0.11, -0.3, -0.07), (0.1, -0.44, -0.1)], [(0.16, -0.2, 0.13), (0.16, -0.32, 0.12), (0.17, -0.42, 0.1)]], 3, 2, 0.03, U, UH, (1, 0, 0), zack=0.03, saum=GOLD), [(0.13, -0.18, -0.05), (0.16, -0.2, 0.13)], 0.6)
    x, zz = p.x, p.z
    f.a += [rohr([(x + 0.01, -0.9, zz), (x - 0.008, -0.5, zz), (x, -0.2, zz), (x + 0.012, 0.2, zz), (x, 0.5, zz)], [0.012, 0.02, 0.018, 0.022, 0.03], '#5a3438', n=6)]
    for s in (-1, 1):  # Gabel wie zwei Schnäbel
        f.a.append(rohr([(x, 0.46, zz), (x + s * 0.1, 0.55, zz), (x + s * 0.13, 0.68, zz), (x + s * 0.05, 0.85 + 0.06 * (s > 0), zz)], [(0.026, 0.026), (0.03, 0.022), (0.026, 0.018), 0.003], '#6e4644', n=5))
        f.a += wehen(shide((x + s * 0.1, 0.545, zz + 0.012), 0.24), (x + s * 0.1, 0.545, zz), 0.7)
    f.a.append(rohr([(x, 0.42, zz), (x, 0.47, zz)], [0.038, 0.042], GOLD, n=6, glanz=0.8))
    kr = kristall_k(0.066, 0.22, '#a848f0', (f.meta['arm'][0] + x, f.meta['arm'][1] + 0.68, f.meta['arm'][2] + zz), n=5)
    kr.weich, kr.toene = 1, [(1.5, 0.7, 1.1, 0.6, 1.25)[i % 5] for i in range(len(kr.f))]
    f.ga.append(kr)
    return f


def anwenden(figuren, tuerme):
    figuren.GEGNER.update(goblin=goblin, ork=ork, schild=schild, elf=elf, troll=troll, schamane=schamane)
