"""Origami-Tiere: Keilereber, Eiswolf, Aschendrache, Harpyie und Leerenbrut.

Alles entsteht aus drei Falttechniken: strang/haut (gefalteter Körper entlang eines Weges),
schuppen (überlappende Faltdrachen mit umgeschlagenem Saum) und plissee (Fächer mit zweifarbigem Papier).
"""
from figuren import *

Y, Z = Vector((0, 1, 0)), Vector((0, 0, 1))
# halbe Querschnitte von oben (Rücken) nach unten (Bauch): (Anteil Breite, Anteil Höhe)
ACHT = [(0, 1), (0.66, 0.68), (1, 0), (0.62, -0.72), (0, -1)]
ZWOELF = [(0, 1), (0.5, 0.86), (0.88, 0.46), (1, 0), (0.84, -0.52), (0.46, -0.9), (0, -1)]
RAUTE = [(0, 1), (1, 0), (0, -1)]
SECHS = [(0, 1), (0.9, 0.35), (0.7, -0.6), (0, -1)]


class Papier:
    """Sammelt gefaltete Felder und gibt je Farbe eine Form aus."""

    def __init__(self, leucht=False):
        self.lagen, self.leucht = {}, leucht

    def feld(self, pkt, c, ton=1.0, aus=None, glanz=0.0):
        p = [Vector(q) for q in pkt]
        n = _norm(p)
        if n is None:
            return
        if aus is not None and n.dot(Vector(aus)) < 0:
            p.reverse()
            n = -n
        if self.leucht:  # Leuchtendes bekommt keine Sonne, darum die Falten hier hineinmalen
            ton *= 0.86 + 0.3 * max(0.0, n.dot(LICHTRICHTUNG))
        v, f, t = self.lagen.setdefault((c, glanz), ([], [], []))
        f.append(list(range(len(v), len(v) + len(p))))
        v += p
        t.append(ton)

    def formen(self):
        aus = []
        for (c, glanz), (v, f, t) in self.lagen.items():
            o = Form(v, f, c, weich=1, glanz=glanz)
            o.toene = t
            aus.append(o)
        return aus


class Weich(Papier):
    """Papier, das im Wind schwingt. Ohne eigene Anker hängt jede Feder an ihrem Kiel."""

    def __init__(self, staerke, anker=None, reich=None):
        super().__init__()
        self.staerke, self.fest, self.reich, self.anker = staerke, anker is not None, reich, list(anker or [])

    def formen(self):
        aus = super().formen()
        return wehen(aus, self.anker, self.staerke, self.reich) if aus else aus


def _norm(p):
    n = Vector((0, 0, 0))
    for i in range(1, len(p) - 1):
        n += (p[i] - p[0]).cross(p[i + 1] - p[0])
    return n.normalized() if n.length > 1e-9 else None


def bahn(p, teile):
    """Weicher Weg durch Stützstellen beliebiger Länge (Catmull-Rom)."""
    if teile < 2:
        return [tuple(q) for q in p]
    aus = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        for k in range(teile):
            t = k / teile
            aus.append(tuple(0.5 * (2 * q + (r - o) * t + (2 * o - 5 * q + 4 * r - s) * t * t + (3 * q - o - 3 * r + s) * t ** 3) for o, q, r, s in zip(a, b, c, d)))
    return aus + [tuple(p[-1])]


class Strang:
    """Körper entlang eines Weges. Stationen: (x, y, z, halbe Breite, Höhe zum Rücken, Höhe zum Bauch)."""

    def __init__(self, st, prof=ACHT, glatt=1, quer=(1, 0, 0)):
        st = [tuple(s) + (s[4],) * (6 - len(s)) for s in st]
        self.st = bahn(st, glatt)
        self.m = len(prof) - 1
        self.n = 2 * self.m
        self.mitte = [Vector(s[:3]) for s in self.st]
        self.ringe, self.achsen = [], []
        q = Vector(quer)
        for i, s in enumerate(self.st):
            t = (self.mitte[min(i + 1, len(self.st) - 1)] - self.mitte[max(i - 1, 0)]).normalized()
            seit = (q - t * q.dot(t)).normalized()
            hoch = t.cross(seit)
            w, hu, hd = (max(0.0005, x) for x in s[3:6])
            halb = [(seit * a * w + hoch * b * (hu if b > 0 else hd)) for a, b in prof]
            spiegel = [(-seit * a * w + hoch * b * (hu if b > 0 else hd)) for a, b in prof]
            self.ringe.append([self.mitte[i] + x for x in halb + spiegel[-2:0:-1]])
            self.achsen.append((t, seit, hoch))

    def pt(self, u, v):
        """Ort und Außenrichtung. u: Station, v: Umfang (0 Rücken, +m Bauch, negativ die linke Seite)."""
        i = min(max(int(u), 0), len(self.ringe) - 2)
        a = u - i
        v %= self.n
        k = int(v)
        b = v - k
        r0, r1, k2 = self.ringe[i], self.ringe[i + 1], (k + 1) % self.n
        p = r0[k % self.n].lerp(r0[k2], b).lerp(r1[k % self.n].lerp(r1[k2], b), a)
        # Richtung über die Kante gemittelt, damit Schuppen am Grat sauber sitzen
        w0, w1 = (v - 0.5) % self.n, (v + 0.5) % self.n
        r = [x.lerp(y, a) for x, y in zip(r0, r1)]
        rand = [r[int(w) % self.n].lerp(r[(int(w) + 1) % self.n], w - int(w)) for w in (w0, w1)]
        m = self.mitte[i].lerp(self.mitte[i + 1], a)
        laengs = r1[k % self.n].lerp(r1[k2], b) - r0[k % self.n].lerp(r0[k2], b)
        nr = (rand[1] - rand[0]).cross(laengs)
        nr = nr.normalized() if nr.length > 1e-9 else (p - m).normalized()
        return p, (nr if nr.dot(p - m) >= 0 else -nr)


def haut(P, k, c, falz=0.05, glanz=0.0, enden=True):
    """Bespannt den Strang mit gefalteten Dreiecken. c: Farbe oder Funktion (Station, Band ab Rücken)."""
    for i in range(len(k.ringe) - 1):
        r0, r1 = k.ringe[i], k.ringe[i + 1]
        m = (k.mitte[i] + k.mitte[i + 1]) / 2
        for j in range(k.n):
            rechts = j < k.m
            band = j if rechts else k.n - 1 - j
            a, b = (j, (j + 1) % k.n) if rechts else ((j + 1) % k.n, j)
            f = c(i, band) if callable(c) else c
            q = (r0[a], r0[b], r1[b], r1[a])
            aus = sum(q, Vector()) / 4 - m
            hell = 1 + falz, 1 - falz
            if (i + band) % 2:
                P.feld((q[0], q[1], q[3]), f, hell[0], aus, glanz)
                P.feld((q[1], q[2], q[3]), f, hell[1], aus, glanz)
            else:
                P.feld((q[0], q[1], q[2]), f, hell[1], aus, glanz)
                P.feld((q[0], q[2], q[3]), f, hell[0], aus, glanz)
    if enden:
        for i, s in ((0, -1), (-1, 1)):
            f = c(0 if i == 0 else len(k.ringe) - 2, 0) if callable(c) else c
            if k.st[i][3] > 0.004:
                P.feld(k.ringe[i], f, 1.0, k.achsen[i][0] * s, glanz)


def rohr(P, punkte, c, prof=RAUTE, glatt=1, quer=(1, 0, 0), falz=0.05, glanz=0.0):
    """Kurzform: Strang bauen und bespannen."""
    k = Strang(punkte, prof, glatt, quer)
    haut(P, k, c, falz, glanz)
    return k


def spitz(P, a, b, r, c, bieg=(0, 0, 0), glanz=0.0, flach=1.0):
    """Dreikantige Kralle oder Zahn von a nach b, unterwegs um bieg ausgelenkt."""
    a, b = Vector(a), Vector(b)
    t = (b - a).normalized()
    s = t.orthogonal().normalized() if abs(t.x) > 0.8 else (Vector((1, 0, 0)) - t * t.x).normalized()
    h = t.cross(s)
    m = a.lerp(b, 0.5) + Vector(bieg)
    basis = [a + (s * math.cos(w) + h * math.sin(w) * flach) * r for w in (0.52, 2.62, 4.71)]
    mitt = [m + (s * math.cos(w) + h * math.sin(w) * flach) * r * 0.66 for w in (0.52, 2.62, 4.71)]
    for i in range(3):
        j = (i + 1) % 3
        aus = (basis[i] + basis[j]) / 2 - a
        P.feld((basis[i], basis[j], mitt[j], mitt[i]), c, 1.06 - 0.1 * i, aus, glanz)
        P.feld((mitt[i], mitt[j], b), c, 1.06 - 0.1 * i, aus, glanz)


def schuppe(P, p, n, d, lang, breit, c, saum=None, hub=0.02, falz=0.12, saumbreit=0.16):
    """Ein Faltdrachen: Grat in der Mitte, darunter schaut die helle Papierrückseite hervor."""
    n, d = n.normalized(), (d - n * d.dot(n)).normalized()
    s = d.cross(n)
    if s.x < 0:
        s = -s
    wurzel, spitze = p - d * lang * 0.42 + n * hub * 0.2, p + d * lang * 0.58 + n * hub * 1.2
    grat = p + d * lang * 0.02 + n * (hub * 0.8 + breit * 0.13)
    l, r = p - s * breit * 0.5 + n * hub * 0.15, p + s * breit * 0.5 + n * hub * 0.15
    for q, t in ((l, 1 + falz), (r, 1 - falz)):
        P.feld((wurzel, q, grat), c, t * 0.94, n)
        P.feld((q, spitze, grat), c, t * 1.05, n)
    if saum:
        sp2 = spitze + d * lang * saumbreit - n * hub * 0.5
        for q, z, t in ((l, -1, 1.08), (r, 1, 0.94)):
            P.feld((q, q + s * z * breit * saumbreit * 0.55 - n * hub * 0.3, sp2, spitze), saum, t, n)


def schuppenfeld(P, k, u0, u1, reihen, weite, breit, c, saum, lang=1.7, hub=0.02, nach=-1, ab=0.0, saumbreit=0.16):
    """Reihen überlappender Schuppen auf dem Strang. weite: bis zu welchem Umfang, breit: Breite in Metern oder Funktion(t)."""
    for r in range(reihen):
        t = r / max(1, reihen - 1)
        u = u0 + (u1 - u0) * t
        b = breit(t) if callable(breit) else breit
        voll, vor = 0.0, k.pt(u, 0)[0]
        for i in range(1, 13):
            q = k.pt(u, weite * i / 12)[0]
            voll += (q - vor).length
            vor = q
        zahl = max(1, round(voll / b))
        lagen = [0.0] if r % 2 == 0 else []
        lagen += [(i + (1 if r % 2 == 0 else 0.5)) / zahl for i in range(zahl) if (i + 0.5) / zahl <= 1]
        for w in lagen:
            if w < ab:
                continue
            for s in ((1,) if w == 0 else (1, -1)):
                p, n = k.pt(u, s * w * weite)
                i = min(int(u), len(k.mitte) - 2)
                d = (k.mitte[i + 1] - k.mitte[i]) * nach
                f = c(t, w) if callable(c) else c
                schuppe(P, p, n, d, b * lang, b * 1.12, f, saum(t, w) if callable(saum) else saum, hub, saumbreit=saumbreit)


def bogenblatt(P, G, vorn, hinten, oben, dicke=0.008, rand=None, falz=0.13, quer=False):
    """Zweiseitiges Papier über einem Gitter G[Rippe][Lage]; Rippen wechseln hell und dunkel. Farben dürfen Funktionen (i, j) sein."""
    o = Vector(oben).normalized() * dicke
    for i in range(len(G) - 1):
        for j in range(len(G[0]) - 1):
            a, b, c, d = G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]
            t = 1 + falz if (j if quer else i) % 2 else 1 - falz
            v = vorn(i, j) if callable(vorn) else vorn
            h = hinten(i, j) if callable(hinten) else hinten
            for q in (((a, b, c), (a, c, d)) if i % 2 else ((a, b, d), (b, c, d))):
                P.feld(q, v, t, o)
                if h:
                    P.feld([x - o for x in q], h, 2 - t, -o)
        if rand:
            a, b = G[i][-1], G[i + 1][-1]
            P.feld((a, b, b - o * 1.5, a - o * 1.5), rand, 1.15, (a + b) / 2 - (G[i][-2] + G[i + 1][-2]) / 2)


def plissee(rippen, lagen, hoehe, oben, wuchs=0.8, bauch=0.0):
    """Gitter eines Fächers aus Rippen (Anfang, Ende): jede zweite Rippe ist Berg, die andere Tal."""
    o = Vector(oben).normalized()
    G = []
    for i, (a, b) in enumerate(rippen):
        a, b = Vector(a), Vector(b)
        reihe = []
        for j in range(lagen + 1):
            t = j / lagen
            h = hoehe * t ** wuchs * (1 if i % 2 else -1)
            reihe.append(a.lerp(b, t) + o * (h + bauch * math.sin(t * math.pi)))
        G.append(reihe)
    return G


def feder(P, a, b, breit, c, c2, oben, saum=None, bieg=0.0, bauch=0.42, voll=0.42, rueck=None):
    """Gefaltete Feder: Kiel als Grat, zwei Lagen, optional heller Saum an der Spitze. rueck: Farbe des Mittelstreifens hinten."""
    a, b, o = Vector(a), Vector(b), Vector(oben).normalized()
    if isinstance(P, Weich) and not P.fest:
        P.anker.append(a)
    d = b - a
    s = d.cross(o).normalized()
    if s.x < 0:
        s = -s
    m, m2 = a + d * bauch + s * bieg * 0.6, a + d * 0.72 + s * bieg * 0.5
    kiel = [a, m + o * breit * 0.2, m2 + o * breit * 0.16, b]
    for q, t in ((-1, 1.13), (1, 0.87)):
        l1, l2 = m + s * q * breit * 0.5, m2 + s * q * breit * voll
        P.feld((kiel[0], l1, kiel[1]), c, t, o)
        P.feld((kiel[1], l1, l2, kiel[2]), c, t * 1.03, o)
        P.feld((kiel[2], l2, kiel[3]), saum or c, t * 1.05, o)
        P.feld((a, l1, l2, b), c2, 2 - t, -o)
        if rueck:
            u = o * -0.004
            P.feld((a.lerp(m, 0.4) + u, m.lerp(l1, 0.34) + u, m2.lerp(l2, 0.34) + u, m2.lerp(b, 0.6) + u), rueck, 2 - t, -o)


def augenfleck(P, a, b, breit, oben, c, tief):
    """Augenzeichen auf der Feder wie beim Pfau: Raute mit Schlitz auf dem Kiel, oben und unten."""
    a, b, o = Vector(a), Vector(b), Vector(oben).normalized()
    d = b - a
    s = d.cross(o).normalized()
    for x, h in ((o, breit * 0.19), (-o, 0.0)):
        p, q, m = (a + d * t + x * (h + 0.007) for t in (0.5, 0.73, 0.62))
        for z, t in ((-1, 1.12), (1, 0.9)):
            e = a + d * 0.62 + s * z * breit * 0.27 + x * (h * 0.5 + 0.007)
            P.feld((p, e, q), c, t, x)
            P.feld((p.lerp(q, 0.12) + x * 0.003, m.lerp(e, 0.36) + x * 0.003, p.lerp(q, 0.88) + x * 0.003), tief, 1, x)


def tierauge(f, P, ort, n, vor, gr, iris, lid, tief='#1c0a10', schlitz=True, braue=1.0):
    """Auge in einer Höhle: dunkler Grund, gewölbte Iris, Schlitz, Unterlid und schwere Braue. n: Blickrichtung, vor: zur Nase."""
    o, n = Vector(ort), Vector(n).normalized()
    v = Vector(vor)
    v = (v - n * v.dot(n)).normalized()
    h = v.cross(n)
    if h.y < 0:
        h = -h

    def p(a, b, c=0.0):
        return o + (v * a + h * b + n * c) * gr

    umriss = [(1.5, -0.3), (0.6, 0.42), (-0.5, 0.75), (-1.35, 0.5), (-0.7, -0.45), (0.4, -0.62)]
    P.feld([p(a * 1.22, b * 1.3, 0.02) for a, b in umriss], tief, 1, n)
    g = Papier(True)
    for i in range(6):
        a, b = umriss[i], umriss[(i + 1) % 6]
        g.feld((p(*a, 0.1), p(*b, 0.1), p(-0.05, 0.02, 0.42)), iris, 1.1 if i in (1, 2) else 0.92, n)
    f.g += g.formen()
    if schlitz:
        P.feld((p(-0.05, 0.62, 0.36), p(0.08, 0.04, 0.46), p(-0.05, -0.52, 0.34), p(-0.18, 0.04, 0.46)), '#12060c', 1, n)
    # Braue: dachartig vorgezogen, fällt zur Nase ab
    b = braue
    oben = [p(1.9, -0.1, 0.2), p(0.6, 0.62, 0.55 * b), p(-0.6, 1.0, 0.6 * b), p(-1.9, 0.9, 0.1)]
    hinten = [p(1.9, 0.25, -0.3), p(0.7, 1.15, -0.5), p(-0.7, 1.55, -0.6), p(-2.1, 1.25, -0.5)]
    for i in range(3):
        P.feld((oben[i], oben[i + 1], hinten[i + 1], hinten[i]), lid, (1.12, 1.0, 0.9)[i], n + h)
        P.feld((oben[i], oben[i + 1], p(-0.2, 0.2, 0.05)), tief, 0.9, n - h)
    unten = [p(1.7, -0.35, 0.05), p(0.4, -0.66, 0.22), p(-0.75, -0.5, 0.2), p(-1.5, 0.45, 0.02)]
    unt2 = [p(1.8, -0.7, -0.05), p(0.4, -1.1, 0.02), p(-0.9, -0.95, 0.0), p(-1.9, 0.3, -0.1)]
    for i in range(3):
        P.feld((unten[i], unten[i + 1], unt2[i + 1], unt2[i]), lid, (0.95, 1.08, 1.0)[i], n - h * 0.3)


def tatze(P, ort, vor, gr, c, kralle, zehen=3, seite=(1, 0, 0), sporn=True, ballen=None):
    """Echsen- oder Vogelfuß: Ballen, gegliederte Zehen mit Knöcheln, Krallen, Sporn. Zehen greifen nach unten."""
    o, v, s = Vector(ort), Vector(vor).normalized(), Vector(seite).normalized()
    u = s.cross(v)
    if u.y < 0:
        u = -u
    wege = [((k - (zehen - 1) / 2) * 0.62, 1.0) for k in range(zehen)] + ([(2.7, 0.62)] if sporn else [])
    for w, l in wege:
        d = v * math.cos(w) + s * math.sin(w)
        a, b, e = o + d * gr * 0.12, o + d * gr * 0.62 * l + u * gr * 0.2, o + d * gr * 1.08 * l - u * gr * 0.16
        rohr(P, [(*a, gr * 0.17, gr * 0.17), (*b, gr * 0.15, gr * 0.17), (*e, gr * 0.1, gr * 0.1)], c, RAUTE, quer=d.cross(u))
        spitz(P, e - d * gr * 0.05 + u * gr * 0.03, e + d * gr * 0.5 * l - u * gr * 0.42, gr * 0.115, kralle, u * gr * 0.1, 0.4)


def siegel(P, ort, n, gr, c, grund, hoch=Y, zahl=8):
    """Eingeprägtes Wappen: gefaltete Blüte auf dunkler Scheibe."""
    o, n = Vector(ort), Vector(n).normalized()
    h = (Vector(hoch) - n * Vector(hoch).dot(n)).normalized()
    s = h.cross(n)

    def p(w, r, t=0.0):
        return o + (h * math.cos(w) + s * math.sin(w)) * r * gr + n * t * gr

    P.feld([p(i / zahl * TAU, 1.18) for i in range(zahl)], grund, 1, n)
    for i in range(zahl):
        w, d = i / zahl * TAU, TAU / zahl / 2
        P.feld((p(w, 0.2, 0.12), p(w - d * 0.8, 0.66, 0.06), p(w, 1.02, 0.2)), c, 1.14, n, 0.6)
        P.feld((p(w, 0.2, 0.12), p(w, 1.02, 0.2), p(w + d * 0.8, 0.66, 0.06)), c, 0.86, n, 0.6)


def borte(k, u0, u1, zahl, v=0.0):
    """Punkte samt Außenrichtung entlang des Strangs, für Kämme."""
    return [k.pt(u0 + (u1 - u0) * i / (zahl - 1), v) for i in range(zahl)]


def falte(P, k, u, v0, v1, du, c, hub=0.0, knick=0.0, ab=0.004, c2=None):
    """Aufgemaltes Band oder Prägefalte quer über den Strang. knick: Mitte vor- oder zurückgesetzt (Winkelzeichen)."""
    a, b = min(v0, v1), max(v0, v1)
    vs = [a] + [i for i in range(math.ceil(a + 0.01), math.floor(b - 0.01) + 1)] + [b]
    if (a + b) / 2 not in vs:
        vs = sorted(vs + [(a + b) / 2])
    reihen = []
    for v in vs:
        m = 1 - abs(v - (a + b) / 2) / ((b - a) / 2)
        x, d = u + knick * m, du * (0.25 + 0.75 * m)
        (p, n), (q, n1), (e, n2) = k.pt(x, v), k.pt(x - d, v), k.pt(x + d, v)
        reihen.append((q + n1 * ab, p + n * (ab + hub * m), e + n2 * ab, n))
    for x, y in zip(reihen, reihen[1:]):
        n = x[3] + y[3]
        P.feld((x[0], y[0], y[1], x[1]), c, 1.1, n)
        P.feld((x[1], y[1], y[2], x[2]), c2 or c, 0.9, n)


def zapfen(B, y, z, x0, x1, r, c):
    """Gelenkpfanne: verbindet die außen liegende Keule in jeder Haltung mit dem Leib."""
    rohr(B, [(x0, y, z, r, r), (x1, y, z, r * 0.8, r * 0.8)], c, ACHT, quer=(0, 0, 1))


# ---------- Keilereber ----------
# Rücken und Schulter wie ein Mantel, darunter eingezogen: dort haben die Beine Platz
MANTEL = [(0, 1), (0.5, 0.86), (0.88, 0.46), (1, 0), (0.5, -0.2), (0.42, -0.75), (0, -1)]


def wildsau():
    """Berg aus Schulter, gewaltige Hauer, Borstenkamm als stehender Fächer."""
    f = Figur(gross=1.1, schwung=0.3, beinX=0.24, beinY=0.46, arm=[0, 0, 0], beinSpiegel=True)
    P = Papier()
    D, M, H, S = '#4c2030', '#8a4442', '#b86c54', '#f0bc90'
    k = Strang([(0, 0.66, -0.52, 0.04, 0.05), (0, 0.65, -0.45, 0.11, 0.12, 0.15), (0, 0.66, -0.3, 0.15, 0.17, 0.2), (0, 0.7, -0.09, 0.19, 0.25, 0.22), (0, 0.76, 0.09, 0.33, 0.36, 0.28),
                (0, 0.77, 0.26, 0.36, 0.38, 0.31), (0, 0.69, 0.42, 0.27, 0.3, 0.24), (0, 0.64, 0.54, 0.18, 0.17, 0.17)], MANTEL)
    haut(P, k, lambda i, b: (D, D, M, D, D, M)[b], 0.07)
    kruste = lambda t, w: misch(misch('#5a2434', '#a04a42', w), '#c87850', max(0, w * 1.6 - 0.8))
    schuppenfeld(P, k, 1.3, 2.6, 2, 1.7, 0.13, kruste, S, 1.5, 0.018)
    schuppenfeld(P, k, 3.0, 6.3, 7, 2.9, lambda t: 0.125 + 0.045 * math.sin(t * 2.7), kruste, S, 1.75, 0.02, saumbreit=0.13)
    # Kopf: tief getragener Keil
    K = Strang([(0, 0.68, 0.46, 0.17, 0.17, 0.17), (0, 0.65, 0.57, 0.19, 0.17, 0.17), (0, 0.6, 0.68, 0.15, 0.13, 0.15), (0, 0.525, 0.8, 0.095, 0.085, 0.1), (0, 0.46, 0.92, 0.07, 0.062, 0.066), (0, 0.435, 0.965, 0.082, 0.078, 0.066)], ACHT)
    haut(P, K, lambda i, b: ((M, H, H, S), (M, H, H, S), (M, H, H, S), (H, H, S, S), (H, S, S, S))[min(i, 4)][b])
    schuppenfeld(P, K, 0.7, 1.9, 3, 1.3, 0.085, lambda t, w: misch(D, M, 0.25 + t * 0.6), S, 1.7, 0.012, 1)  # Stirnplatten
    for i, u in enumerate((2.75, 3.15, 3.5)):  # Zornfalten auf dem Rüssel
        falte(P, K, u, -1.5, 1.5, 0.13, H, 0.014, 0.22, 0.003, D)
    n = K.achsen[-1][0]
    o = K.mitte[-1]
    P.feld([o + (q - o) * 0.86 + n * 0.012 for q in K.ringe[-1]], '#f0b8a0', 1.1, n)  # Rüsselscheibe
    for s in (-1, 1):
        q = o + n * 0.016 + Vector((s * 0.034, 0.008, 0.004))
        P.feld((q + Vector((s * -0.014, 0.02, 0.008)), q + Vector((s * 0.02, 0.012, 0.004)), q + Vector((s * 0.014, -0.022, -0.01)), q + Vector((s * -0.012, -0.012, -0.004))), '#3a161c', 1, n)
        tierauge(f, P, (s * 0.138, 0.672, 0.688), (s * 0.8, 0.35, 0.62), (0, -0.55, 0.8), 0.05, '#ffa62a', D, braue=1.4)
        # Ohren: gefaltete Tüten
        a, b, c, e = Vector((s * 0.1, 0.82, 0.57)), Vector((s * 0.2, 0.7, 0.56)), Vector((s * 0.43, 0.9, 0.5)), Vector((s * 0.17, 0.8, 0.47))
        P.feld((a, c, e), M, 1.1, (-s * 0.3, 1, -0.6))
        P.feld((b, c, e), D, 1, (s, 0, -0.6))
        m = (a + b) / 2 + Vector((s * 0.05, 0.03, -0.03))
        P.feld((a, c, m), S, 1.0, (0, 0, 1))
        P.feld((b, c, m), '#d07a68', 0.9, (0, 0, 1))
        # Hauer: übergroß, mit Goldring
        w = [(s * 0.07, 0.47, 0.8, 0.046, 0.05), (s * 0.18, 0.415, 0.89, 0.05, 0.052), (s * 0.31, 0.47, 0.97, 0.046, 0.048), (s * 0.375, 0.64, 0.99, 0.036, 0.038), (s * 0.33, 0.82, 0.96, 0.022, 0.024), (s * 0.23, 0.95, 0.9, 0.002, 0.002)]
        h = Strang(w, SECHS, 2, (0, 0.3, 1))
        haut(P, h, lambda i, b: GOLD if i in (2, 3) else '#7a3038' if i == 5 else misch('#d8b48c', '#fff4dc', min(1, i / 6)), 0.04, 0.3)
        spitz(P, (s * 0.075, 0.5, 0.84), (s * 0.14, 0.62, 0.9), 0.02, BEIN, (s * 0.02, -0.01, 0.01), 0.3)
        # Backenbart: drei Faltspitzen
        for i in range(3):
            p = Vector((s * (0.165 + 0.012 * i), 0.6 - i * 0.035, 0.6 - i * 0.05))
            feder(P, p, p + Vector((s * 0.1, -0.09 - 0.02 * i, -0.12)), 0.08, (H, M, D)[i], S, (s, 0.3, 0.3))
    # Borstenkamm (schwingt an den Spitzen): stehendes Plissee vom Schopf bis zur Kruppe
    rip, kamm = [], Weich(0.4)
    for i, (p, n) in enumerate(borte(k, 6.9, 1.2, 25)):
        t = i / 24
        l = (0.12 + 0.3 * math.sin(min(1, t * 1.5 + 0.18) * math.pi) ** 0.8) * (1 if i % 2 else 0.68) * (1 - 0.35 * t)
        kamm.anker.append(p)
        rip.append((p - n * 0.02, p + (n * 0.75 + Vector((0, 0.25, -0.6))).normalized() * l))
    G = plissee(rip, 3, 0.045, (1, 0, 0), 0.7)
    farb = lambda i, j: ('#5c1a2c', '#a8283a', '#e8662e')[j]
    bogenblatt(kamm, G, farb, farb, (1, 0, 0), 0.012, '#ffb04a', 0.16)
    for s in (-1, 1):  # niedrige Borstenlage neben dem Kamm, nach außen gefächert
        for i, (p, n) in enumerate(borte(k, 6.3, 2.6, 7, s * 0.45)):
            l = 0.2 + 0.1 * math.sin(i / 6 * math.pi)
            feder(kamm, p - n * 0.01, p + (n * 0.8 + Vector((s * 0.25, 0, -0.75))).normalized() * l, 0.1, '#8a2236', '#e8662e', n + Z * 0.8, '#e8662e')
    zotte = Weich(0.35)
    for s in (-1, 1):  # Zottelsaum: hängt außen vom Mantel über die Schulter der Vorderbeine
        for i in range(8):
            q, n = k.pt(6.0 - i * 0.36, s * 3)
            feder(zotte, q - n * 0.03 + Y * 0.03, q + Vector((s * (0.045 if i > 1 else 0.02), -0.17 - 0.05 * (i % 2), -0.06)), 0.15, H if i % 2 else M, D, Vector((s, 0.2, 0.2 if i else 0.6)), S, voll=0.3)
    for i in range(4):  # Bauchhaar zwischen den Beinpaaren
        q, n = k.pt(4.0 - i * 0.42, 6)
        feder(zotte, q + Y * 0.02, q + Vector((0, -0.11 - 0.02 * (i % 2), -0.08)), 0.13, M, D, (0, 0.2, 1), S, voll=0.3)
    # Unterkiefer
    rohr(P, [(0, 0.47, 0.66, 0.1, 0.05, 0.07), (0, 0.41, 0.8, 0.06, 0.03, 0.04), (0, 0.375, 0.9, 0.035, 0.018, 0.025)], S, ACHT)
    # Schwanz mit Quaste
    schwanz = Weich(0.5, [(0, 0.68, -0.5)])
    rohr(schwanz, [(0, 0.68, -0.5, 0.026, 0.026), (0.03, 0.76, -0.64, 0.018, 0.018), (0.07, 0.72, -0.73, 0.014, 0.014), (0.04, 0.62, -0.74, 0.012, 0.012)], M, RAUTE)
    for i in range(3):
        feder(schwanz, (0.04, 0.63, -0.74), (0.04 + (i - 1) * 0.06, 0.46, -0.78 + abs(i - 1) * 0.03), 0.055, ROT, '#e8662e', (0, 0.2, -1))
    f.r = P.formen() + kamm.formen() + zotte.formen() + schwanz.formen()
    # Beine: Keulen liegen außen am Leib und gleiten beim Schritt an ihm entlang; dürre Läufe, Paarhufe
    B, haar = Papier(), Weich(0.15)
    for z, vorn in ((0.23, True), (-0.3, False)):
        kn = -0.035 if vorn else 0.05
        fs = 0.0 if vorn else -0.03
        oben = [(0.0, 0.17, z - 0.01, 0.03, 0.05), (0, 0.11, z, 0.068, 0.1), (0, 0.0, z + 0.01, 0.07, 0.115), (-0.01, -0.12, z + 0.005, 0.055, 0.075)] if vorn else \
            [(0, 0.27, z - 0.03, 0.022, 0.045), (0, 0.19, z - 0.01, 0.055, 0.11), (0, 0.04, z + 0.01, 0.068, 0.14, 0.13), (-0.01, -0.1, z + 0.02, 0.055, 0.09)]
        K = rohr(B, oben + [(-0.025, -0.21, z - kn, 0.04, 0.05), (-0.035, -0.33, z + fs - kn * 0.3, 0.028, 0.032), (-0.035, -0.4, z + fs, 0.036, 0.04)],
                 lambda i, b: (H, H, M, M, D, D)[min(i, 5)] if b in (1, 2) else (M, M, M, D, D, D)[min(i, 5)], ACHT)
        zapfen(B, 0.1 if vorn else 0.16, z, -0.095, -0.04, 0.045, D)
        if not vorn:
            siegel(B, (0.071, 0.045, z + 0.01), (1, 0.05, 0), 0.07, GOLD, D)
        falte(B, K, 2.95, 0.6, 3.4, 0.12, S, 0.006, 0.35, 0.005, H)  # Muskelgrat über dem Knie
        for w in range(6):  # Fesselkranz
            a = w / 6 * TAU
            q = Vector((math.cos(a), 0, math.sin(a)))
            feder(haar, Vector((-0.025, -0.2, z - kn * 0.8)) + q * 0.03, Vector((-0.03, -0.32, z - kn * 0.6)) + q * 0.08, 0.055, H, S, q + Y * 0.3, S)
        for s in (-1, 1):
            rohr(B, [(s * 0.02 - 0.035, -0.385, z + fs, 0.018, 0.03), (s * 0.024 - 0.035, -0.425, z + fs + 0.02, 0.024, 0.045), (s * 0.026 - 0.035, -0.46, z + fs + 0.035, 0.026, 0.06, 0.05)], '#33161c', RAUTE, glanz=0.4)
    f.b = B.formen() + haar.formen()
    return f


# ---------- Eiswolf ----------
def eiswolf():
    """Lauernder Wolf: riesiger Kragen aus Eispapier, außen weiß, innen tiefblau."""
    f = Figur(gross=1.05, schwung=0.29, beinX=0.175, beinY=0.6, arm=[0, 0, 0], beinSpiegel=True)
    P = Papier()
    W, H, M, D, T = '#eef7ff', '#bcdcfb', '#7fb0ea', '#3f6cb8', '#1f3780'
    k = Strang([(0, 0.77, -0.5, 0.04, 0.045), (0, 0.76, -0.43, 0.085, 0.1, 0.1), (0, 0.76, -0.27, 0.1, 0.12, 0.13), (0, 0.77, -0.08, 0.09, 0.105, 0.09), (0, 0.8, 0.1, 0.115, 0.15, 0.17),
                (0, 0.83, 0.27, 0.134, 0.17, 0.24), (0, 0.9, 0.41, 0.125, 0.14, 0.19), (0, 0.97, 0.52, 0.085, 0.09, 0.1)], ZWOELF)
    haut(P, k, lambda i, b: (D, M, H, H, W, M)[b], 0.09)
    eis = lambda t, w: misch(D, H, w * 1.7) if w < 0.58 else misch(H, W, min(1, (w - 0.58) * 3))
    schuppenfeld(P, k, 0.9, 2.3, 3, 1.3, 0.075, eis, W, 1.9, 0.014)
    schuppenfeld(P, k, 2.7, 5.9, 6, 3.6, lambda t: 0.08 + 0.025 * t, eis, W, 1.8, 0.012)
    # Kopf: gesenkt, mit Stirnabsatz, offenem Fang
    K = Strang([(0, 1.02, 0.46, 0.07, 0.07), (0, 1.04, 0.55, 0.122, 0.095, 0.1), (0, 1.02, 0.64, 0.115, 0.075, 0.085), (0, 0.985, 0.705, 0.075, 0.056, 0.05), (0, 0.95, 0.8, 0.058, 0.05, 0.034), (0, 0.935, 0.865, 0.046, 0.044, 0.028), (0, 0.93, 0.89, 0.026, 0.024, 0.016)], ACHT)
    haut(P, K, lambda i, b: ((M, H, W, W), (D, H, W, W), (D, W, W, H), (M, W, W, H), (M, W, W, H), (T, T, T, T))[min(max(i, 0), 5)][b], 0.06)
    for i, u in enumerate((3.1, 3.5)):  # gerümpfte Nase
        falte(P, K, u, -1.3, 1.3, 0.13, H, 0.008, 0.25, 0.003, M)
    p, n = K.pt(1.6, 0)
    schuppe(P, p, n, Z, 0.13, 0.05, '#38a8f0', W, 0.006)  # Stirnzeichen
    mahne = Weich(0.3)
    U = rohr(P, [(0, 0.945, 0.59, 0.085, 0.035, 0.05), (0, 0.88, 0.69, 0.054, 0.016, 0.042), (0, 0.84, 0.77, 0.04, 0.012, 0.032), (0, 0.835, 0.82, 0.02, 0.008, 0.016)], lambda i, b: (T, T, H, W)[b], ACHT)
    P.feld((U.pt(0.6, 1)[0], U.pt(0.6, -1)[0], U.pt(2.7, 0)[0] + Y * 0.004), '#c8506a', 1, Y)
    for s in (-1, 1):
        tierauge(f, P, (s * 0.098, 1.03, 0.672), (s * 0.75, 0.4, 0.62), (0, -0.5, 0.8), 0.032, '#38e0ff', T, '#10183a', braue=1.3)
        for u, l in ((4.3, 0.06), (3.7, 0.03), (3.2, 0.036)):  # Zähne
            p = K.pt(u, s * 2.7)[0]
            spitz(P, p, p + Vector((0, -l, 0.006)), 0.011, '#fffef4')
        p = U.pt(2.3, s * 0.9)[0]
        spitz(P, p, p + Vector((s * 0.006, 0.05, 0.004)), 0.01, '#fffef4')
        # Ohren: Tüte aus zweifarbigem Papier
        a, b, c = Vector((s * 0.025, 1.12, 0.57)), Vector((s * 0.15, 1.04, 0.53)), Vector((s * 0.17, 1.35, 0.42))
        h = Vector((s * 0.09, 1.12, 0.44))
        P.feld((a, c, h), D, 1.05, (-s, 0.6, -0.8))
        P.feld((b, c, h), T, 1, (s, 0, -0.8))
        m = Vector((s * 0.095, 1.14, 0.495))
        P.feld((a, c, m), W, 1.1, (s * 0.4, 0, 1))
        P.feld((b, c, m), M, 0.95, (-s * 0.4, 0, 1))
        for i in range(3):  # Backenbart
            p = Vector((s * 0.105, 1.03 - i * 0.045, 0.6 - i * 0.015))
            feder(mahne, p, p + Vector((s * (0.13 - i * 0.02), -0.05 - i * 0.045, -0.12)), 0.07, (H, W, W)[i], D, (s, 0.4, 0.5), None)
    # Kragen: drei Lagen gefalteter Eisblätter rund um den Hals
    for lage, (z, y, zahl, l0, br, c, c2, sm) in enumerate(((0.24, 0.9, 13, 0.54, 0.185, D, T, M), (0.33, 0.92, 12, 0.42, 0.165, M, T, H), (0.42, 0.95, 11, 0.28, 0.135, W, D, W))):
        for i in range(zahl):
            w = (i + 0.5 * (lage % 2)) / zahl * TAU
            q = Vector((math.sin(w), math.cos(w), 0))
            hoch = 0.5 + 0.5 * math.cos(w)
            if hoch < (0.45, 0.4, 0.0)[lage] and (hoch > 0.12 or lage == 0):  # dort gleiten die Schulterblätter
                continue
            l = l0 * (0.66 + 0.6 * hoch) * (1.0 if i % 2 else 0.84)
            a = Vector((0, y, z)) + Vector((q.x * 0.1, q.y * (0.1 if q.y > 0 else 0.15), 0))
            d = Vector((q.x * 0.95, q.y * 0.9 + (0.12 if hoch > 0.4 else 0), -0.62 - 0.15 * lage if hoch > 0.4 else 0.05)).normalized()
            feder(mahne, a, a + d * l, br * (0.75 + 0.35 * hoch), c, c2 if i % 2 else misch(c2, M, 0.4), q * 0.6 + Z, sm, bauch=0.46, rueck=H if i % 2 else M)
    # Rute: hochgeschwungene Schuppenfahne
    rute = Weich(0.7, [(0, 0.8, -0.5)])
    R = Strang([(0, 0.78, -0.46, 0.04, 0.04), (0, 0.8, -0.6, 0.055, 0.055), (0.03, 0.9, -0.76, 0.075, 0.075), (0.05, 1.06, -0.84, 0.075, 0.075), (0.03, 1.22, -0.82, 0.05, 0.05), (0, 1.36, -0.72, 0.003, 0.003)], RAUTE, 2)
    haut(rute, R, M)
    for r in range(6):  # Federlagen, dick in der Mitte, Spitze tiefblau
        u = 1.2 + r * 1.35
        for v in range(6):
            q, n = R.pt(u, (v + 0.5 * (r % 2)) * 4 / 6)
            t = R.achsen[min(int(u), 9)][0]
            l = (0.2, 0.26, 0.3, 0.29, 0.25, 0.19)[r]
            feder(rute, q - n * 0.02, q + (t + n * (0.42 - 0.05 * r)).normalized() * l, 0.095, (W, W, H, M, D, T)[r], D, n, (M, M, D, D, T, T)[r])
    # Eissplitter auf dem Rücken, innen leuchtend
    g = Papier(True)
    for i, (p, n) in enumerate(borte(k, 3.6, 0.9, 4)):
        h = 0.2 - 0.03 * i
        c = Strang([(*(p - n * 0.02), 0.022, 0.022), (*(p + n * h * 0.55 - Z * h * 0.35), 0.03, 0.034), (*(p + n * h - Z * h * 0.9), 0.001, 0.001)], RAUTE)
        haut(g, c, lambda i, b: ('#7ae0ff', '#3aa8f0')[b], 0.08)
    f.g += g.formen()
    f.r = P.formen() + mahne.formen() + rute.formen()
    # Beine: Schulterblatt und Keule liegen außen an und gleiten am schmalen Leib entlang
    B, fell = Papier(), Weich(0.25)
    vorn = rohr(B, [(-0.03, 0.26, 0.18, 0.01, 0.03), (-0.008, 0.15, 0.215, 0.04, 0.08), (0, 0.02, 0.245, 0.05, 0.09), (0, -0.1, 0.225, 0.043, 0.06), (0, -0.25, 0.235, 0.031, 0.038), (0, -0.42, 0.25, 0.026, 0.028), (0, -0.52, 0.27, 0.03, 0.032)],
                lambda i, b: ((D, M, M, D), (M, H, H, M), (H, W, W, M), (M, H, W, H), (M, M, H, H), (T, D, M, M))[min(i, 5)][b], ACHT)
    hint = rohr(B, [(-0.03, 0.245, -0.3, 0.01, 0.05), (-0.006, 0.14, -0.3, 0.045, 0.115), (0, 0.03, -0.3, 0.056, 0.13), (0, -0.1, -0.27, 0.046, 0.09), (0, -0.22, -0.29, 0.032, 0.042), (0, -0.34, -0.39, 0.026, 0.032), (0, -0.5, -0.36, 0.024, 0.026), (0, -0.53, -0.34, 0.028, 0.028)],
                lambda i, b: ((D, M, M, D), (M, H, H, M), (H, W, W, M), (H, H, W, H), (M, M, H, H), (D, D, M, M), (T, D, M, M))[min(i, 6)][b], ACHT)
    zapfen(B, 0.13, 0.235, -0.07, -0.01, 0.06, H)
    zapfen(B, 0.12, -0.3, -0.085, -0.01, 0.06, H)
    for k_, us in ((vorn, (3.5, 4.0, 4.5)), (hint, (4.35, 5.3, 5.75))):  # Winkelzeichen auf den Läufen
        for u in us:
            falte(B, k_, u, -1.9, 1.9, 0.12, D, 0.0, 0.3, 0.004, T)
    siegel(B, (0.057, 0.03, -0.298), (1, 0, 0), 0.062, '#7ae0ff', T, zahl=6)
    for z, zz, yy, l in ((0.215, 0.045, 0.13, 0.2), (0.235, 0.04, 0.02, 0.2), (-0.3, 0.07, -0.07, 0.17)):  # Fellagen auf Blatt und Keule
        for i in (-1, 1, 0):
            a = Vector((0.034, yy + (0.02 if i == 0 else 0), z + i * zz))
            feder(fell, a, a + Vector((0.09, -1, i * 0.12 - 0.35)).normalized() * l * (1 if i else 1.2), 0.062, W if i else H, D, (1, 0.25, 0), M, voll=0.3)
    for z in (0.27, -0.345):  # Pfoten mit Zehen und Krallen
        rohr(B, [(0, -0.5, z - 0.03, 0.03, 0.03, 0.05), (0, -0.53, z + 0.03, 0.05, 0.035, 0.06), (0, -0.56, z + 0.09, 0.045, 0.02, 0.035)], D, ACHT)
        for i in (-1, 0, 1):
            p = Vector((i * 0.032, -0.57, z + 0.085 - abs(i) * 0.015))
            rohr(B, [(*p, 0.018, 0.024), (*(p + Vector((i * 0.004, 0.004, 0.03))), 0.02, 0.026), (*(p + Vector((i * 0.006, -0.012, 0.055))), 0.012, 0.014)], W, RAUTE)
            spitz(B, p + Vector((i * 0.006, -0.004, 0.05)), p + Vector((i * 0.01, -0.026, 0.1)), 0.009, T)
    for a, b, br in (((0, -0.06, 0.19), (0, -0.28, 0.1), 0.07), ((0, -0.13, 0.2), (0, -0.36, 0.14), 0.055), ((0, -0.02, -0.38), (0, -0.23, -0.47), 0.09), ((0, -0.12, -0.32), (0, -0.31, -0.43), 0.07)):  # Federn an Ellbogen und Keule
        feder(fell, a, b, br, H, D, (0, 0.3, -1), W)
    f.b = B.formen() + fell.formen()
    return f


# ---------- Aschendrache ----------
def drache():
    """Meisterstück: S-förmiger Leib aus Schuppenfalten, riesige Fächerschwingen, Bart und Barteln eines Ryu."""
    f = Figur(gross=1.9, beinX=0.2, beinY=0.95, arm=[0, 0, 0], fluegel=True)
    P = Papier()
    T, D, R, H, O, G, E = '#3a1020', '#701a28', '#b42a26', '#dc4a26', '#f0842c', '#ffc452', '#f6dca8'
    k = Strang([(0.12, 0.86, -1.72, 0.008, 0.008), (0.17, 0.72, -1.52, 0.03, 0.032), (0.13, 0.58, -1.27, 0.052, 0.056), (0.02, 0.52, -1.0, 0.08, 0.085), (-0.05, 0.55, -0.74, 0.115, 0.12, 0.11),
                (-0.02, 0.63, -0.47, 0.165, 0.16, 0.15), (0, 0.69, -0.2, 0.19, 0.19, 0.18), (0, 0.76, 0.08, 0.235, 0.23, 0.25), (0, 0.84, 0.3, 0.215, 0.2, 0.26), (0, 0.98, 0.46, 0.14, 0.14, 0.19),
                (0, 1.14, 0.53, 0.1, 0.11, 0.12), (0, 1.29, 0.54, 0.084, 0.095, 0.09), (0, 1.41, 0.6, 0.082, 0.09, 0.085), (0, 1.46, 0.7, 0.085, 0.085, 0.085)], ZWOELF, 2)
    haut(P, k, lambda i, b: (T, T, D, D, O if i % 2 else G, G if i % 2 else E)[b], 0.06)

    def ton(t, w):  # Rücken dunkel, Flanke feurig
        return misch(misch(T, D, min(1, w * 2.2)), misch(R, H, min(1, w * 1.1)), min(1, max(0, w * 1.7 - 0.12)))
    # Schuppen laufen zum Schwanz hin aus
    schuppenfeld(P, k, 2.2, 10.0, 13, 3.9, lambda t: 0.042 + 0.062 * t, ton, O, 1.6, 0.012)
    schuppenfeld(P, k, 10.6, 18.0, 10, 3.9, lambda t: 0.112 + 0.03 * math.sin(t * 3), ton, O, 1.6, 0.018)
    schuppenfeld(P, k, 18.7, 25.0, 9, 3.7, lambda t: 0.096 - 0.03 * t, ton, O, 1.6, 0.013)
    # Rückenkamm: stehender Fächer, von der Stirn bis zur Schwanzspitze
    rip = []
    for i, (p, n) in enumerate(borte(k, 24.6, 2.4, 53)):
        t = i / 52
        i0 = min(int(24.6 + (2.4 - 24.6) * t), 25)
        l = (0.13 + 0.1 * math.sin(min(1, t * 1.7) * math.pi) * (t < 0.6) + 0.02) * (1 - 0.55 * max(0, t - 0.4)) * (1 if i % 2 else 0.55)
        rip.append((p - n * 0.015, p + (n * 0.8 - k.achsen[i0][0] * 0.75).normalized() * l))
    kamm, fahne = lambda i, j: (R, O, G)[j], Weich(0.3, [r[0] for r in rip], 0.25)
    bogenblatt(fahne, plissee(rip, 3, 0.03, (1, 0, 0), 0.7), kamm, kamm, (1, 0, 0), 0.008, None, 0.15)
    # Schwanzfächer
    q, t = Vector((0.13, 0.82, -1.66)), Vector((-0.12, 0.55, -0.83)).normalized()
    seit = Vector((1, 0.1, 0)).normalized()
    rip = [(q + t * 0.02 + seit * w * 0.01, q + (t * math.cos(w) + seit * math.sin(w)) * (0.36 - 0.05 * abs(w)) * (1 if i % 2 else 0.8)) for i, w in ((i, (i / 16 - 0.5) * 2.5) for i in range(17))]
    oben = t.cross(seit)
    faecher = Weich(0.6, [q])
    bogenblatt(faecher, plissee(rip, 4, 0.022, oben if oben.y > 0 else -oben, 0.8), lambda i, j: (D, R, H, G)[j], lambda i, j: (T, D, O, E)[j], oben if oben.y > 0 else -oben, 0.008, G)

    # Kopf
    K = Strang([(0, 1.45, 0.64, 0.085, 0.085), (0, 1.475, 0.73, 0.128, 0.095, 0.1), (0, 1.47, 0.83, 0.135, 0.085, 0.08), (0, 1.445, 0.91, 0.09, 0.065, 0.05), (0, 1.42, 1.02, 0.07, 0.048, 0.04), (0, 1.41, 1.12, 0.066, 0.05, 0.04), (0, 1.395, 1.18, 0.034, 0.032, 0.03)], ACHT)
    haut(P, K, lambda i, b: ((D, R, H, O), (D, R, H, O), (R, H, H, O), (R, H, O, E), (R, H, O, E), (D, R, H, E))[max(0, min(i, 5))][b], 0.07)
    U = rohr(P, [(0, 1.36, 0.72, 0.098, 0.04, 0.05), (0, 1.29, 0.83, 0.078, 0.02, 0.045), (0, 1.235, 0.95, 0.056, 0.014, 0.036), (0, 1.215, 1.05, 0.046, 0.014, 0.034), (0, 1.23, 1.1, 0.02, 0.012, 0.018)], lambda i, b: (T, T, H, G)[b], ACHT)
    g = Papier(True)
    for s in (-1, 1):  # Glut im Rachen, davor die gefaltete Zunge
        h, m, v = (U.pt(u, 0)[0] for u in (0.4, 1.6, 2.6))
        g.feld((h + Y * 0.006, U.pt(0.5, s)[0] + Y * 0.004, U.pt(1.6, s)[0] + Y * 0.004, m + Y * 0.006), '#ff8c1e', 1, Y)
        g.feld((m + Y * 0.006, U.pt(1.6, s)[0] + Y * 0.004, v + Y * 0.006), '#ffb02a', 1, Y)
        a, b, c = m + Y * 0.022, U.pt(2.6, 0)[0] + Y * 0.04, U.pt(3.5, 0)[0] + Y * 0.075
        x = Vector((s * 0.026, 0.014, 0))
        P.feld((a, a + x, b + x, b), '#8a1c30', 1 - 0.12 * s, Y)
        P.feld((b, b + x, c), '#a8243a', 1 - 0.12 * s, Y)
    bart, flamme = Weich(0.3), Weich(0.75)
    weiches = [fahne, faecher, bart, flamme]
    for s in (-1, 1):
        # Flammenmähne: züngelt hinter den Hörnern den Nacken hinab
        for i in range(9):
            p, n = k.pt(24.6 - i * 0.72, s * (0.75 if i % 2 else 1.5))
            d = (n + Vector((s * 0.25, 0.35 - 0.05 * i, -1.5))).normalized()
            feder(flamme, p - n * 0.02, p + d * (0.34 - 0.02 * i) * (1 if i % 2 else 0.8), 0.085, (R, H, O)[i % 3], R, n, G, voll=0.34, rueck=O)
        for i, u in enumerate((3.3, 3.7, 4.1)):  # Falten auf dem Nasenrücken
            falte(P, K, u, -1.2, 1.2, 0.12, O, 0.01, 0.25, 0.003, D)
        tierauge(f, P, (s * 0.115, 1.488, 0.872), (s * 0.78, 0.42, 0.5), (0, -0.4, 0.9), 0.036, '#ffd23a', D, braue=1.6)
        for u, l in ((4.7, 0.075), (4.2, 0.042), (3.7, 0.05), (3.2, 0.034)):  # Fangzähne
            p = K.pt(u, s * 2.7)[0]
            spitz(P, p, p + Vector((0, -l, 0.012)), 0.013, '#fff4dc')
        for u, l in ((3.2, 0.06), (2.6, 0.034), (2.0, 0.03)):
            p = U.pt(u, s * 0.95)[0]
            spitz(P, p, p + Vector((s * 0.008, l, 0.006)), 0.011, '#fff4dc')
        # Nüster
        p, n = K.pt(4.75, s * 1.0)
        schuppe(P, p, n, Vector((0, 0.3, -1)), 0.07, 0.05, D, None, 0.005)
        # große geschwungene Hörner, geringelt
        h = Strang([(s * 0.07, 1.53, 0.74, 0.036, 0.04), (s * 0.13, 1.63, 0.6, 0.034, 0.036), (s * 0.2, 1.67, 0.4, 0.026, 0.028), (s * 0.23, 1.74, 0.22, 0.016, 0.016), (s * 0.2, 1.86, 0.1, 0.001, 0.001)], SECHS, 3)
        haut(P, h, lambda i, b: misch('#6a3a30', '#fff0d0', min(1, i / 8)) if i % 2 else misch('#8a5238', '#ffe2b0', min(1, i / 8)), 0.05, 0.2)
        rohr(P, [(s * 0.11, 1.49, 0.72, 0.022, 0.024), (s * 0.2, 1.51, 0.6, 0.017, 0.018), (s * 0.28, 1.58, 0.49, 0.001, 0.001)], '#ffe2b0', SECHS)
        # Ohrfächer: plissierter Kragen hinter der Wange
        o = Vector((s * 0.1, 1.42, 0.7))
        rip = [(o, o + Vector((s * 0.72, math.sin(w) * 0.95, -0.55 - 0.25 * math.cos(w))).normalized() * (0.26 - 0.03 * abs(w)) * (1 if i % 2 else 0.72)) for i, w in ((i, 0.75 - i * 0.27) for i in range(9))]
        bogenblatt(P, plissee(rip, 3, 0.018, (s * 0.4, 0, 1), 0.8), lambda i, j: (D, H, G)[j], lambda i, j: (T, D, O)[j], (s * 0.4, 0, 1), 0.007, E)
        # lange Barteln
        bartel = Weich(1.0, [(s * 0.055, 1.4, 1.12)])
        rohr(bartel, [(s * 0.055, 1.4, 1.12, 0.012, 0.012), (s * 0.16, 1.36, 1.2, 0.01, 0.01), (s * 0.25, 1.22, 1.13, 0.008, 0.008), (s * 0.3, 1.1, 0.98, 0.006, 0.006), (s * 0.4, 1.06, 0.84, 0.001, 0.001)], G, RAUTE, 2)
        weiches.append(bartel)
        for i in range(5):  # Bart am Unterkiefer
            p = U.pt(0.3 + i * 0.62, s * 2.2)[0] + Vector((0, 0.022, 0.012))
            feder(bart, p, p + Vector((s * (0.05 - i * 0.008), -0.17 + 0.018 * i, -0.1)), 0.05, (D, R, H, O, G)[i], T, (s, 0, 0.6), G, bauch=0.34, voll=0.27)
        # Wangenhaut spannt zwischen Ober- und Unterkiefer
        a, b, c, d = K.pt(0.9, s * 2.4)[0], K.pt(3.0, s * 2.7)[0], U.pt(1.5, s * 1)[0], U.pt(0.15, s * 1.2)[0]
        m = (a + b + c + d) / 4 + Vector((-s * 0.02, 0, -0.02))
        P.feld((a, b, m), R, 0.9, (s, 0, 0.2)); P.feld((b, c, m), D, 0.8, (s, 0, 0.2)); P.feld((c, d, m), D, 1, (s, 0, 0.2)); P.feld((d, a, m), R, 1, (s, 0, 0.2))
        P.feld((b, c, m), T, 0.8, (-s, 0, 0)); P.feld((a, b, m), T, 0.8, (-s, 0, 0))
    # Stirnjuwel in goldener Falte
    p, n = K.pt(1.9, 0)
    schuppe(P, p, n, Z, 0.15, 0.085, GOLD, T, 0.004, saumbreit=0.12)
    for q, t in ((-1, 1.15), (1, 0.85)):
        g.feld((p + n * 0.02 - Z * 0.035, p + n * 0.012 + Vector((q * 0.022, 0, 0.005)), p + n * 0.03 + Z * 0.005), '#ff8c1e', t, n)
        g.feld((p + n * 0.018 + Z * 0.055, p + n * 0.012 + Vector((q * 0.022, 0, 0.005)), p + n * 0.03 + Z * 0.005), '#ff8c1e', t, n)

    # Bauchplatten: gewölbte Querfalten, dazwischen glüht es an der Brust hervor
    for u in range(5, 25):
        rand = [k.pt(u + 0.3, v) for v in (4.05, 5, 6, 7, 7.95)]
        ende = [k.pt(min(u + 1.0, 25.99), v) for v in (4.05, 5, 6, 7, 7.95)]
        glut = 12 <= u <= 21
        for i in range(4):
            (a, na), (b, nb), (c, nc), (d, nd) = rand[i], rand[i + 1], ende[i + 1], ende[i]
            h = [0.0 if q in (0, 4) else 0.016 for q in (i, i + 1)]
            P.feld((a + na * h[0], b + nb * h[1], c + nc * h[1], d + nd * h[0]), E if i in (1, 2) else G, (0.92, 1.1, 0.98, 0.86)[i], na)
            e0, e1 = k.pt(u, 4.05 + i * 0.975), k.pt(u, 5.025 + i * 0.975)
            if glut and i in (1, 2):
                g.feld((a + na * 0.006, b + nb * 0.006, e1[0] + e1[1] * 0.006, e0[0] + e0[1] * 0.006), '#ff7a18', 1.1, na)
    # Drachenperle in der rechten Vorderklaue
    c = Vector((0.262, 0.155, 0.5))
    perle = kugel(0.085, '#ffe27a', c, stufe=1)
    for q in perle.f:
        g.feld([perle.v[i] for i in q], '#ff9a1e' if sum(q) % 3 else '#ffd23a', 1.1 if sum(q) % 2 else 0.9, sum((perle.v[i] for i in q), Vector()) / len(q) - c)
    f.g += g.formen()

    # Beine: vorn greifend, hinten angezogen
    for s in (-1, 1):
        v = rohr(P, [(s * 0.15, 0.86, 0.22, 0.05, 0.07), (s * 0.23, 0.7, 0.24, 0.075, 0.1), (s * 0.29, 0.52, 0.2, 0.05, 0.062), (s * 0.29, 0.44, 0.24, 0.045, 0.05), (s * 0.26, 0.32, 0.38, 0.03, 0.034), (s * 0.25, 0.24, 0.43, 0.036, 0.036)], lambda i, b: (D, R, H, O)[b], ACHT)
        tatze(P, (s * 0.25, 0.25, 0.43), (s * 0.1, -0.5, 0.85), 0.115, D, E, 4)
        h = rohr(P, [(s * 0.1, 0.78, -0.24, 0.06, 0.1), (s * 0.2, 0.62, -0.2, 0.085, 0.15), (s * 0.27, 0.44, -0.1, 0.06, 0.09), (s * 0.27, 0.34, -0.12, 0.045, 0.055), (s * 0.25, 0.22, -0.32, 0.03, 0.036), (s * 0.25, 0.09, -0.29, 0.036, 0.038)], lambda i, b: (D, R, H, O)[b], ACHT)
        tatze(P, (s * 0.25, 0.1, -0.29), (s * 0.12, -0.35, 0.95), 0.13, D, E, 4)
        siegel(P, h.pt(1.25, s * 2)[0] + Vector((s * 0.03, 0, 0)), (s, 0.2, 0.1), 0.075, GOLD, T)
        for x, zahl in ((v, 3),):
            for i in range(zahl):
                p, n = x.pt(0.75 + i * 0.6, s * 1.6)
                schuppe(P, p, n, Vector((0, -1, 0.1)), 0.17 - i * 0.025, 0.12 - i * 0.02, (D, R, H)[i], O, 0.02)
        spitz(P, (s * 0.29, 0.475, 0.215), (s * 0.32, 0.5, 0.04), 0.032, E, (0, -0.012, 0))
        spitz(P, (s * 0.27, 0.34, -0.11), (s * 0.285, 0.41, -0.29), 0.032, E, (0, -0.012, 0))
    f.r = sum([w.formen() for w in weiches], P.formen())

    # Schwinge: Armknochen, davon Plissee zum Hinterrand. Handfächer, Unterarmfeld, Körperfeld gehen ineinander über
    # Alles schwingt gemeinsam, am Armknochen fest
    wurzel, ell, hand_, kuppe = Vector((-0.02, 0.0, 0.1)), Vector((0.32, 0.17, 0.02)), Vector((0.66, 0.3, 0.3)), Vector((1.62, 0.12, 0.2))
    B = Weich(0.55, [wurzel, wurzel.lerp(ell, 0.5), ell, ell.lerp(hand_, 0.5), hand_, hand_.lerp(kuppe, 0.33), hand_.lerp(kuppe, 0.66), kuppe], 0.95)
    haupt = [(kuppe, 1), (Vector((1.56, 0.02, -0.34)), 1), (Vector((1.28, -0.02, -0.74)), 1), (Vector((0.9, 0.0, -0.94)), 1), (Vector((0.5, 0.03, -0.86)), 1), (Vector((0.25, 0.04, -0.68)), 1)]
    anf = [hand_ + Vector((0.02, 0, 0)), hand_, hand_ + Vector((-0.01, 0, -0.02)), hand_.lerp(ell, 0.35), ell, wurzel + Vector((0.1, 0.02, -0.06))]
    rip, je = [], 6
    for a in range(5):
        for i in range(je):
            t = i / je
            e = haupt[a][0].lerp(haupt[a + 1][0], t)
            w = anf[a].lerp(anf[a + 1], t)
            e = w + (e - w) * (1 + 0.04 * math.sin(t * math.pi) - 0.17 * math.sin(t * math.pi) ** 0.7)  # Bogen zwischen den Fingern
            rip.append((w, e))
    rip.append((anf[-1], haupt[-1][0]))
    lagen = 6
    G2 = plissee(rip, lagen, 0.032, Y, 0.55, 0.07)
    f_oben = (T, D, R, H, O, G)
    f_unten = (R, O, G, E, G, H)
    bogenblatt(B, G2, lambda i, j: f_oben[j] if (i // 3) % 2 or j in (0, 5) else misch(f_oben[j], f_oben[max(0, j - 1)], 0.45), lambda i, j: f_unten[j], Y, 0.01, E, 0.14)
    # Finger auf den Hauptrippen, mit Kralle am Ende
    for a in range(5):
        r = G2[a * je]
        st = [(*(q + Y * 0.012), 0.024 * (1 - 0.75 * j / lagen) + 0.003, 0.03 * (1 - 0.75 * j / lagen) + 0.003) for j, q in enumerate(r)]
        rohr(B, st[::1], lambda i, b: misch(T, D, i / 6), RAUTE, quer=(0, 0, 1) if a < 2 else (1, 0, 0))
        d = (r[-1] - r[-2]).normalized()
        spitz(B, r[-1] - d * 0.03, r[-1] + d * 0.1 - Y * 0.02, 0.014, E)
    arm_ = Strang([(*wurzel, 0.07, 0.08), (*wurzel.lerp(ell, 0.5), 0.075, 0.075), (*ell, 0.046, 0.05), (*ell.lerp(hand_, 0.4), 0.05, 0.05), (*hand_, 0.034, 0.038), (*hand_.lerp(kuppe, 0.5), 0.022, 0.024), (*kuppe, 0.004, 0.004)], SECHS, 1, (0, 0, 1))
    haut(B, arm_, lambda i, b: (D, R, H)[b])
    spitz(B, hand_ + Vector((0, 0.01, 0.02)), hand_ + Vector((0.05, 0.1, 0.2)), 0.032, E, (0, 0.03, 0))  # Daumenkralle
    # Deckfedern: zwei Lagen Faltschuppen entlang des Arms, wie beim Kranich
    weg = [wurzel, wurzel.lerp(ell, 0.5), ell, ell.lerp(hand_, 0.5), hand_, hand_.lerp(kuppe, 0.3), hand_.lerp(kuppe, 0.62)]
    for lage, (l, br, c, sm, dy) in enumerate(((0.34, 0.12, R, O, 0.03), (0.22, 0.105, D, H, 0.055), (0.12, 0.09, T, R, 0.075))):
        n = 15
        for i in range(n):
            x = (i + 0.5 * (lage % 2)) / n * 5.8
            p = weg[int(x)].lerp(weg[int(x) + 1], x - int(x))
            zug = min(len(rip) - 1, int(rip.index(min(rip, key=lambda q: (q[0] - p).length + max(0, x - 4) * 0.0)) if x < 4 else 4 - (x - 4) * 2))
            d = (rip[max(0, zug)][1] - p).normalized() if x < 4 else Vector((0.55 + 0.12 * x * 0.3, 0, -0.8)).normalized()
            ll = l * (1 - 0.07 * max(0, x - 3) * 1.6)
            feder(B, p + Y * (dy - 0.01), p + d * ll + Y * (dy * 0.9 + 0.02), br, c, D, Y, sm, bauch=0.5)
    f.b = [o.um(dreh=(0.42, 0, 0.2)) for o in B.formen()]  # angestellt: von vorn sieht man die Fächerseite
    return f


# ---------- Harpyie ----------
def harpyie():
    """Fliegendes Riesenauge: gefaltete Lider, Hörnerschopf, Kranichschwingen."""
    f = Figur(gross=1.1, beinX=0.115, beinY=0.72, arm=[0, 0, 0], fluegel=True)
    P, g, schopf, flaum = Papier(), Papier(True), Weich(0.5), Weich(0.3)
    T, W, L, R, A, G = '#34102c', '#7c2444', '#94409a', '#dc82b4', '#f08a34', '#ffc862'
    k = Strang([(0, 0.5, -0.13, 0.03, 0.03), (0, 0.57, -0.08, 0.065, 0.06), (0, 0.68, -0.03, 0.098, 0.08, 0.1), (0, 0.78, -0.03, 0.09, 0.075, 0.09), (0, 0.88, -0.02, 0.05, 0.05), (0, 0.94, 0, 0.05, 0.05)], ZWOELF)
    haut(P, k, lambda i, b: (T, T, W, W, L, R)[b])
    schuppenfeld(P, k, 1.0, 4.0, 5, 6, 0.062, lambda t, w: misch(T, W, w) if w < 0.5 else misch(W, R, (w - 0.5) * 1.8), G, 1.7, 0.012)
    # Schädel um das Auge, nach hinten in einen Schopf gezogen
    o = Vector((0, 1.08, 0.08))
    K = Strang([(0, 1.38, -0.5, 0.002, 0.002), (0, 1.27, -0.33, 0.07, 0.06), (0, 1.15, -0.16, 0.17, 0.16, 0.13), (0, 1.09, -0.02, 0.24, 0.24, 0.19), (0, 1.08, 0.1, 0.262, 0.255, 0.205), (0, 1.08, 0.17, 0.235, 0.2, 0.17)], ZWOELF)
    haut(P, K, lambda i, b: (W, W, W, W, T, T)[b], 0.07)
    schuppenfeld(P, K, 1.2, 4.0, 4, 5.0, lambda t: 0.09 + 0.045 * t, lambda t, w: misch(L, W, w), R, 1.7, 0.016)

    def kugel_(x, y, ab=0.0):
        r = 0.222 + ab
        return o + Vector((x, y, math.sqrt(max(0.0004, r * r - x * x - y * y))))
    n = 12
    stufen = [(0.0, 0, '#fff08a'), (0.06, 0, '#ffd23c'), (0.12, 0.5, '#ffae22'), (0.17, 0, '#f07a1c'), (0.214, 0.5, '#c8401c')]
    for a in range(1, 5):
        (r0, v0, _), (r1, v1, c) = stufen[a - 1], stufen[a]
        for i in range(n):
            w = [(i + v0) / n * TAU, (i + 1 + v0) / n * TAU, (i + v1) / n * TAU, (i + 1 + v1) / n * TAU]
            a0, a1 = kugel_(math.cos(w[0]) * r0, math.sin(w[0]) * r0), kugel_(math.cos(w[1]) * r0, math.sin(w[1]) * r0)
            b0, b1 = kugel_(math.cos(w[2]) * r1, math.sin(w[2]) * r1), kugel_(math.cos(w[3]) * r1, math.sin(w[3]) * r1)
            t = 1.1 if i % 2 else 0.86
            if v1 >= v0:
                g.feld((a0, a1, b0), c, t, a0 - o)
                g.feld((a1, b1, b0), c, 2 - t, a0 - o)
            else:
                g.feld((a0, a1, b1), c, t, a0 - o)
                g.feld((a0, b1, b0), c, 2 - t, a0 - o)
    schlitz = [(0.175, 0.0005), (0.1, 0.02), (0.03, 0.034), (-0.04, 0.034), (-0.11, 0.019), (-0.175, 0.0005)]
    for (y0, b0), (y1, b1) in zip(schlitz, schlitz[1:]):  # Schlitzpupille, zur Mitte gefaltet
        for s in (-1, 1):
            P.feld((kugel_(0, y0, 0.018), kugel_(s * b0, y0, 0.01), kugel_(s * b1, y1, 0.01), kugel_(0, y1, 0.018)), '#1a0812', 1 + 0.3 * s, Z)
    g.feld((kugel_(-0.1, 0.05, 0.012), kugel_(-0.05, 0.07, 0.012), kugel_(-0.06, 0.03, 0.012)), '#fffbe8', 1.2, Z)
    # Lider: Plissee, oben zornig zur Mitte gesenkt, unten eine Spitze wie auf dem Blatt
    for oben in (True, False):
        rip = []
        for i in range(15):
            t = i / 14 * 2 - 1
            b = abs(t)
            if oben:
                aus, inn = (t * 0.275, 0.262 * math.sqrt(1 - t * t * 0.96), 0.05), (t * 0.212, 0.118 + 0.035 * math.sin(math.pi * b ** 0.8) - 0.07 * b ** 3)
            else:
                aus, inn = (t * 0.272, -0.215 * math.sqrt(1 - t * t * 0.96), 0.04), (t * 0.21, -0.128 - 0.035 * math.sin(math.pi * min(1, b * 1.3) ** 0.7) + 0.13 * b ** 3)
            rip.append((o + Vector(aus), kugel_(inn[0], inn[1], 0.028)))
        G2 = plissee(rip, 3, 0.012, (0, 0.6 if oben else -0.6, 1), 0.5, 0.035)
        bogenblatt(P, G2, lambda i, j: ((T, W, L) if oben else (T, T, W))[j], T, (0, 0.6 if oben else -0.6, 1), 0.012, G if oben else R, 0.12)
    # Schnabel
    rohr(P, [(0, 0.915, 0.2, 0.05, 0.04), (0, 0.885, 0.29, 0.036, 0.035), (0, 0.83, 0.335, 0.02, 0.02), (0, 0.765, 0.335, 0.001, 0.001)], lambda i, b: (A, G)[b], RAUTE)
    rohr(P, [(0, 0.875, 0.18, 0.036, 0.02), (0, 0.835, 0.24, 0.022, 0.014), (0, 0.8, 0.27, 0.001, 0.001)], '#a8502c', RAUTE)
    for s in (-1, 1):
        for st, c0, c1 in (([(s * 0.15, 1.25, 0.05, 0.046, 0.05), (s * 0.27, 1.38, 0.0, 0.036, 0.04), (s * 0.35, 1.5, -0.12, 0.022, 0.024), (s * 0.34, 1.64, -0.28, 0.001, 0.001)], T, R),
                           ([(s * 0.24, 1.12, 0.04, 0.036, 0.04), (s * 0.36, 1.15, 0.02, 0.024, 0.026), (s * 0.45, 1.24, -0.08, 0.001, 0.001)], T, R),
                           ([(s * 0.18, 1.0, 0.06, 0.028, 0.03), (s * 0.24, 0.99, 0.08, 0.017, 0.019), (s * 0.28, 1.03, 0.04, 0.001, 0.001)], '#a04a24', G)):
            h = Strang(st, SECHS, 2, (0, 0, 1))
            haut(P, h, lambda i, b: misch(c0, c1, min(1, i / 5)), 0.05)
        for i in range(4):  # Schopffedern
            feder(schopf, (s * (0.04 + 0.03 * i), 1.3 - 0.02 * i, -0.06 - 0.03 * i), (s * (0.07 + 0.07 * i), 1.56 - 0.1 * i, -0.44 - 0.03 * i), 0.085, (L, W, L, W)[i], R, (s * 0.3, 1, 0.3), R, voll=0.3)
        # Fänge
        rohr(P, [(s * 0.045, 0.6, -0.05, 0.05, 0.06), (s * 0.08, 0.47, -0.01, 0.045, 0.055), (s * 0.095, 0.36, 0.02, 0.022, 0.026), (s * 0.09, 0.2, -0.05, 0.016, 0.018), (s * 0.09, 0.16, -0.04, 0.022, 0.022)], lambda i, b: (W, L)[b] if i < 2 else A, RAUTE)
        for i in range(5):
            w = i / 5 * TAU
            q = Vector((math.cos(w), 0, math.sin(w)))
            p = Vector((s * 0.078, 0.5, -0.01))
            feder(flaum, p + q * 0.03, p + q * 0.06 - Y * 0.2, 0.07, L if i % 2 else W, T, q, R)
        tatze(P, (s * 0.09, 0.15, -0.04), (s * 0.1, -0.35, 0.9), 0.1, A, T, 3)
    for i in range(7):  # Schwanzfächer
        w = (i / 6 - 0.5) * 1.7
        a = Vector((0.02 * (i - 3), 0.545, -0.1 + 0.004 * abs(i - 3)))
        feder(schopf, a, a + Vector((math.sin(w) * 0.8, -0.42 - 0.02 * abs(i - 3), -math.cos(w))).normalized() * (0.5 - 0.035 * abs(i - 3)), 0.13, L if i % 2 else W, R if i % 2 else L, (0, 1, -0.5 - 0.02 * i), G)
    f.g, f.r = g.formen(), P.formen() + schopf.formen() + flaum.formen()
    # Schwinge
    B = Weich(0.45)
    wurzel, ell, hand_, kuppe = Vector((-0.02, 0.0, 0.0)), Vector((0.25, 0.06, -0.09)), Vector((0.52, 0.13, 0.09)), Vector((0.72, 0.13, 0.11))
    haut(B, Strang([(*wurzel, 0.055, 0.055), (*ell, 0.04, 0.042), (*hand_, 0.034, 0.036), (*kuppe, 0.004, 0.004)], SECHS, 2, (0, 0, 1)), lambda i, b: (T, W, L)[b])
    for i in range(9):  # Handschwingen, einzeln gespreizt
        t = i / 8
        w = 0.18 + t * 1.25
        a = kuppe.lerp(hand_, min(1, t * 1.3)) - Y * 0.004 * i
        l = 0.62 + 0.14 * math.sin(t * 2.4)
        d = Vector((math.cos(w), -0.12 - 0.16 * (1 - t), -math.sin(w))).normalized()
        feder(B, a - d * 0.02, a + d * l, 0.115, misch(T, L, 0.55 + 0.45 * (i % 2)), R, Y, R, bauch=0.5, rueck=L)
        if i % 2 == 0:
            augenfleck(B, a - d * 0.02, a + d * l, 0.115, Y, G, T)
    for i in range(7):  # Armschwingen
        t = i / 6
        a = hand_.lerp(ell, t * 2) if t < 0.5 else ell.lerp(wurzel, t * 2 - 1)
        a = a + Vector((0.07 * t * t, 0, 0))  # Körpernahe Federn laufen am Leib vorbei
        d = Vector((0.28 * (1 - t) + 0.1 * t, -0.1, -1)).normalized()
        feder(B, a - Y * 0.012 * (1 + i % 2), a + d * (0.56 - 0.13 * t), 0.13, L if i % 2 else misch(T, L, 0.6), R, Y, R, bauch=0.5, rueck=L)
    weg = [wurzel, ell, hand_, kuppe]
    B.anker += [a.lerp(b, x) for a, b in zip(weg, weg[1:]) for x in (0, 0.33, 0.67)] + [kuppe]
    for lage, (l, br, c, sm, dy, n) in enumerate(((0.27, 0.105, W, R, 0.022, 11), (0.16, 0.09, T, A, 0.042, 11))):
        for i in range(n):
            x = 0.25 + (i + 0.5 * lage) / n * 2.7
            p = weg[int(x)].lerp(weg[int(x) + 1], x - int(x))
            w = 1.62 - 0.36 * max(0, x - 1) - 0.12 * max(0, x - 2) * 3
            d = Vector((math.cos(w), -0.06, -math.sin(w)))
            feder(B, p + Y * dy, p + d * l + Y * (dy - 0.005), br, c, T, Y, sm, bauch=0.5)
    spitz(B, hand_, hand_ + Vector((0.08, 0.08, 0.14)), 0.024, G, (0, 0.02, 0))
    f.b = [o.um(dreh=(0.46, 0, 0.02)) for o in B.formen()]  # angestellt: von vorn sieht man die Fächerseite
    return f


# ---------- Leerenbrut ----------
def brut():
    """Spinnenträger mit prallem Leuchtsack: Eierstränge winden sich darin, drei Totenkopf-Siegel halten ihn verschlossen."""
    f = Figur(gross=1.2, beinX=0.16, beinY=0.6, arm=[0, 0, 0], schwung=0.23, beinSpiegel=True)
    P, g, baender = Papier(), Papier(True), []
    T, D, M, H, V, W = '#2a1220', '#4a2430', '#7a4440', '#b87c5c', '#8a3ca8', '#d8a0ec'
    o, R = Vector((0, 1.08, -0.3)), 0.42

    def ball(w, t, r=1.0):  # w: rundum, t: 0 oben .. pi unten
        return o + Vector((math.sin(t) * math.sin(w) * R * r, math.cos(t) * R * r * 1.03, math.sin(t) * math.cos(w) * R * r))
    # Sack: Wasserbomben-Faltung, Berge und Täler wechseln je Reihe
    n, reihen = 14, 8
    farben = ['#f8f27a', '#f0ee4a', '#dce62c', '#c6da20', '#a4c41c', '#8aac1c', '#6e901c', '#587620']
    for j in range(reihen):
        t0, t1 = j / reihen * math.pi, (j + 1) / reihen * math.pi
        for i in range(n):
            v0, v1 = 0.5 * (j % 2), 0.5 * ((j + 1) % 2)
            r0, r1 = (1.0 if j % 2 else 0.97), (0.97 if j % 2 else 1.0)
            a, b = ball((i + v0) / n * TAU, t0, r0), ball((i + 1 + v0) / n * TAU, t0, r0)
            c, d = ball((i + v1) / n * TAU, t1, r1), ball((i + 1 + v1) / n * TAU, t1, r1)
            if v1 > v0:
                g.feld((a, b, c), farben[j], 1.1 + 0.06 * math.sin(i * 2.3 + j), a - o)
                g.feld((b, d, c), farben[j], 0.88 + 0.07 * math.sin(i * 1.7 + j * 2), a - o)
            else:
                g.feld((a, b, d), farben[j], 1.1 + 0.06 * math.sin(i * 2.3 + j), a - o)
                g.feld((a, d, c), farben[j], 0.88 + 0.07 * math.sin(i * 1.7 + j * 2), a - o)
    def haft(w, t, x, y, ab, kipp=0.0):
        """Punkt auf der Sackhaut, x quer und y hoch zur Stelle (w, t)."""
        m = (ball(w, t) - o).normalized()
        s_ = Y.cross(m).normalized()
        x, y = x * math.cos(kipp) - y * math.sin(kipp), x * math.sin(kipp) + y * math.cos(kipp)
        return o + (m * R + s_ * x + m.cross(s_) * y).normalized() * R * ab
    # Eierstränge: drei Spiralen leuchtender Blasen, in jeder ein eingerollter dunkler Keim
    for strang in range(3):
        vor = None
        for i in range(5):
            w, t = 0.66 + strang * TAU / 3 + 0.2 * i + 0.09 * (-1) ** i, 0.52 + 0.27 * i
            gr = (0.034, 0.062, 0.046, 0.085, 0.055, 0.07)[i]
            m = ball(w, t) - o
            if vor:  # Nabelschnur
                a, b = (haft(*vor, x, 0, 1.006) for x in (-0.007, 0.007))
                c, d = (haft(w, t, x, 0, 1.006) for x in (-0.007, 0.007))
                g.feld((a, b, d, c), '#7c9c1a', 1, m)
            vor = (w, t)
            rand = [(math.cos(j / 7 * TAU + 0.3) * gr, math.sin(j / 7 * TAU + 0.3) * gr) for j in range(7)]
            g.feld([haft(w, t, x * 1.14, y * 1.14, 1.01) for x, y in rand], '#7c9c1a', 1, m)
            for j in range(7):
                g.feld((haft(w, t, *rand[j], 1.016), haft(w, t, *rand[(j + 1) % 7], 1.016), haft(w, t, 0, 0, 1.016 + gr * 0.8)), '#ffff66' if j in (0, 1, 2) else '#eef53a', 1.2 if j in (0, 1, 2) else 1.0, m)
            if gr > 0.05:  # Keim: eingerollte Sichel
                bogen = [(math.cos(x) * 0.5, math.sin(x) * 0.5, 0.26 * math.sin((x + 0.6) / 4.0 * math.pi) + 0.02) for x in (-0.6, 0.4, 1.4, 2.4, 3.4)]
                for (x0, y0, b0), (x1, y1, b1) in zip(bogen, bogen[1:]):
                    g.feld([haft(w, t, x * gr * (1 + b), y * gr * (1 + b), 1.024 + gr * 0.55, i * 0.9) for x, y, b in ((x0, y0, b0), (x1, y1, b1), (x1, y1, -b1), (x0, y0, -b0))], '#5c7c12', 1, m)
    # Bannsiegel: gefaltete Papierstreifen mit Totenkopf, hängen von der Kordel über den Sack
    PAP, PAP2 = '#f6ead0', '#cdb492'
    for nr, w in enumerate((0.0, TAU / 3, -TAU / 3)):
        zettel = Weich(0.18, [ball(w, 0.2)], 0.6)
        lagen = [(0.22, 1.0, 0.06), (0.45, 1.005, 0.105), (0.72, 1.007, 0.12), (1.0, 1.007, 0.12), (1.24, 1.012, 0.12), (1.36, 1.045, 0.105)]

        def blatt(x, t, ab=0.0):
            j = max(i for i in range(5) if lagen[i][0] <= t + 1e-6)
            (t0, r0, b0), (t1, r1, b1) = lagen[j], lagen[j + 1]
            q = (t - t0) / (t1 - t0)
            m = (ball(w, t) - o).normalized()
            s_ = Y.cross(m).normalized()
            return o + m * R * (r0 + (r1 - r0) * q + ab) + s_ * x * (b0 + (b1 - b0) * q)
        G2 = [[blatt(x, t, 0.02 if x == 0 else 0) for t, _, _ in lagen] for x in (-1, 0, 1)]
        m = ball(w, 0.85) - o
        bogenblatt(zettel, G2, lambda i, j: V if j in (0, 4) else PAP, PAP2, m, 0.006, W, 0.08)

        def s2(x, y, ab=0.032):  # Siegelfläche: x quer, y hoch, Mitte bei t = 0.88
            return blatt(x, 0.86 - y * 0.24, ab)
        umr = [(-0.4, 0.85), (0, 1.0), (0.4, 0.85), (0.72, 0.3), (0.62, -0.15), (0.34, -0.32), (0.3, -0.85), (0, -0.95), (-0.3, -0.85), (-0.34, -0.32), (-0.62, -0.15), (-0.72, 0.3)]
        for i in range(12):
            zettel.feld((s2(*umr[i]), s2(*umr[(i + 1) % 12]), s2(0, 0.2, 0.05)), '#4a1c50', 1.25 if i in (0, 1, 2, 11) else 0.9, m)
        for s in (-1, 1):
            zettel.feld((s2(s * 0.1, -0.02, 0.055), s2(s * 0.16, 0.24, 0.055), s2(s * 0.5, 0.34, 0.052), s2(s * 0.44, -0.02, 0.05)), '#e8ff5a', 1.2, m)
            zettel.feld((s2(s * 0.06, -0.52, 0.045), s2(s * 0.12, -0.52, 0.045), s2(s * 0.12, -0.9, 0.04), s2(s * 0.06, -0.9, 0.04)), PAP, 1, m)
        zettel.feld((s2(0, -0.08, 0.055), s2(0.09, -0.3, 0.05), s2(-0.09, -0.3, 0.05)), PAP, 1, m)
        baender.append(zettel)
    # Kelch: gefaltete Hüllblätter umfassen den Sack
    for i in range(8):
        w0 = (i + 0.5) / 8 * TAU
        lang = 1.36 if i % 2 else 1.72
        G2 = []
        for a in range(5):
            u = a / 4 * 2 - 1
            reihe = []
            for j in range(6):
                x = j / 5
                b = 0.46 * math.sin(min(1, 0.5 + x * 0.5) * math.pi) ** 0.7 * (1 - x ** 3) + 0.001
                t = math.pi - 0.25 - (math.pi - 0.25 - lang) * x
                reihe.append(ball(w0 + u * b / max(0.5, math.sin(t)) * 0.95, t, 1.012 + (0.045 if a == 2 else 0.0) + 0.03 * x ** 3 * (1 - abs(u))))
            G2.append(reihe)
        mitte = ball(w0, 1.9) - o
        bogenblatt(P, G2, lambda p, j: (T, D, M, M, H)[j], lambda p, j: H, mitte, 0.012, None, 0.12)
        for a, b in ((0, 1), (4, 3)):  # umgeschlagener Saum
            for j in range(1, 5):
                P.feld([x + (x - o).normalized() * 0.01 for x in (G2[a][j], G2[a][j + 1], G2[a][j + 1].lerp(G2[b][j + 1], 0.35), G2[a][j].lerp(G2[b][j], 0.35))], H, 1.1, mitte)
    # Verschluss: gerafftes Papier, Kordel, flatternde Enden
    rip = [(ball(i / 16 * TAU, 0.24, 1.0), ball(i / 16 * TAU, 0.16, 1.1)) for i in range(17)]
    top = o + Y * R * 1.03
    rohr(P, [(0, top.y - 0.03, o.z, 0.1, 0.1), (0, top.y + 0.02, o.z, 0.06, 0.06), (0, top.y + 0.045, o.z, 0.06, 0.06), (0, top.y + 0.08, o.z, 0.04, 0.04)], lambda i, b: V if i == 1 else D, ZWOELF)
    for i in range(8):
        w = i / 8 * TAU
        q_ = Vector((math.sin(w), 0, math.cos(w)))
        a = Vector((0, top.y + 0.06, o.z)) + q_ * 0.02
        feder(P, a, a + q_ * 0.15 + Y * (0.17 if i % 2 else 0.11), 0.09, M if i % 2 else D, H, q_ * -0.6 + Y, H)
    for s in (-1, 1):
        a = [Vector(x) + Vector((0, top.y, o.z)) for x in ((s * 0.04, 0.03, -0.03), (s * 0.18, 0.1, -0.12), (s * 0.3, 0.02, -0.28), (s * 0.46, 0.06, -0.4), (s * 0.55, -0.08, -0.5))]
        br = (0.02, 0.045, 0.055, 0.05, 0.002)
        G2 = [[x + Vector((0, y * b, abs(y) * 0.02)) for x, b in zip(a, br)] for y in (-1, 0, 1)]
        flatter = Weich(0.9, [a[0]])
        bogenblatt(flatter, G2, V, W, (0, 0, 1), 0.008, None, 0.14)
        baender.append(flatter)
    # Leib: geschuppter Vorderkörper, trägt den Sack
    k = Strang([(0, 0.64, -0.42, 0.06, 0.05), (0, 0.64, -0.26, 0.15, 0.1, 0.1), (0, 0.65, -0.06, 0.17, 0.12, 0.13), (0, 0.69, 0.12, 0.16, 0.13, 0.13), (0, 0.72, 0.26, 0.1, 0.09, 0.09), (0, 0.73, 0.34, 0.07, 0.07, 0.07)], ZWOELF)
    haut(P, k, lambda i, b: (T, D, M, M, H, H)[b], 0.07)
    schuppenfeld(P, k, 2.0, 4.1, 4, 3.6, 0.12, lambda t, w: misch(D, M, w), H, 1.6, 0.018)
    # Schädel mit Maske, vier Augen, gewaltige Kieferzangen
    K = Strang([(0, 0.76, 0.28, 0.09, 0.09), (0, 0.79, 0.37, 0.155, 0.125, 0.11), (0, 0.765, 0.47, 0.16, 0.1, 0.1), (0, 0.7, 0.54, 0.09, 0.075, 0.075), (0, 0.63, 0.59, 0.04, 0.045, 0.035)], ACHT)
    mk, mk2 = '#d8bcae', '#a88478'
    haut(P, K, lambda i, b: ((D, D, D, D), (mk2, mk2, mk2, D), (mk, mk, mk2, D), (mk, mk, mk2, D))[max(0, min(i, 3))][b], 0.07)
    for i, u in enumerate((1.3, 1.62, 1.94)):  # Kriegsbemalung auf der Maske
        falte(P, K, u, -(1.0 - 0.2 * i), 1.0 - 0.2 * i, 0.1, V, 0.004, 0.4, 0.005, T)
    for s in (-1, 1):
        tierauge(f, P, (s * 0.094, 0.768, 0.532), (s * 0.5, 0.35, 0.8), (-s * 0.75, -0.6, 0.35), 0.04, '#eaff3a', mk2, T, braue=1.4)
        for u, v, gr in ((1.55, 1.75, 0.02), (1.1, 1.5, 0.016)):  # kleine Nebenaugen
            p, n = K.pt(u, s * v)
            a, h = Vector((s * 0.3, 0.5, -1)), n * 0.008
            t = (a - n * a.dot(n)).normalized()
            q = t.cross(n)
            P.feld([p + h * 0.6 + (t * x + q * y) * gr * 1.35 for x, y in ((-1.3, 0), (0, 0.7), (1.3, 0), (0, -0.7))], T, 1, n)
            g.feld([p + h * 1.4 + (t * x + q * y) * gr for x, y in ((-1.3, 0), (0, 0.6), (1.3, 0), (0, -0.6))], '#eaff3a', 1.1, n)
        z = Strang([(s * 0.06, 0.7, 0.5, 0.036, 0.04), (s * 0.16, 0.62, 0.62, 0.034, 0.038), (s * 0.19, 0.48, 0.72, 0.026, 0.03), (s * 0.12, 0.36, 0.74, 0.012, 0.014), (s * 0.03, 0.31, 0.72, 0.001, 0.001)], SECHS, 2, (0, 0.3, 1))
        haut(P, z, lambda i, b: misch(M, '#fff0d4', min(1, i / 4)), 0.05, 0.25)
        spitz(P, z.mitte[4], z.mitte[4] + Vector((-s * 0.1, -0.01, 0.0)), 0.016, '#fff0d4')
        # Fühler
        fuehler = Weich(0.45, [(s * 0.05, 0.87, 0.4)])
        baender.append(fuehler)
        rohr(fuehler, [(s * 0.05, 0.87, 0.4, 0.014, 0.014), (s * 0.13, 1.02, 0.52, 0.01, 0.01), (s * 0.2, 1.02, 0.68, 0.007, 0.007), (s * 0.22, 0.92, 0.78, 0.001, 0.001)], M, RAUTE, 2)
    # Kapuze: Fächer im Nacken, Rückseite violett
    c = Vector((0, 0.78, 0.33))
    rip = [(c + Vector((math.sin(w) * 0.07, math.cos(w) * 0.07, 0)), c + Vector((math.sin(w) * 0.31, math.cos(w) * 0.3, -0.05)) * (1 if i % 2 else 0.78)) for i, w in ((i, (i / 14 - 0.5) * 4.0) for i in range(15))]
    bogenblatt(P, plissee(rip, 3, 0.04, (0, 0.1, 1), 0.8, 0.02), lambda i, j: (T, V, W)[j], lambda i, j: (D, D, M)[j], (0, 0.1, 1), 0.01, W)
    # Gifttropfen unter dem Sack
    for x, y, z, l in ((0.12, 0.77, -0.5, 0.26), (-0.1, 0.82, -0.58, 0.25)):
        haut(g, Strang([(x, y, z, 0.008, 0.008), (x, y - l * 0.6, z, 0.014, 0.014), (x, y - l * 0.85, z, 0.032, 0.032), (x, y - l, z, 0.002, 0.002)], RAUTE), GIFT, 0.1)
    f.g += g.formen()
    f.r = sum([w.formen() for w in baender], P.formen())
    B, quast = Papier(), Weich(0.35)
    for z, l in ((-0.34, 1.0), (0.02, 0.92), (0.36, 1.05)):
        zz = z * 1.7
        b = Strang([(-0.06, 0.04, z * 0.3, 0.034, 0.036), (0.06, 0.12, z * 0.7, 0.05, 0.055), (0.26 * l, 0.33, z * 1.15, 0.034, 0.036), (0.32 * l, 0.31, z * 1.24, 0.04, 0.042), (0.4 * l, 0.02, z * 1.5, 0.027, 0.03), (0.44 * l, -0.22, zz, 0.024, 0.026), (0.5 * l, -0.6, zz * 1.12, 0.001, 0.001)], RAUTE, 1, (0, 0, 1))
        haut(B, b, lambda i, x: (D, M, H, M, D, T)[max(0, min(i, 5))] if x else (T, D, M, D, T, T)[max(0, min(i, 5))], 0.07)
        for u, br in ((2.5, 0.1), (1.2, 0.1)):  # Knieplatten
            p, nn = b.pt(u, 0)
            nn = nn if nn.y > 0 else -nn
            schuppe(B, p, nn, b.mitte[int(u) + 1] - b.mitte[int(u)], br * 1.6, br, M, H, 0.016)
        for u, h in ((3.4, 0.07), (4.2, 0.06), (4.9, 0.05)):  # Dornen
            p = b.mitte[int(u)].lerp(b.mitte[int(u) + 1], u - int(u))
            spitz(B, p, p + Vector((h, h * 0.5, 0)), 0.014, H)
        q = b.mitte[4]
        for w in range(3):  # Gamasche
            d = Vector((math.cos(w * 2.1), 0, math.sin(w * 2.1)))
            feder(quast, q + d * 0.012 + Y * 0.02, q + d * 0.05 - Y * 0.16 + Vector((0.03, 0, 0)), 0.055, V, W, d, W)
    f.b = B.formen() + quast.formen()
    return f


def anwenden(figuren, tuerme):
    figuren.GEGNER.update(wildsau=wildsau, eiswolf=eiswolf, drache=drache, harpyie=harpyie, brut=brut)
