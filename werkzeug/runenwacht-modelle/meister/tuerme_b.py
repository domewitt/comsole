"""Frost, Blitz und Chaos als Meister-Origami: Falzbalken mit heller Gratlinie, Plissee, zweifarbige Bänder.

Jede Stufe hat ihr eigenes Zeichen:
Frost  Eissplitter, Eisbündel | Gletscher: Eisberg, Kryodom: Kuppel auf Schneestern | Eislanze: Speer, Kryokanone: Eisrohr
Blitz  kleiner Kristall, Kristall mit Blitzkrone | Tesla-Spule: Wicklung mit Ring, Koloss: Rüstungsriese | Donnerglocke im Torii, EMP-Obelisk
Chaos  Hexenkessel, Giftballon | Seuchenturm: Pestmaske, Leerenportal: Trichterschlund | Fluchaltar: Flamme im Zettelkranz, Schattenauge
Alle Köpfe sind in echter Größe gezeichnet, auf_mass() rechnet die Vergrößerung aus baue.py heraus.
"""
from tuerme import *

CREME = '#f4e8cc'
LICHT = Vector((-0.38, 0.66, 0.65)).normalized()


# ---------- Papier-Werkbank ----------
def weht(liste, ab, anker, staerke, reich=None):
    """Alles, was seit Nummer ab dazukam, schwingt gemeinsam am Anker."""
    wehen(liste[ab:], anker, staerke, reich)


def achse(ort, richt):
    """Lage, die die y-Achse nach richt dreht (ohne eigene Rolle um richt)."""
    return Matrix.Translation(Vector(ort)) @ Vector((0, 1, 0)).rotation_difference(Vector(richt).normalized()).to_matrix().to_4x4()


def schale(liste, profil, n, farben, m=None, dreh=0.0, stark=0.26, spiel=0.05, glanz=0.0, zu=(True, True)):
    """Drehkörper aus farbigen Bändern: profil (Radius, Höhe), je Band eine Farbe. Läuft das Profil zurück, entsteht ein Hohlraum."""
    m = m or Matrix()
    v = [m @ Vector(polar(rr, i / n * TAU + dreh, y)) for rr, y in profil for i in range(n)]
    toepfe = {}
    for k, c in enumerate(farben):
        toepfe.setdefault(c, []).extend([k * n + i, k * n + n + i, k * n + n + (i + 1) % n, k * n + (i + 1) % n] for i in range(n))
    if zu[0]:
        toepfe[farben[0]].append(list(range(n)))
    if zu[1]:
        toepfe[farben[-1]].append([(len(profil) - 1) * n + i for i in reversed(range(n))])
    for c, fl in toepfe.items():
        nutz = sorted({i for x in fl for i in x})
        wo = {a: b for b, a in enumerate(nutz)}
        liste.append(tonen(Form([v[i] for i in nutz], [[wo[i] for i in x] for x in fl], c, glanz=glanz), stark, spiel))


def marke(liste, umriss, m, c, dicke=0.012):
    """Aufgemaltes Zeichen: flache Form, Vorderseite nach +z der Lage m."""
    o = flach(umriss, dicke, c, fase=0)
    o.v = [m @ p for p in o.v]
    liste.append(tonen(o, 0.05, 0.0))




def tonen(o, stark=0.26, spiel=0.1, unten=0.0):
    """Jeder Fläche ihren festen Ton: zum Licht hell, abgewandt dunkel, dazu etwas Zufall je Falte."""
    ys = [p.y for p in o.v]
    lo, hoch = min(ys), max(1e-6, max(ys) - min(ys))
    o.toene, o.weich = [], 1
    for f in o.f:
        p = [o.v[i] for i in f]
        n = Vector((0, 0, 0))
        for i, a in enumerate(p):
            n += a.cross(p[(i + 1) % len(p)])
        n = n.normalized() if n.length > 1e-10 else Vector((0, 1, 0))
        t = (sum(q.y for q in p) / len(p) - lo) / hoch
        o.toene.append(max(0.4, 1 + stark * n.dot(LICHT) + (zufall.random() - 0.5) * 2 * spiel - unten * (1 - t)))
    return o


def spitz(a, b, r, c, n=4, stark=0.24, **kw):
    """Gefaltete Spitze von a nach b."""
    return tonen(stab([a, b], [r, 0.002], c, n=n, **kw), stark, 0.06)


def form_huelle(p, c, stark=0.24, spiel=0.05, **kw):
    return tonen(huelle(p, c, **kw), stark, spiel)


def papier(liste, v, felder, dicke=0.012, kante=CREME):
    """Papier mit Vorder- und Rückseite. felder: (Eckennummern, Ton, Farbe vorn, Farbe hinten). Schnittkanten hell."""
    v = [Vector(p) for p in v]
    nr = [Vector((0, 0, 0)) for _ in v]
    rand = {}
    for e, *_ in felder:
        n = Vector((0, 0, 0))
        for i, a in enumerate(e):
            n += v[a].cross(v[e[(i + 1) % len(e)]])
        if n.length > 1e-10:
            n.normalize()
        for i, a in enumerate(e):
            nr[a] += n
            b = e[(i + 1) % len(e)]
            if (b, a) in rand:
                del rand[(b, a)]
            else:
                rand[(a, b)] = 1
    nr = [n.normalized() if n.length > 1e-6 else Vector((0, 0, 1)) for n in nr]
    k = len(v)
    voll = [p + n * dicke / 2 for p, n in zip(v, nr)] + [p - n * dicke / 2 for p, n in zip(v, nr)]
    toepfe = {}
    for e, ton, vorn, hint in felder:
        toepfe.setdefault(vorn, []).append((list(e), ton))
        toepfe.setdefault(hint, []).append(([i + k for i in reversed(e)], ton * 0.94))
    if kante:
        toepfe.setdefault(kante, [])
        toepfe[kante] += [([a, a + k, b + k, b], 1.12) for a, b in rand]
    for c, fl in toepfe.items():
        nutz = sorted({i for f, _ in fl for i in f})
        wo = {a: b for b, a in enumerate(nutz)}
        o = Form([voll[i] for i in nutz], [[wo[i] for i in f] for f, _ in fl], c, weich=1)
        o.toene = [t for _, t in fl]
        liste.append(o)


def faecher(liste, mitte, u, w, w0, w1, r0, r1, n, hub, c, c2, saum=None, saumbreit=0.16, nach=0.0, kante=CREME, dicke=0.012, innen=0.25):
    """Plissee: n Falten um mitte in der Ebene u-w. nach: schiebt den Außenrand aus der Ebene (Trichter). r1 darf eine Funktion sein."""
    m, u, w = Vector(mitte), Vector(u).normalized(), Vector(w).normalized()
    q = u.cross(w)
    v, felder = [], []
    ringe = [(0.0, innen), (1 - saumbreit, 1 - saumbreit * 0.6), (1.0, 1.0)] if saum else [(0.0, innen), (1.0, 1.0)]
    for i in range(n + 1):
        t = i / n
        a = w0 + (w1 - w0) * t
        d = u * math.cos(a) + w * math.sin(a)
        R = r1(t) if callable(r1) else r1
        R *= 1.0 if i % 2 == 0 else 0.93
        h = hub if i % 2 == 0 else -hub
        for s, hs in ringe:
            v.append(m + d * (r0 + (R - r0) * s) + q * (h * hs + nach * s))
    k = len(ringe)
    for i in range(n):
        ton = 1.16 if i % 2 else 0.8
        for j in range(k - 1):
            a = i * k + j
            f = [a, a + 1, a + k + 1, a + k]
            am = saum and j == k - 2
            felder.append((f, ton, saum if am else c, saum if am else c2))
    papier(liste, v, felder, dicke, kante)


def balken(liste, punkte, breit, aussen, c, grat=None, tief=0.85, spitze=False):
    """Falzholz: fünfkantiger Balken, außen eine schmale helle Gratfläche. aussen zeigt, wo der Grat liegt."""
    p = [Vector(q) for q in punkte]
    aus = aussen if callable(aussen) else (lambda i: aussen)
    v = []
    for i, q in enumerate(p):
        t = (p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]).normalized()
        o = Vector(aus(i))
        o = (o - t * o.dot(t)).normalized()
        s = t.cross(o)
        b = breit[i]
        g = 0.3 * b
        for x, y in ((g, 1.0 * tief), (1.0, 0.05), (0.0, -0.8 * tief), (-1.0, 0.05), (-g, 1.0 * tief)):
            xx = x if abs(x) == 1.0 or x == 0.0 else math.copysign(g, x) / b if b else 0
            v.append(q + s * xx * b + o * y * b)
    f, toene, gf = [], [], []
    ton = (1.08, 0.72, 0.66, 0.92)
    for i in range(len(p) - 1):
        for k in range(5):
            a, b = i * 5 + k, i * 5 + (k + 1) % 5
            fl = [a, b, b + 5, a + 5]
            if k == 4:
                gf.append(fl)
            else:
                f.append(fl)
                toene.append(ton[k] * (1.04 if i % 2 else 0.97))
    f += [[4, 3, 2, 1, 0], [(len(p) - 1) * 5 + k for k in range(5)]]
    toene += [0.8, 1.1]
    if grat is None:
        f += gf
        toene += [1.42] * len(gf)
    # Umlaufsinn prüfen: die erste Seitenfläche muss nach außen zeigen
    a, b, d = (v[f[0][i]] for i in (0, 1, 2))
    kehrt = (b - a).cross(d - a).dot((a + b) / 2 - p[0]) < 0
    if kehrt:
        f = [list(reversed(x)) for x in f]
        gf = [list(reversed(x)) for x in gf]
    o = Form(v, f, c, weich=1)
    o.toene = toene
    liste.append(o)
    if grat:
        o = Form(v, gf, grat, weich=1, glanz=0.7)
        o.toene = [1.12 if i % 2 else 1.0 for i in range(len(gf))]
        liste.append(o)


def band(liste, punkte, breiten, quer, c, c2, knick=0.035, gabel=0.16):
    """Wehendes Papierband mit Mittelfalz und Schwalbenschwanz; quer als Liste dreht das Band und zeigt die Rückseite."""
    p = [Vector(x) for x in punkte]
    n = len(p)
    qs = [Vector(x).normalized() for x in quer] if isinstance(quer[0], (tuple, list, Vector)) else [Vector(quer).normalized()] * n
    v, felder = [], []
    for i in range(n):
        t = (p[min(i + 1, n - 1)] - p[max(i - 1, 0)]).normalized()
        q = (qs[i] - t * qs[i].dot(t)).normalized()
        nn = q.cross(t)
        zur = -t * gabel if i == n - 1 else Vector((0, 0, 0))
        v += [p[i] - q * breiten[i], p[i] + nn * (knick if i % 2 else -knick * 0.6) + zur, p[i] + q * breiten[i]]
    for i in range(n - 1):
        a = i * 3
        h = 1.12 if i % 2 else 0.92
        felder += [([a, a + 3, a + 4, a + 1], h * 1.12, c, c2), ([a + 1, a + 4, a + 5, a + 2], h * 0.82, c, c2)]
    papier(liste, v, felder, 0.012, misch(c2, '#ffffff', 0.35))


def knoten(liste, ort, r, c):
    o = Vector(ort)
    liste.append(form_huelle([o + Vector((x * r, y * r, z * r)) for x, y, z in ((-1, .6, .3), (-1, -.6, .3), (1, .6, .3), (1, -.6, .3), (0, .4, .9), (0, -.4, .9), (0, .4, -.8), (0, -.4, -.8))], c))


def ringel(liste, y, r, hoch, c, n=8, dreh=0.0):
    """Schmaler Falzring: außen Grat, oben hell, unten dunkel."""
    v, f, to = [], [], []
    for yy, rr in ((y - hoch / 2, r * 0.8), (y, r), (y + hoch / 2, r * 0.8)):
        v += [polar(rr, i / n * TAU + dreh, yy) for i in range(n)]
    for k in range(2):
        for i in range(n):
            a, b = k * n + i, k * n + (i + 1) % n
            f.append([a, a + n, b + n, b])
            to.append((0.74, 1.2)[k] * (1.05 if i % 2 else 0.95))
    f += [list(range(n)), [2 * n + i for i in reversed(range(n))]]
    to += [0.7, 1.1]
    o = Form(v, f, c, weich=1)
    o.toene = to
    liste.append(o)


def splitter(liste, a, d, lang, breit, c, dick=0.5, roll=0.0, hell=1.0, glanz=0.4, versatz=0.25):
    """Gefalteter Eissplitter: flache Raute mit versetztem Rücken, Schnittkanten fast weiß, zur Spitze heller."""
    a, d = Vector(a), Vector(d).normalized()
    q = d.cross(Vector((0, 1, 0)))
    q = q.normalized() if q.length > 0.1 else Vector((1, 0, 0))
    o = q.cross(d)
    q, o = q * math.cos(roll) + o * math.sin(roll), o * math.cos(roll) - q * math.sin(roll)
    v = []
    for t, w, vs in ((0.0, 0.42, 0.0), (0.34, 1.0, versatz), (0.68, 0.62, -versatz * 0.6)):
        b = breit * w
        m = a + d * lang * t
        e = 0.07 * b + 0.002
        v += [m + o * b * dick + q * b * vs, m + q * b + o * e, m + q * b - o * e, m - o * b * dick, m - q * b - o * e, m - q * b + o * e]
    s = len(v)
    v.append(a + d * lang)
    f, to = [[5, 4, 3, 2, 1, 0]], [0.7]
    ton = (1.24, 1.0, 0.84, 0.7, 1.0, 0.95)
    for i in range(2):
        for k in range(6):
            x, y = i * 6 + k, i * 6 + (k + 1) % 6
            f.append([x, y, y + 6, x + 6])
            to.append(ton[k] * (0.84, 1.02)[i] * hell)
    for k in range(6):
        f.append([12 + k, 12 + (k + 1) % 6, s])
        to.append(ton[k] * 1.16 * hell)
    x = [v[i] for i in f[1]]
    if (x[1] - x[0]).cross(x[2] - x[0]).dot(x[0] + x[1] - a * 2 - d * lang * 0.1) < 0:
        f = [list(reversed(z)) for z in f]
    c, tief = c if isinstance(c, tuple) else (c, misch(c, '#1a6cff', 0.5))
    paare = {}
    for i, (x, h_) in enumerate(zip(f, to)):  # Schnittkanten hell, Schattenseiten in der tieferen Farbe
        rand = i > 0 and (i - 1) % 6 in (1, 4)
        paare.setdefault('#d4f2ff' if rand else tief if h_ < 0.93 and tief != c else c, []).append((x, 1.0 if rand else h_ + 0.18 if h_ < 0.93 and tief != c else h_))
    for fa, l in paare.items():
        nutz = sorted({i for x, _ in l for i in x})
        wo = {a_: b_ for b_, a_ in enumerate(nutz)}
        z = Form([v[i] for i in nutz], [[wo[i] for i in x] for x, _ in l], fa, weich=1, glanz=glanz)
        z.toene = [h_ for _, h_ in l]
        liste.append(z)


def zapfen(liste, a, lang, r, c):
    """Hängender Eiszapfen, leicht krumm."""
    x, y, z = a
    liste.append(tonen(stab([(x, y, z), (x + r * 0.3, y - lang * 0.35, z), (x, y - lang, z)], [r, r * 0.62, 0.002], c, n=4, glanz=0.9), 0.3, 0.08))


def juwel(liste, r, h, c, ort=(0, 0, 0), n=5, kanten=None, neig=0.22, dreh=(0, 0, 0), stark=0.4, spiel=0.12, tief=None, matt=None):
    """Großer Kristall mit versetzten Gürteln und schiefer Spitze; kanten: helle Gratlinien."""
    v = [Vector((0, -h * 0.52, 0))]
    for y, rr, vs in ((-0.12, 0.88, 0.0), (0.17, 1.0, 0.5)):
        v += [Vector(polar(r * rr * (1 + 0.07 * (i % 2)), (i + vs) / n * TAU, h * (y + 0.035 * (-1) ** i))) for i in range(n)]
    v.append(Vector((r * neig, h * 0.48, r * neig * 0.4)))
    f, linien = [], []
    for i in range(n):
        j = (i + 1) % n
        a, b, e, g = 1 + i, 1 + j, 1 + n + i, 1 + n + j
        f += [[0, a, b], [a, e, b], [b, e, g], [e, 2 * n + 1, g]]
        linien += [(0, a), (a, e), (e, b), (e, 2 * n + 1), (e, g)]
    o = Form(v, f, c, weich=1, glanz=0.8).um(ort, dreh)
    tonen(o, stark, spiel, 0.26)
    for dunkel in (False, True):  # Schattenseiten in der satteren Farbe
        fl = [(x, h_) for x, h_ in zip(o.f, o.toene) if (h_ < 0.98) == dunkel]
        if fl:
            z = Form(o.v, [x for x, _ in fl], tief if dunkel and tief else c, weich=1, glanz=0.8)
            z.toene = [h_ + (0.3 if matt is not None else 0.12) if dunkel and tief else min(1.16, h_) for _, h_ in fl]
            (matt if matt is not None else liste).append(z)
    if kanten:
        for a, b in linien:
            s = stab([o.v[a], o.v[b]], [r * 0.028, r * 0.028], kanten, n=3)
            s.f = s.f[:3]  # Enden stecken im Kristall
            tonen(s, 0.05, 0.0)
            liste.append(s)
    return o


def fetzen(liste, ort, richt, lang, breit, c, c2=None):
    """Schwebender Papierfetzen: geknickter Drache."""
    o, d = Vector(ort), Vector(richt).normalized()
    q = d.cross(Vector((0.2, 1, 0.1))).normalized()
    n = d.cross(q)
    papier(liste, [o - d * lang * 0.5, o + q * breit + n * breit * 0.35 - d * lang * 0.05, o + d * lang * 0.5 + n * breit * 0.4, o - q * breit * 0.8 + n * breit * 0.3 + d * lang * 0.08, o + n * -breit * 0.15],
           [([0, 1, 4], 1.15, c, c2 or c), ([1, 2, 4], 0.92, c, c2 or c), ([2, 3, 4], 0.76, c, c2 or c), ([3, 0, 4], 1.02, c, c2 or c)], 0.014, None)


def shide(liste, ort, quer, h, b, c=CREME, c2='#e8c46a', zahl=4, vor=(0, 0, 0)):
    """Papierblitz am Seil: Zickzack aus schrägen Feldern, wie an japanischen Schreinen."""
    o, q = Vector(ort), Vector(quer).normalized()
    n = q.cross(Vector((0, 1, 0)))
    ab = len(liste)
    for i in range(zahl):
        s = (i % 2) * 2 - 1
        x = -b * 0.45 * (i % 2) + b * 0.1 * i
        y0, y1 = -h * i / zahl, -h * (i + 1.25) / zahl
        z = n * (0.022 * s) + Vector(vor) * (i / zahl)
        z1 = n * (-0.022 * s) + Vector(vor) * ((i + 1) / zahl)
        w = b * (0.8 + 0.12 * i)
        v = [o + q * (x - w / 2) + Vector((0, y0 - h * 0.05, 0)) + z, o + q * (x - w / 2) + Vector((0, y1 - h * 0.05, 0)) + z1,
             o + q * (x + w / 2) + Vector((0, y1 + h * 0.05, 0)) + z1, o + q * (x + w / 2) + Vector((0, y0 + h * 0.05, 0)) + z]
        papier(liste, v, [([0, 1, 2, 3], 1.12 if i % 2 else 0.86, c, c2)], 0.012, '#fffaf0')
    weht(liste, ab, o, 0.6)


def blitz(liste, a, b, r, c, striche=3, aus=0.08, quer=(1, 0, 0)):
    """Blitz wie im Zeichen: lange schräge Hiebe, kurze Rücksprünge, zur Spitze schmal, mit Mittelgrat."""
    a, b = Vector(a), Vector(b)
    d = b - a
    q = Vector(quer) - d * (Vector(quer).dot(d) / d.length_squared)
    q.normalize()
    n = q.cross(d).normalized()
    weg = []
    for i in range(striche):
        weg += [(i / striche, -aus), ((i + 1.12) / striche, aus)] if i < striche - 1 else [(i / striche, -aus), (1.0, aus * 0.6)]
    v, f = [], []
    for k, (t, x) in enumerate(weg):
        w = r * max(0.03, 1 - 0.85 * t) if k < len(weg) - 1 else 0.002
        x *= 1 - 0.45 * t
        p = a + d * t + q * x
        v += [p + q * w, p + n * w * 0.6, p - q * w, p - n * w * 0.6]
    for k in range(len(weg) - 1):
        for x in range(4):
            y = (x + 1) % 4
            f.append([k * 4 + x, k * 4 + y, k * 4 + 4 + y, k * 4 + 4 + x])
    f += [[3, 2, 1, 0], [len(v) - 4 + x for x in range(4)]]
    if (v[1] - v[0]).cross(v[4] - v[0]).dot(q + n) < 0:
        f = [list(reversed(x)) for x in f]
    o = Form(v, f, c, weich=1)
    o.toene = [(1.14, 0.94, 1.04, 0.88)[x] * (0.92 if k % 2 else 1.0) for k in range(len(weg) - 1) for x in range(4)] + [0.8, 1.0]
    liste.append(o)


def auf_mass(t, st):
    """Der Bau vergrößert Köpfe später; hier herausgerechnet, damit alles in echter Größe gezeichnet ist."""
    k = 1.1 if t.meta.get('laeutet') else 1.4 if st < 2 else 1.28
    for o in t.kopf + t.kopfGlut:
        o.um(s=(1 / k,) * 3)
    if not t.meta.get('laeutet'):
        t.meta['muendung'] = t.meta['kopfY'] + (t.meta['muendung'] - t.meta['kopfY']) / k


# ---------- Gestell ----------
PROFIL = [(0.0, 0.6), (0.08, 0.49), (0.2, 0.372), (0.36, 0.26), (0.52, 0.172), (0.67, 0.118), (0.8, 0.108), (0.9, 0.165), (0.985, 0.29)]
BREIT = [0.044, 0.054, 0.055, 0.05, 0.043, 0.039, 0.038, 0.04, 0.046]


def bein_r(f):
    for (a, x), (b, y) in zip(PROFIL, PROFIL[1:]):
        if f <= b:
            return x + (y - x) * (f - a) / (b - a)
    return PROFIL[-1][1]


def turmbein(h, a, f, dreh=0.0, plus=0.0):
    """Punkt auf der Mittellinie eines Beins in Höhe f (0..1)."""
    return polar(bein_r(f) + plus, a + dreh * f, f * h)


def geruest(t, h, st, c, grat, seide, seide2, dick=1.0, dreh=0.0, gold=None, teller=0.36, horn_=1.0):
    """Schlankes Falzholz-Gestell: vier Schwungbeine, Spitzbögen, Taille mit Schnürung, Sternteller mit Hörnern, Seidenband.
    horn_: Höhe der Tellerhörner, klein halten, wo der Kopf dicht darüber kreist."""
    b = t.basis
    dunkel = misch(c, '#1c0c1c', 0.35)
    hell = grat
    schmuck = gold or grat
    ecken = [i * TAU / 4 + TAU / 8 for i in range(4)]
    for a in ecken:
        balken(b, [turmbein(h, a, f, dreh) for f, _ in PROFIL], [x * dick for x in BREIT], lambda i, a=a: polar(1, a + dreh * PROFIL[i][0]), c, hell)
        # Fuß: gefalteter Schnabelschuh mit zwei hochgeschlagenen Laschen
        e, q = Vector(polar(1, a)), Vector(polar(1, a + TAU / 4))
        y = Vector((0, 1, 0))
        g = 1.0 + 0.12 * (dick - 1) * 4
        b.append(form_huelle([e * 0.92, e * 0.66 + q * 0.105 * g, e * 0.66 - q * 0.105 * g, e * 0.48 + q * 0.06, e * 0.48 - q * 0.06,
                              e * 0.68 + y * 0.115, e * 0.52 + q * 0.062 + y * 0.15, e * 0.52 - q * 0.062 + y * 0.15, e * 0.46 + y * 0.12], dunkel, 0.3))
        for s in (-1, 1):
            b.append(form_huelle([e * 0.72 + q * s * 0.09, e * 0.52 + q * s * 0.085, e * 0.56 + q * s * 0.1 + y * 0.02, e * 0.5 + q * s * 0.115 + y * 0.25, e * 0.58 + q * s * 0.06 + y * 0.09], c, 0.3))
        if st >= 2:  # Beschlag über dem Rist
            b.append(form_huelle([e * 0.8 + y * 0.05, e * 0.63 + y * 0.2, e * 0.67 + q * 0.055 + y * 0.09, e * 0.67 - q * 0.055 + y * 0.09, e * 0.72 + y * 0.125], schmuck, 0.3, glanz=0.8))
        # Spitzbogen zum Nachbarbein
        a2 = a + TAU / 4
        am = a + TAU / 8
        lo, hi = Vector(turmbein(h, a, 0.17, dreh)), Vector(turmbein(h, a2, 0.17, dreh))
        sp = Vector(polar(bein_r(0.4) * 0.735, am + dreh * 0.4, h * 0.415))
        vor = polar(1, am + dreh * 0.3)
        for x in (lo, hi):
            m = x.lerp(sp, 0.55) + Vector((0, h * 0.035, 0))
            balken(b, [x, m, sp], [0.034 * dick, 0.036 * dick, 0.028 * dick], vor, c, hell)
        v = Vector(vor)
        qq = v.cross(y)
        b.append(form_huelle([sp + y * 0.12, sp - y * 0.075, sp + qq * 0.05, sp - qq * 0.05, sp + v * 0.055 + y * 0.01, sp - v * 0.02], schmuck, 0.3, glanz=0.7))
    # Taille: Schnürung zwischen zwei Falzringen
    ringel(b, h * 0.655, 0.185 * dick ** 0.5, 0.07, c)
    for k in range(3):
        ringel(b, h * 0.7 + k * 0.03, 0.158 * dick ** 0.5, 0.032, seide2 if k == 1 else '#c8a070', dreh=0.2 * k)
    ringel(b, h * 0.835, 0.2 * dick ** 0.5, 0.055, c, dreh=TAU / 16)
    # Sternteller: Ecken über den Beinen, dazwischen eingezogen
    w0 = dreh
    pl = teller

    def stern_ring(y, r, ein):
        return [Vector(polar(r if i % 2 == 0 else r * ein, w0 + TAU / 8 + i * TAU / 8, y)) for i in range(8)]
    v = stern_ring(h * 0.9, 0.1, 1.0) + stern_ring(h - 0.015, pl, 0.7) + stern_ring(h + 0.035, pl * 1.06, 0.7) + stern_ring(h + 0.05, pl * 0.8, 0.8)
    f, to = [], []
    for k in range(3):
        for i in range(8):
            x, z = k * 8 + i, k * 8 + (i + 1) % 8
            f.append([x, x + 8, z + 8, z])
            to.append((0.72, 1.3, 1.12)[k] * (1.08 if i % 2 else 0.9))
    f.append([24 + i for i in reversed(range(8))])
    to.append(1.0)
    o = Form(v, f, c, weich=1)
    o.toene = to
    b.append(o)
    ringel(b, h + 0.05, pl * 0.56, 0.05, schmuck, dreh=TAU / 16)
    for a in ecken:  # Hörner an den Tellerecken
        a += w0
        g = (1.0 + st * 0.13) * horn_
        balken(b, [polar(pl * 0.86, a, h + 0.0), polar(pl * 1.2, a, h + 0.05 * g), polar(pl * 1.28, a, h + 0.26 * g)], [0.045, 0.05, 0.002], lambda i, a=a: Vector(polar(1, a)) - Vector((0, 0.6, 0)), c, hell)
        if st >= 1:
            balken(b, [polar(bein_r(0.52), a - w0 * 0.48, h * 0.5), polar(0.26, a - w0 * 0.48, h * 0.545), polar(0.31, a - w0 * 0.48, h * 0.63)], [0.034, 0.03, 0.002],
                   lambda i, a=a: Vector(polar(1, a - w0 * 0.48)) - Vector((0, 0.6, 0)), c, hell)
    # Seidenband: vom Knoten an der Taille nach links hinten verweht
    y0 = h * 0.72
    kn = Vector((-0.15, y0, 0.0))
    knoten(b, kn, 0.05, schmuck)
    g = 0.92 + st * 0.07
    ab = len(b)
    seidenband(b, kn, g, [(0, 0, -0.02), (-0.14, -0.05, -0.1), (-0.27, -0.17, -0.12), (-0.42, -0.24, -0.2), (-0.56, -0.38, -0.19), (-0.78, -0.45, -0.28)], [0.035, 0.085, 0.12, 0.14, 0.15, 0.12], (0.62, -0.5, -0.5), seide, seide2)
    seidenband(b, kn, g, [(0.01, 0, -0.03), (-0.07, -0.12, -0.12), (-0.12, -0.28, -0.15), (-0.24, -0.42, -0.24), (-0.28, -0.58, -0.24)], [0.03, 0.065, 0.085, 0.09, 0.075], (0.85, -0.2, -0.3), misch(seide, '#200818', 0.3), seide2)
    weht(b, ab, kn, 0.95)


def seidenband(liste, kn, g, weg, breit, quer, c, c2):
    """Schwalbenschwanz-Band, dieselbe Faltung wie an Bogen- und Feuerturm."""
    from meister.tuerme_a import band as falzband
    liste += falzband([kn + Vector(x) * g for x in weg], breit, quer, c, c2, schwanz=0.15)


def geweih(liste, a, y, r, hoch, c, grat, dick=1.0, sporn=1, ein=0.5):
    """Geweihklaue: schwingt weit aus, scharfer Ellbogen, Spitze wieder nach innen."""
    e = Vector(polar(1, a))
    o = e - Vector((0, 0.55, 0))
    P = lambda x, z: tuple(e * x + Vector((0, y + z, 0)))
    balken(liste, [P(0.1, 0.0), P(r * 0.55, hoch * 0.09), P(r * 0.93, hoch * 0.3), P(r * 1.06, hoch * 0.5), P(r * 0.93, hoch * 0.76), P(r * ein, hoch)],
           [0.055 * dick, 0.06 * dick, 0.074 * dick, 0.066 * dick, 0.042 * dick, 0.002], o, c, grat)
    if sporn:
        balken(liste, [P(r * 0.9, hoch * 0.3), P(r * 1.22, hoch * 0.42), P(r * 1.34, hoch * 0.66)], [0.05 * dick, 0.042 * dick, 0.002], o, c, grat)
    if sporn > 1:
        balken(liste, [P(r * 0.5, hoch * 0.07), P(r * 0.82, hoch * 0.05), P(r * 1.0, hoch * 0.16)], [0.045 * dick, 0.034 * dick, 0.002], o, c, grat)


def zeichen(liste, h, dreh, c, muster, f=0.3, g=0.05):
    """Eingeprägte, leuchtende Rune auf jedem Bein. muster: Linienzug in (quer, hoch)."""
    for i in range(4):
        a = i * TAU / 4 + TAU / 8
        m = Vector(turmbein(h, a, f, dreh, 0.056))
        auf = (Vector(turmbein(h, a, f + 0.08, dreh, 0.056)) - m).normalized()
        q = Vector(polar(1, a + dreh * f + TAU / 4))
        liste.append(tonen(stab([m + q * x * g + auf * y * g for x, y in muster], [0.004] + [0.013] * (len(muster) - 2) + [0.004], c, n=4), 0.1, 0.0))


# ---------- Frost ----------
F_HOLZ, F_GRAT = '#6a4550', '#c99a80'
EISB = ['#4a98f8', '#66acfc', '#3a80f0', '#7cbcff']
EISG = [('#74b6ff', '#4694fc'), ('#88c4ff', '#509cfc'), ('#64aaff', '#3a88f8')]


def eisbuendel(k, glut, g, zahl, breit=1.0):
    """Eisbündel vom Turmblatt: alles strebt nach rechts oben, kleine Gegenspitzen links."""
    alle = [((1, 0.74, 0.1), 1.16, 0.19), ((0.5, 1, -0.12), 0.84, 0.15), ((1, 0.2, 0.42), 0.86, 0.15), ((-0.1, 1, 0.16), 0.62, 0.12),
            ((0.42, 0.62, 0.9), 0.62, 0.13), ((0.4, 0.5, -0.95), 0.62, 0.13), ((-0.85, 0.42, 0.2), 0.5, 0.09), ((0.95, 0.12, -0.55), 0.7, 0.12),
            ((-0.5, 0.5, -0.7), 0.46, 0.09), ((-0.35, 0.35, 0.85), 0.44, 0.09),
            ((0.86, 1.0, 0.36), 0.8, 0.12), ((0.12, 1.0, -0.42), 0.74, 0.12), ((1, 0.5, -0.42), 0.92, 0.13), ((-0.5, 1.0, 0.0), 0.56, 0.1),
            ((0.9, 0.42, 0.7), 0.82, 0.12), ((-0.95, 0.08, -0.25), 0.48, 0.08)]
    for i, (d, l, w) in enumerate(alle[:zahl]):
        splitter(k, (0, 0.08, 0), d, l * g, w * g * breit * 1.3, EISG[i % 3] if i in (0, 2, 4) else EISB[i % 4], roll=(-0.6, -0.4, -0.5, 0.2, -0.3)[i % 5], hell=1.05)
    # Zapfen hängen unter den großen Splittern
    for i, (d, t, l) in enumerate([((1, 0.74, 0.1), 0.62, 0.42), ((1, 0.2, 0.42), 0.6, 0.34), ((1, 0.74, 0.1), 0.42, 0.24), ((1, 0.2, 0.42), 0.8, 0.2), ((0.95, 0.12, -0.55), 0.7, 0.3), ((0.95, 0.12, -0.55), 0.5, 0.2)][:2 + zahl // 4]):
        ll = {0.74: 1.16, 0.2: 0.86, 0.12: 0.7}[d[1]]
        p = Vector((0, 0.06, 0)) + Vector(d).normalized() * ll * g * t
        zapfen(k, (p.x, p.y - 0.02 * g, p.z), l * g, 0.045 * g, EISB[(i + 1) % 4])
    juwel(glut, 0.085 * g, 0.32 * g, '#6fd8ff', (0.12 * g, 0.2 * g, 0.16 * g), dreh=(0.5, 0, -0.6), n=5)


def eis_am_fuss(t, h, st):
    """Frost kriecht an den Beinen hoch und tropft vom Teller."""
    for i in range(4):
        a = i * TAU / 4 + TAU / 8
        e, q = Vector(polar(1, a)), Vector(polar(1, a + TAU / 4))
        for j, (x, s, l) in enumerate([(0.66, 0.1, 0.34), (0.56, -0.1, 0.26), (0.76, -0.06, 0.2), (0.5, 0.13, 0.2)][:st + 1]):
            splitter(t.basis, e * x + q * s, e * 0.35 + q * s * 3 + Vector((0, 1, 0)), l * (1 + 0.15 * (i % 2)) * (1.25 if st > 2 else 1), 0.06 + 0.012 * st, EISB[(i + j) % 4], roll=j)
    for i in range(8 if st > 1 else 4):
        a = i * TAU / (8 if st > 1 else 4)
        r = 0.27 if i % 2 == 0 or st < 2 else 0.35
        zapfen(t.basis, polar(r, a, h - 0.0), 0.16 + 0.1 * ((i * 3) % 4) / 3 + 0.05 * st, 0.03, EISB[i % 4])


def eisberg(k, ort, r, hoch, neig=(0, 0), n=7, schnee=0.52, dreh=0.0):
    """Gefalteter Gipfel: breite Eisflanken, darüber die Schneehaube mit gezacktem Rand."""
    o, q = Vector(ort), Vector((neig[0], 0, neig[1]))

    def rund(f, rr, versatz, zack=0.0):
        return [o + q * f ** 1.3 + Vector(polar(r * rr * (1 + 0.09 * math.sin(i * 2.4 + dreh * 3)), (i + versatz) / n * TAU + dreh, hoch * (f + (zack if i % 2 else -zack)))) for i in range(n)]
    fuss, mitte, rand, hals = rund(0, 1.0, 0), rund(0.26, 0.74, 0.5), rund(schnee, 0.43, 0, 0.1), rund(schnee + 0.24, 0.2, 0.5, 0.02)
    spitze = o + q + Vector((0, hoch, 0))
    v = fuss + mitte + rand + hals + [spitze]
    eis, tief, weiss = [], [], []
    for i in range(n):
        j = (i + 1) % n
        eis += [[i, n + i, j], [n + i, 2 * n + j, n + j]]
        tief += [[j, n + i, n + j], [n + i, 2 * n + i, 2 * n + j]]
        weiss += [[2 * n + i, 3 * n + i, 2 * n + j], [2 * n + j, 3 * n + i, 3 * n + j], [3 * n + i, 4 * n, 3 * n + j]]
    tief.append(list(range(n)))
    for fl, c, s_ in ((eis, '#58a4fa', 0.34), (tief, '#3f86ee', 0.34), (weiss, '#dcefff', 0.2)):
        nutz = sorted({i for x in fl for i in x})
        wo = {a: b for b, a in enumerate(nutz)}
        k.append(tonen(Form([v[i] for i in nutz], [[wo[i] for i in x] for x in fl], c, glanz=0.5), s_, 0.05))


def gletscher(t, h, st):
    """Der Turm trägt einen ganzen Berg; über die Kante gefriert ein Wasserfall."""
    k = t.kopf
    schale(k, [(0.1, -0.1), (0.3, -0.03), (0.66, 0.03), (0.72, 0.1), (0.6, 0.16)], 14, [F_HOLZ, '#3a78e0', '#a8d8ff', '#e6f5ff'], stark=0.3)
    eisberg(k, (-0.04, 0.12, 0), 0.5, 1.28, (0.12, 0.02), 8, 0.5)
    for a, x, r_, hh in ((0.35, 0.4, 0.3, 0.74), (2.3, 0.38, 0.3, 0.6), (3.7, 0.4, 0.27, 0.68), (5.1, 0.38, 0.29, 0.5)):
        p = polar(x, a, 0.1)
        eisberg(k, p, r_, hh, (math.cos(a) * 0.1, math.sin(a) * 0.1), 5, 0.6, a)
    for i in range(14):  # gefrorener Fall, in Schüben lang und kurz
        a = i / 14 * TAU
        zapfen(k, polar(0.68, a, 0.07), (0.5, 0.2, 0.34, 0.14, 0.28)[i % 5], 0.055 if i % 5 in (0, 2) else 0.04, EISB[i % 4])
    for i, a in enumerate((0.35 + TAU / 8, 3.0, 4.4)):  # Kern glimmt in den Schluchten
        juwel(t.kopfGlut, 0.09, 0.4, '#5cd0ff', polar(0.46, a, 0.26), n=5)
    eis_am_fuss(t, h, 1)


def kryodom(t, h, st):
    """Kuppel aus Dreiecksfenstern mitten auf einem sechsarmigen Schneestern: von oben das Zeichen, von der Seite die Haube."""
    k, gl = t.kopf, t.kopfGlut
    schale(k, [(0.1, -0.1), (0.3, -0.05), (0.62, 0.0), (0.68, 0.07), (0.6, 0.13)], 12, [F_HOLZ, '#3a66c8', '#b9c4e8', '#e6f5ff'], stark=0.3, dreh=TAU / 24)
    n, R = 12, 0.6
    ringe = [(0.0, 1.0, 0.0), (0.44, 0.93, 0.5), (0.86, 0.68, 0.0), (1.22, 0.36, 0.5)]
    v = [Vector(polar(R * c_, (i + vs) / n * TAU, 0.12 + R * 1.06 * math.sin(w))) for w, c_, vs in ringe for i in range(n)] + [Vector((0, 0.12 + R * 1.12, 0))]
    platte, fenster, kanten = [], [], set()
    for z in range(3):
        for i in range(n):
            j, a, b = (i + 1) % n, z * n, z * n + n
            f1, f2 = ([a + i, b + i, a + j], [b + i, b + j, a + j]) if z % 2 == 0 else ([a + i, b + i, b + j], [a + i, b + j, a + j])
            auf, ab = (f1, f2) if z % 2 == 0 else (f2, f1)
            platte.append(auf)
            fenster.append(ab)
            for x in (f1, f2):
                kanten |= {tuple(sorted((x[q], x[(q + 1) % 3]))) for q in range(3)}
    for i in range(n):
        platte.append([3 * n + i, 4 * n, 3 * n + (i + 1) % n])
    for fl, c, wo_ in ((platte, '#4d98f6', k), (fenster, '#7fe2ff', gl)):
        wo_.append(tonen(Form(v, fl, c, glanz=0.7), 0.3 if wo_ is k else 0.22, 0.08))
    m = Vector((0, 0.12, 0))
    for a, b in sorted(kanten):  # weiße Falzgrate
        if a < n and b < n:
            continue
        p, q = m + (v[a] - m) * 1.006, m + (v[b] - m) * 1.006
        s = stab([p, q], 0.014, '#eef9ff', n=3)
        s.f = s.f[:3]
        k.append(tonen(s, 0.12, 0.0))
    for i in range(6):  # Schneestern: Arme mit Fiederung, dazwischen kurze Spitzen
        a = i * TAU / 6
        e, q = Vector(polar(1, a)), Vector(polar(1, a + TAU / 4))
        splitter(k, e * 0.56 + Vector((0, 0.06, 0)), e + Vector((0, 0.16, 0)), 0.66, 0.11, EISG[i % 3], dick=0.5, roll=0.0, hell=1.05, versatz=0.0)
        for s in (-1, 1):
            splitter(k, e * 0.82 + Vector((0, 0.1, 0)), e * 0.6 + q * s * 0.8 + Vector((0, 0.12, 0)), 0.29, 0.055, EISB[1], dick=0.5, versatz=0.0)
        a += TAU / 12
        splitter(k, polar(0.56, a, 0.05), Vector(polar(1, a)) + Vector((0, 0.1, 0)), 0.26, 0.09, EISB[2], dick=0.5, versatz=0.0)
        zapfen(k, polar(0.6, a, 0.03), 0.2 + 0.1 * (i % 2), 0.04, EISB[i % 4])
    for i in range(5):  # Krone
        a = i / 5 * TAU
        splitter(k, Vector((0, 0.68, 0)) + Vector(polar(0.06, a)), Vector(polar(0.55, a)) + Vector((0, 1, 0)), 0.3, 0.06, EISB[1])
    splitter(k, (0, 0.7, 0), (0, 1, 0), 0.62, 0.1, EISG[0], versatz=0.1)
    eis_am_fuss(t, h, 2)


def kryokanone(t, h):
    """Sechskantrohr aus Eis: weit offener Trichter, darin steckt glühend die nächste Lanze."""
    k, gl = t.kopf, t.kopfGlut
    mitte = Vector((0, 0.56, -0.02))
    r_ = Vector((0, 0.24, 1)).normalized()
    m = achse(mitte, r_)
    silber, dunkel = '#c4d2f4', '#3c4c8e'
    schale(k, [(0.1, -0.68), (0.27, -0.58), (0.31, -0.42), (0.26, -0.38), (0.24, 0.12), (0.28, 0.15), (0.29, 0.25), (0.25, 0.28), (0.3, 0.52), (0.45, 0.86), (0.5, 0.92), (0.47, 1.0), (0.38, 0.95), (0.23, 0.62)], 8,
           [dunkel, '#5a9cf4', silber, '#4488ee', silber, '#e8f2ff', silber, '#5fa8fa', '#7cbcff', silber, '#f2faff', '#a8dcff', '#2c62cc'], m, dreh=TAU / 16, stark=0.34, glanz=0.6)
    faecher(gl, m @ Vector((0, 0.7, 0)), m.to_3x3() @ Vector((1, 0, 0)), m.to_3x3() @ Vector((0, 0, -1)), 0, TAU, 0.04, 0.35, 16, 0.02, '#38b4ff', '#38b4ff', '#1f7cf0', saumbreit=0.3, nach=0.05, kante=None)
    A = lambda x, y, z: m @ Vector((x, z, y))
    gl.append(spitz(A(0, 0, 0.7), A(0, 0, 1.42), 0.15, '#8ae6ff', n=4, stark=0.5))
    for i in range(8):  # Rohr: helle Grate, auf dem Trichter aufgelegte Falzpfeile
        w = (i + 0.5) / 8 * TAU
        for (r0, z0), (r1, z1) in (((0.262, -0.37), (0.242, 0.11)), ((0.302, 0.53), (0.452, 0.85))):
            k.append(tonen(stab([m @ Vector(polar(r0, w, z0)), m @ Vector(polar(r1, w, z1))], 0.014, '#d8efff', n=3), 0.15, 0))
        w = i / 8 * TAU
        c = math.cos(TAU / 16)
        for z0, z1, r0, r1, br in ((0.57, 0.8, 0.322 * c, 0.42 * c, 0.09), (-0.3, 0.04, 0.257 * c, 0.243 * c, 0.055)):
            q = Vector(polar(1, w + TAU / 4))
            o0, o1 = Vector(polar(r0 + 0.004, w, z0)), Vector(polar(r1 + 0.004, w, z1))
            mi = o0.lerp(o1, 0.45)
            k.append(form_huelle([m @ x for x in (o0, o1, mi + q * br, mi - q * br, mi + Vector(polar(0.022, w)))], '#a4d6ff', 0.3, glanz=0.5))
    for i in range(8):  # Kranz aus Eiszähnen um die Mündung
        w = (i + 0.5) / 8 * TAU
        a = m @ Vector(polar(0.45, w, 0.88))
        d = (m @ Vector(polar(0.8, w, 1.0)) - m @ Vector(polar(0.45, w, 0.42))).normalized()
        splitter(k, a, d, 0.68 if i % 2 else 0.4, 0.105, EISG[i % 3], dick=0.6, roll=w)
    for i in range(5):  # Kühlrippen im Nacken
        w = math.pi * (0.1 + 0.2 * i)
        q = Vector((math.cos(w), math.sin(w), -0.9))
        splitter(k, mitte - r_ * 0.44 + Vector((math.cos(w), math.sin(w), 0)) * 0.2, q, 0.44 if i % 2 == 0 else 0.34, 0.085, EISB[i % 4], roll=0.3, dick=0.4)
    # Lafette: Drehkranz und zwei Wangen
    schale(k, [(0.2, -0.03), (0.33, 0.02), (0.3, 0.1), (0.16, 0.13)], 8, [F_HOLZ, F_GRAT, F_HOLZ], dreh=TAU / 16)
    for s in (-1, 1):
        balken(k, [(s * 0.12, 0.06, -0.02), (s * 0.31, 0.16, -0.02), (s * 0.35, 0.4, 0.0), (s * 0.34, 0.66, 0.06)], [0.07, 0.085, 0.08, 0.05], (s, -0.3, 0), F_HOLZ, F_GRAT)
        schale(k, [(0.11, 0.0), (0.12, 0.05), (0.06, 0.1)], 6, [silber, '#e8f2ff'], achse((s * 0.32, 0.54, -0.0), (s, 0, 0)), glanz=0.7)
    for z, l in ((0.86, 0.34), (0.5, 0.2), (0.2, 0.26)):
        rr = 0.44 if z > 0.8 else 0.26
        for x in (-0.12, 0.1):
            p = A(x, 0, z) - Vector((0, rr * 0.94, 0))
            zapfen(k, tuple(p), l * (1 if x < 0 else 0.6), 0.045, EISB[1])
    eis_am_fuss(t, h, 2)


def frost_turm(t, st, zw):
    k = t.kopf
    seide, seide2 = '#4a4796', '#9cc4f0'
    if st > 1 and zw == 'gletscher':
        h = 1.44
        geruest(t, h, st, F_HOLZ, F_GRAT, seide, seide2, dick=1.16, gold='#b9c4e8', horn_=0.3)
        (gletscher if st == 2 else kryodom)(t, h, st)
        t.meta = dict(kopfY=h + 0.2, muendung=h + (0.95, 0.75)[st - 2], kreist=0.35, schwebt=0.02)
        return auf_mass(t, st)
    if st == 3:
        h = 1.46
        geruest(t, h, st, F_HOLZ, F_GRAT, seide, seide2, dick=1.2, gold='#b9c4e8', horn_=0.35)
        kryokanone(t, h)
        t.meta = dict(kopfY=h + 0.08, muendung=h + 0.72, dreht=True)
        return auf_mass(t, st)
    if st < 2:
        h = (1.2, 1.42)[st]
        geruest(t, h, st, F_HOLZ, F_GRAT, seide, seide2, dick=(0.9, 1.0)[st], horn_=0.62)
        g = (0.84, 1.1)[st]
        eisbuendel(k, t.kopfGlut, g, (4, 13)[st], (1.15, 1.0)[st])
        # Halterung dreht mit: Nabe und Hornklaue im Rücken
        k.append(form_huelle([Vector(polar(r, i * TAU / 6, y)) for y, r in ((-0.09, 0.1), (0.0, 0.17), (0.07, 0.1)) for i in range(6)], F_HOLZ))
        for a, s in ((TAU / 2, 1.0), (TAU / 2 + 0.95, 0.7)):
            geweih(k, a, 0.0, 0.26 * s * (0.8 + g * 0.3), 0.52 * s * (0.7 + g * 0.4), F_HOLZ, F_GRAT, 0.95, sporn=0, ein=0.75)
        # Plisseekragen aus Reifpapier
        n = (12, 18)[st]
        R = 0.34 * g + 0.08
        faecher(k, (0, 0.02, 0), (1, 0, 0), (0, 0, -1), 0, TAU, 0.1, R, n, 0.028 * g, '#bfe2ff', '#5f8fdc', '#4a7ee0', nach=0.12 * g)
        if st:
            eis_am_fuss(t, h, st)
        t.meta = dict(kopfY=h + 0.17, muendung=h + (0.6, 0.75)[st], kreist=0.5, schwebt=0.03)
        return auf_mass(t, st)
    # Lanze: riesiger Speer mit Trichterkragen und Pfauenrad aus Eis im Rücken
    h = (0, 0, 1.46, 1.54)[st]
    geruest(t, h, st, F_HOLZ, F_GRAT, seide, seide2, dick=1.1, gold='#b9c4e8', horn_=0.7)
    eis_am_fuss(t, h, st - 1)
    zeichen(t.glut, h, 0, '#8fe4ff', [(0, 1.8), (0.7, 0.4), (-0.7, -0.4), (0, -1.8)])
    g = 1.0 if st == 2 else 1.22
    y = 0.44 * g
    neig = Vector((0, 0.24, 1)).normalized()
    A = lambda z: Vector((0, y, 0)) + neig * z
    k.append(form_huelle([Vector(polar(r, i * TAU / 6, yy)) for yy, r in ((-0.04, 0.16), (0.04, 0.2), (0.12, 0.1)) for i in range(6)], F_HOLZ))
    for s in (-1, 1):  # Gabel, in der der Speer liegt
        balken(k, [(s * 0.06, 0.05, 0), (s * 0.22, 0.12, 0.02), (s * 0.27 * g, y - 0.06, 0.02), (s * 0.18 * g, y + 0.2 * g, 0.1)], [0.05, 0.062, 0.06, 0.002], (s, -0.5, 0), F_HOLZ, F_GRAT)
        balken(k, [(s * 0.24 * g, y - 0.12, 0.02), (s * 0.4 * g, y - 0.04, -0.06), (s * 0.48 * g, y + 0.14, -0.12)], [0.045, 0.036, 0.002], (s, -0.5, 0), F_HOLZ, F_GRAT)
    lang = 1.95 * g
    splitter(k, A(-0.42 * g), neig, lang, 0.25 * g, EISG[0], dick=0.85, roll=0.5, hell=1.08, versatz=0.1)
    for i in range(3 if st == 2 else 5):  # Nebenklingen eng am Schaft
        w = i / (3 if st == 2 else 5) * TAU + 0.5
        q = Vector((math.cos(w), math.sin(w), 0))
        splitter(k, A(-0.1 * g) + q * 0.07 * g, neig + q * 0.2, (0.72 + 0.12 * (i % 2)) * g, 0.085 * g, EISB[i % 4], roll=w)
    for j, (z, r, na) in enumerate([(-0.04, 0.38, -0.2), (0.3, 0.27, -0.16), (0.56, 0.2, -0.12)][:st]):
        faecher(k, A(z * g), (1, 0, 0), (0, 1, 0), 0, TAU, 0.07 * g, r * g, 14 - j * 2, 0.02 * g, ('#78b8f8', '#5aa4f4', '#8cc8ff')[j], '#4468c4', '#bfe4ff', nach=na * g)
    n = 9 if st == 2 else 13  # Pfauenrad
    for i in range(n):
        w = TAU * (0.5 - 0.09 + (i / (n - 1)) * (-0.32))
        mitte = 1 - abs(i / (n - 1) - 0.5) * 2
        q = Vector((math.cos(w) * 1.05, math.sin(w), -0.75))
        splitter(k, A(-0.3 * g), q, (0.5 + 0.36 * mitte + (0.1 if i % 2 else 0)) * g, 0.095 * g, EISB[i % 4], roll=0.3, dick=0.35)
    faecher(k, A(-0.26 * g), (1, 0, 0.0), (0, 1, -0.5), -0.25, math.pi + 0.25, 0.06, 0.42 * g, 14, 0.022, '#6f9cec', '#4a62b8', '#e6f6ff', nach=-0.05)
    juwel(t.kopfGlut, 0.1 * g, 0.3 * g, '#8fe8ff', A(-0.12 * g) + Vector((0, 0.22 * g, 0)), n=5)
    t.kopfGlut.append(spitz(A(lang - 0.42 * g - 0.4 * g), A(lang - 0.42 * g + 0.05), 0.075 * g, '#b8f4ff'))
    zapfen(k, tuple(A(0.35 * g) - Vector((0.03, 0.09 * g, 0))), 0.2 * g, 0.05, EISB[0])
    zapfen(k, tuple(A(0.62 * g) - Vector((-0.03, 0.07 * g, 0))), 0.24 * g, 0.04, EISB[1])
    t.meta = dict(kopfY=h + 0.06, muendung=h + 0.56 * g, dreht=True)
    auf_mass(t, st)


# ---------- Blitz ----------
B_HOLZ, B_GRAT = '#74402c', '#e0a050'
GELB, GELBH = '#ffae1c', '#ffe27a'


def schreinseil(t, h, st, r=0.44):
    """Strohseil in Bögen um den Teller, daran die Papierblitze."""
    for i in range(4):
        a, b = i * TAU / 4 + TAU / 8, (i + 1) * TAU / 4 + TAU / 8
        p = [Vector(polar(r, a, h + 0.05)).lerp(Vector(polar(r, b, h + 0.05)), x) + Vector((0, -0.12 * math.sin(x * math.pi), 0)) + Vector(polar(0.05 * math.sin(x * math.pi), (a + b) / 2)) for x in (0, 0.25, 0.5, 0.75, 1)]
        s = tonen(stab(p, [0.022, 0.03, 0.036, 0.03, 0.022], '#d8b070', n=5), 0.24, 0.16)
        t.basis.append(s)
        q = Vector(polar(1, (a + b) / 2 - TAU / 4))
        shide(t.basis, p[2] - Vector((0, 0.02, 0)) + Vector(polar(0.03, (a + b) / 2)), q, 0.26 + 0.04 * st, 0.1 + 0.01 * st, vor=polar(0.06, (a + b) / 2))
        if st >= 2:
            for j in (1, 3):
                shide(t.basis, p[j] + Vector(polar(0.02, (a + b) / 2)), q, 0.17, 0.07, zahl=3, vor=polar(0.04, (a + b) / 2))


KUPFER, KUPFERH = '#b8602c', '#f0a050'


def tesla_spule(t, h):
    """Hohe Kupferwicklung, darauf der große Goldring; aus ihm fahren vier Blitze nach außen."""
    b, k, gl = t.basis, t.kopf, t.kopfGlut
    profil, farben = [(0.3, h + 0.02), (0.34, h + 0.09)], ['#5a3430', '#5a3430']
    for i in range(6):
        y, r_ = h + 0.13 + i * 0.105, 0.27 - i * 0.022
        profil += [(r_, y), (r_ + 0.055, y + 0.04), (r_, y + 0.08)]
        farben += [KUPFER, KUPFERH, '#5a2a24']
    schale(b, profil, 10, farben[:len(profil) - 1], stark=0.3, glanz=0.6)
    for i in range(4):  # Streben halten die Wicklung
        a = i * TAU / 4
        balken(b, [polar(0.33, a, h + 0.05), polar(0.38, a, h + 0.36), polar(0.2, a, h + 0.76)], [0.045, 0.04, 0.03], polar(1, a), B_HOLZ, GOLD)
    m, w = [], 12  # Goldring: vier Bänder um den Kristall
    schale(k, [(0.3, -0.1), (0.46, -0.13), (0.62, 0.0), (0.5, 0.13), (0.32, 0.1), (0.3, -0.1)], w, ['#8a4a1c', '#c87c24', '#ffd45a', GOLD, '#a05a20'], zu=(False, False), glanz=0.8, stark=0.24)
    for i in range(4):  # Speichen zum Kern
        a = i * TAU / 4 + TAU / 8
        k.append(tonen(stab([polar(0.08, a, -0.12), polar(0.36, a, -0.04)], [0.05, 0.04], KUPFER), 0.24, 0))
    schale(k, [(0.13, -0.24), (0.2, -0.16), (0.14, -0.06)], 8, [KUPFER, KUPFERH], stark=0.3)
    juwel(gl, 0.27, 0.8, '#ffc81e', (0, 0.26, 0), n=5, kanten=GELBH, tief='#ff9c2c', matt=k)
    for i in range(4):
        a = i * TAU / 4
        e = Vector(polar(1, a))
        blitz(k, e * 0.52 + Vector((0, 0.04, 0)), e * 1.12 + Vector((0, 0.42 if i % 2 else 0.2, 0)), 0.085, '#ffe04a', 3, 0.075, quer=(-e.x * 0.4, 1, -e.z * 0.4))
    schreinseil(t, h, 0)


def tesla_koloss(t, h):
    """Riese in Samurairüstung stemmt den Sturmkristall; die Helmzier sind zwei Blitze."""
    k, gl = t.kopf, t.kopfGlut
    lack, lackd, eisen = '#a8322a', '#6e2028', '#4a2a34'
    # Rumpf: Schurz, geschnürter Bauch, Brust
    schale(k, [(0.2, -0.02), (0.44, 0.1), (0.4, 0.2), (0.24, 0.3)], 8, [eisen, GOLD, lack], dreh=TAU / 16, stark=0.3)
    for i in range(3):
        schale(k, [(0.24 + i * 0.03, 0.26 + i * 0.1), (0.29 + i * 0.035, 0.3 + i * 0.1), (0.25 + i * 0.03, 0.37 + i * 0.1)], 8, [lackd, eisen], dreh=TAU / 16, stark=0.3)
    k.append(form_huelle([(x * s, y, z) for s in (-1, 1) for x, y, z in ((0.27, 0.54, 0.18), (0.27, 0.54, -0.18), (0.42, 0.78, 0.2), (0.42, 0.8, -0.2), (0.24, 0.96, 0.14), (0.24, 0.96, -0.2), (0.1, 0.8, 0.34), (0.08, 0.58, 0.28))], lack, 0.3))
    for s in (-1, 1):
        k.append(form_huelle([(s * 0.04, 0.88, 0.31), (s * 0.4, 0.86, 0.2), (s * 0.38, 0.79, 0.225), (s * 0.05, 0.78, 0.355), (s * 0.2, 0.84, 0.33)], GOLD, 0.3, glanz=0.8))
    juwel(gl, 0.12, 0.3, '#ffd83a', (0, 0.72, 0.32), n=5)
    for s in (-1, 1):
        # Schulterschild: drei Lagen, jede mit Goldsaum
        for j in range(3):
            o = Vector((s * (0.44 + j * 0.12), 1.02 - j * 0.15, 0))
            q = Vector((s * 0.5, -0.86, 0)).normalized()
            z = Vector((0, 0, 1))
            tt = 0.24 + 0.04 * j
            for l0, l1, c, d in ((0.0, 0.2, lack if j % 2 == 0 else lackd, 0.035), (0.18, 0.225, GOLD, 0.05)):
                n = Vector((s * 0.86, 0.5, 0)).normalized()
                k.append(form_huelle([o + q * l + z * zz * tt + n * (d + (0.05 if not zz else 0)) for l in (l0, l1) for zz in (-1, 0, 1)] + [o + q * l + z * zz * tt - n * 0.02 for l in (l0, l1) for zz in (-1, 1)], c, 0.3))
        # Arm: hinauf zum Kristall, der Handschuh maßlos
        P = [Vector((s * 0.4, 0.86, 0)), Vector((s * 0.86, 1.1, 0.0)), Vector((s * 0.78, 1.42, 0.0)), Vector((s * 0.54, 1.76, 0.0))]
        balken(k, P[:2], [0.1, 0.1], (0, 0, 1), eisen, B_GRAT)
        balken(k, [P[1] - Vector((s * 0.03, 0.06, 0)), P[2], P[3]], [0.12, 0.19, 0.12], (s, 0.2, 0.6), lack, GOLD)
        k.append(form_huelle([P[1] + Vector((s * x, y, z)) for x, y, z in ((0.2, 0.0, 0), (0, 0.1, 0.12), (0, 0.1, -0.12), (0, -0.12, 0.1), (0, -0.12, -0.1), (0.05, -0.16, 0))], GOLD, 0.3, glanz=0.8))
        hand = P[3] + Vector((-s * 0.02, 0.09, 0))
        k.append(form_huelle([hand + Vector((s * x, y, z)) for x, y, z in ((0.13, -0.08, 0.12), (0.13, -0.08, -0.12), (0.12, 0.1, 0.12), (0.12, 0.1, -0.12), (-0.08, 0.13, 0.1), (-0.08, 0.13, -0.1), (-0.09, -0.08, 0.1), (-0.09, -0.08, -0.1), (0.17, 0.02, 0))], eisen, 0.3))
        for z in (-0.09, 0.0, 0.09):  # Finger
            k.append(tonen(stab([hand + Vector((s * 0.08, 0.1, z)), hand + Vector((-s * 0.05, 0.17, z)), hand + Vector((-s * 0.15, 0.1, z))], [0.045, 0.045, 0.02], B_GRAT), 0.26, 0))
    # Kopf: Maske mit Glutaugen, Helm mit Nackenschirm
    y, ab_k, ab_g = 1.06, len(k), len(gl)
    k.append(form_huelle([(0, y - 0.17, 0.24), (-0.12, y - 0.1, 0.15), (0.12, y - 0.1, 0.15), (-0.16, y + 0.08, 0.12), (0.16, y + 0.08, 0.12), (0, y + 0.02, 0.27), (0, y + 0.12, 0.2), (0, y - 0.05, -0.12)], eisen, 0.3))
    for s in (-1, 1):
        gl.append(tonen(huelle([(s * 0.03, y - 0.0, 0.262), (s * 0.13, y + 0.055, 0.2), (s * 0.12, y + 0.01, 0.2), (s * 0.05, y - 0.03, 0.25), (s * 0.08, y + 0.01, 0.255)], '#fff07a'), 0.1, 0))
        k.append(tonen(stab([(s * 0.02, y - 0.09, 0.27), (s * 0.09, y - 0.12, 0.23), (s * 0.12, y - 0.04, 0.2)], [0.02, 0.018, 0.002], CREME), 0.2, 0))
    schale(k, [(0.27, y + 0.06), (0.24, y + 0.17), (0.15, y + 0.26), (0.04, y + 0.3)], 8, [GOLD, lack, lackd], dreh=TAU / 16, stark=0.3)
    faecher(k, (0, y + 0.1, -0.02), (1, 0, 0), (0, 0, -1), -0.35, math.pi + 0.35, 0.2, 0.4, 12, 0.02, lack, lackd, GOLD, nach=-0.15, kante=None)
    k.append(form_huelle([(0, y + 0.1, 0.32), (-0.2, y + 0.07, 0.24), (0.2, y + 0.07, 0.24), (-0.14, y + 0.13, 0.2), (0.14, y + 0.13, 0.2), (0, y + 0.16, 0.22)], GOLD, 0.3, glanz=0.8))
    for s in (-1, 1):
        blitz(k, (s * 0.05, y + 0.13, 0.25), (s * 0.44, y + 0.44, 0.42), 0.075, '#ffe04a', 2, 0.07, quer=(-0.6, s * 0.7, 0))
    for o in k[ab_k:] + gl[ab_g:]:  # Kopf maßlos groß und vorgereckt
        o.v = [Vector((p.x * 1.32, 0.98 + (p.y - 0.94) * 1.32, 0.05 + p.z * 1.32)) for p in o.v]
    R = 0.38
    juwel(gl, R, R * 2.6, '#ffc81e', (0, 2.06, -0.02), n=5, kanten=GELBH, tief='#ff9c2c', matt=k)
    for i in range(3):
        w = (i - 1) * 0.95
        e = Vector((math.sin(w), math.cos(w) * 0.9, 0.0)).normalized()
        f = Vector((math.sin(w) * 0.12, 2.28, 0.0))
        blitz(k, f, f + e * 0.72, 0.09, '#ffe04a', 3, 0.08, quer=(e.y, -e.x, 0.3))


def emp_obelisk(t, h):
    """Dunkler Obelisk wächst aus einem Glockenmantel; der Stoßring kreist um den Schaft. Vier gleiche Seiten."""
    b, g = t.basis, t.glut
    stein, steind = '#4c3a5c', '#33263f'
    y = h + 0.02
    schale(b, [(0.2, y), (0.5, y + 0.02), (0.64, y - 0.06), (0.66, y + 0.02), (0.57, y + 0.1), (0.52, y + 0.26), (0.53, y + 0.31), (0.48, y + 0.35), (0.42, y + 0.5), (0.3, y + 0.6), (0.24, y + 0.62)], 12,
           ['#5a2c14', '#8a4a1c', '#fff0a8', GOLD, '#c88428', '#fff0a8', '#b06a24', GOLD, '#d8962e', '#8a4a1c'], stark=0.24, glanz=0.8, dreh=TAU / 24)
    for i in range(12):
        a = i * TAU / 12
        b.append(spitz(polar(0.43, a, y + 0.42), polar(0.52, a, y + 0.45), 0.034, '#fff0a8', glanz=0.8))
    e = TAU / 8
    s0, s1, y0, y1 = 0.38, 0.26, y + 0.52, y + 1.8
    schale(b, [(s0 * 1.18, y0), (s0 * 1.18, y0 + 0.08), (s0, y0 + 0.13), (s1, y1), (s1 * 1.22, y1 + 0.04), (s1 * 1.1, y1 + 0.1)], 4, [GOLD, '#c88428', stein, GOLD, '#fff0a8'], dreh=e, stark=0.36, spiel=0.0)
    schale(g, [(s1 * 1.06, y1 + 0.09), (0.005, y1 + 0.46)], 4, ['#ffb820'], dreh=e, stark=0.42, spiel=0.0)
    for i in range(4):
        a = i * TAU / 4
        p, q = Vector(polar(s0 * 0.995, a + e, y0 + 0.13)), Vector(polar(s1 * 0.995, a + e, y1))
        b.append(tonen(stab([p, q], [0.026, 0.02], GOLD, glanz=0.7), 0.2, 0))  # Goldkanten
        # Seitenfläche: vertieftes Feld, darin vier aufsteigende Stoßwellen
        n = Vector(polar(1, a))
        c0, c1 = n * s0 * 0.7071 + Vector((0, y0 + 0.13, 0)), n * s1 * 0.7071 + Vector((0, y1, 0))
        hoch = (c1 - c0).normalized()
        x = hoch.cross(n).normalized()
        z = x.cross(hoch)

        def tafel(f):
            o = c0.lerp(c1, f) + z * 0.006
            return Matrix(((x.x, hoch.x, z.x, o.x), (x.y, hoch.y, z.y, o.y), (x.z, hoch.z, z.z, o.z), (0, 0, 0, 1)))
        marke(b, [(-0.17, -0.44), (0.17, -0.44), (0.125, 0.46), (-0.125, 0.46)], tafel(0.5), steind)
        for j in range(4):
            w, dk = 0.125 - j * 0.017, 0.062 - j * 0.007
            for s in (-1, 1):
                marke(g, [(0, w * 0.5), (s * w, -w * 0.5), (s * w, -w * 0.5 - dk), (0, w * 0.5 - dk)], tafel(0.2 + j * 0.19), ('#ff9a14', '#ffb41e', '#ffcc2c', '#ffe24a')[j], 0.028)
        b.append(tonen(stab([Vector(polar(s1 * 1.06, a + e, y1 + 0.09)), Vector((0, y1 + 0.465, 0))], [0.016, 0.006], '#fff0a8', n=3), 0.15, 0))
    k = t.kopf
    m = Matrix.Rotation(0.3, 4, 'X')
    schale(k, [(0.63, -0.02), (0.72, -0.035), (0.78, 0.0), (0.72, 0.035), (0.63, 0.02), (0.63, -0.02)], 16, ['#b06a24', '#8a4a1c', '#fff0a8', GOLD, '#8a4a1c'], m, zu=(False, False), glanz=0.8, stark=0.2)
    schale(t.kopfGlut, [(0.56, 0.0), (0.635, -0.014), (0.635, 0.014), (0.56, 0.0)], 16, ['#ffa018', '#ffa018', '#ffc030'], m, zu=(False, False), stark=0.14)  # glühender Innenrand
    for i in range(6):  # Blitzzacken stehen vom Stoßring ab
        a = i / 6 * TAU
        e_ = Vector(polar(1, a))
        p = [m @ v for v in (e_ * 0.73, e_ * 1.08 + Vector((0, 0.05, 0)))]
        blitz(k, p[0], p[1], 0.06, '#ffe04a', 2, 0.055, quer=polar(1, a + TAU / 4))


def blitz_turm(t, st, zw):
    k = t.kopf
    seide, seide2 = '#b02e2a', '#f0b83c'
    if st < 2:
        h = (1.2, 1.4)[st]
        geruest(t, h, st, B_HOLZ, B_GRAT, seide, seide2, dick=(0.9, 1.0)[st], gold=GOLD if st else None)
        R = (0.22, 0.33)[st]
        H = R * 2.8
        mitte = (0.48, 0.66)[st]
        n = (2, 3)[st]
        for i in range(n):
            geweih(t.basis, i * TAU / n + (0 if n == 2 else -TAU / 4), h + 0.02, R * 1.5 + 0.06, mitte + H * 0.33, B_HOLZ, B_GRAT, (0.95, 1.1)[st], sporn=1 + st)
        juwel(t.kopfGlut, R, H, '#ffc81e', n=5, kanten=GELBH, tief='#ff9c2c', matt=t.kopf)
        if st:
            schreinseil(t, h, 0)
            for i in range(3):  # Blitzkrone schlägt aus der Spitze
                w = (i - 1) * 0.95
                e = Vector((math.sin(w), math.cos(w), 0.0))
                f = Vector((math.sin(w) * R * 0.4, H * 0.26, 0))
                blitz(k, f, f + e * 0.68, 0.085, '#ffe04a', 3, 0.075, quer=(e.y, -e.x, 0.25))
        else:
            for i in range(3):  # abgesprungene Splitter
                fetzen(t.kopfGlut, polar(R * 2.1 + 0.12, i / 3 * TAU + 0.5, H * (0.42 if i % 2 else -0.2)), polar(1, i / 3 * TAU + 2.4, 0.9), 0.2, 0.06, '#ffcc2a')
        t.meta = dict(kopfY=h + mitte, muendung=h + mitte + 0.12, kreist=1.2, schwebt=(0.05, 0.06)[st])
        return auf_mass(t, st)
    if zw == 'tesla':
        h = (1.3, 1.2)[st - 2]
        geruest(t, h, st, B_HOLZ, B_GRAT, seide, seide2, dick=(1.1, 1.3)[st - 2], gold=GOLD, horn_=(0.7, 0.35)[st - 2])
        zeichen(t.glut, h, 0, '#ffb81e', [(0.5, 2.0), (-0.5, 1.2), (0.5, 0.4), (-0.5, -0.4), (0.5, -1.2), (-0.5, -2.0)], g=0.055)
        if st == 2:
            tesla_spule(t, h)
            t.meta = dict(kopfY=h + 1.0, muendung=h + 1.3, kreist=1.6, schwebt=0.02)
        else:
            tesla_koloss(t, h)
            t.meta = dict(kopfY=h + 0.06, muendung=h + 2.12, dreht=True)
        return auf_mass(t, st)
    if st == 3:
        h = 1.3
        geruest(t, h, st, B_HOLZ, B_GRAT, seide, seide2, dick=1.25, gold=GOLD, horn_=0.2)
        emp_obelisk(t, h)
        t.meta = dict(kopfY=h + 0.9, muendung=h + 2.1, kreist=1.1, schwebt=0.05)
        return auf_mass(t, st)
    # Donner: Tempelglocke im Torii
    h = 1.4
    b = t.basis
    geruest(t, h, st, B_HOLZ, B_GRAT, seide, seide2, dick=1.15, gold=GOLD, horn_=0.55)
    zeichen(t.glut, h, 0, '#ffb81e', [(0.5, 2.0), (-0.5, 1.2), (0.5, 0.4), (-0.5, -0.4), (0.5, -1.2), (-0.5, -2.0)], g=0.055)
    g = 1.06
    oben = h + 1.22 * g
    rot, tor = '#a8322a', len(b)
    for s in (-1, 1):
        balken(b, [(s * 0.1, h + 0.02, 0), (s * 0.44, h + 0.1, 0), (s * 0.78 * g, h + 0.32, 0), (s * 0.79 * g, h + 0.6 * g, 0), (s * 0.7 * g, oben + 0.12 * g, 0)], [0.07, 0.078, 0.085, 0.066, 0.055], (s, -0.5, 0), rot, GOLD)
        balken(b, [(s * 0.7 * g, h + 0.26, 0), (s * 0.98 * g, h + 0.34, 0), (s * 1.06 * g, h + 0.56, 0)], [0.055, 0.045, 0.002], (s, -0.5, 0), rot, GOLD)
        ringel_ = []
        ringel(ringel_, 0, 0.1, 0.07, GOLD, n=6)
        b += [o.um((s * 0.745 * g, h + 0.86 * g, 0)) for o in ringel_]
        for z in (-1, 1):  # Vor- und Hinterpfosten: so steht das Tor auch von der Schmalseite als Gestalt da
            balken(b, [(s * 0.76 * g, h + 0.24, z * 0.04), (s * 0.8 * g, h + 0.3, z * 0.42), (s * 0.8 * g, h + 0.84, z * 0.4)], [0.05, 0.058, 0.046], (s * 0.4, 0, z), rot, GOLD)
            balken(b, [(s * 0.8 * g, h + 0.72, z * 0.44), (s * 0.77 * g, h + 0.74, 0)], [0.034, 0.034], (s, 0, 0), rot, GOLD)
            b.append(form_huelle([(s * 0.8 * g + x, h + 0.84 + y, z * 0.4 + zz) for x, y, zz in ((-0.1, 0, -0.1), (0.1, 0, -0.1), (-0.1, 0, 0.1), (0.1, 0, 0.1), (-0.13, 0.03, 0), (0.13, 0.03, 0), (0, 0.12, -0.04), (0, 0.12, 0.04))], '#4a2430', 0.3))
            b.append(spitz((s * 0.8 * g, h + 0.93, z * 0.4), (s * 0.8 * g, h + 1.06, z * 0.4), 0.035, GOLD, glanz=0.8))
    # Querriegel, Mittelpfosten und geschwungener Dachbalken
    b.append(klotz(rot, (0, oben - 0.1 * g, 0, 0.045, 0.03), (0, oben + 0.06 * g, 0, 0.055, 0.035)))
    balken(b, [(-0.78 * g, oben - 0.1 * g, 0), (0, oben - 0.1 * g, 0), (0.78 * g, oben - 0.1 * g, 0)], [0.036, 0.036, 0.036], (0, 0, 1), rot, GOLD)
    for dy, w, br, cc in ((0.04, 0.92, 0.075, rot), (0.13, 1.06, 0.1, '#4a2430')):
        balken(b, [(x * w * g, oben + dy * g + 0.17 * abs(x) ** 2.2 * g, 0) for x in (-1, -0.7, -0.35, 0, 0.35, 0.7, 1)], [br * z for z in (0.75, 1, 1, 1, 1, 1, 0.75)], (0, 1, 0), cc, GOLD if cc != rot else B_GRAT)
    for s in (-1, 1):
        b.append(spitz((s * 1.04 * g, oben + 0.29 * g, 0), (s * 1.24 * g, oben + 0.52 * g, 0), 0.06, GOLD, glanz=0.8))
    b.append(form_huelle([(0, oben + 0.02, 0.1), (-0.1, oben + 0.1, 0.085), (0.1, oben + 0.1, 0.085), (0, oben + 0.22, 0.09), (0, oben + 0.1, 0.13), (0, oben + 0.1, 0)], GOLD, 0.3, glanz=0.8))
    for x in (-0.5, 0.5):
        for z in (1, -1):
            shide(b, (x * g, oben - 0.12 * g, z * 0.05), (z, 0, 0), 0.34 * g, 0.12 * g, vor=(0, 0, 0.05 * z))
    for o in b[tor:]:  # übereck gestellt: aus Quer- und Hochformat gleich gut zu lesen
        o.um(dreh=(0, -0.72, 0))
    # Glocke (hängt am Drehpunkt)
    ec, g = 12, g * 0.96
    prof = [(0.02, 0.0), (0.12, -0.035), (0.215, -0.12), (0.25, -0.24), (0.262, -0.27), (0.262, -0.33), (0.255, -0.36), (0.285, -0.6), (0.31, -0.64), (0.33, -0.72), (0.37, -0.8), (0.31, -0.8), (0.24, -0.6)]
    prof = [(r * g, y * 0.95 * g - 0.04) for r, y in prof]
    farben = ['#c88428', '#d8962e', GOLD, '#fff0a8', GOLD, '#fff0a8', '#b06a24', '#fff0a8', GOLD, GOLD, '#8a4a1c', '#5a2c14']
    for i, c in enumerate(farben):
        v = [polar(prof[i + j][0], x * TAU / ec, prof[i + j][1]) for j in (0, 1) for x in range(ec)]
        o = Form(v, [[x, (x + 1) % ec, (x + 1) % ec + ec, x + ec] for x in range(ec)], c, weich=1, glanz=0.8)
        t.kopf.append(tonen(o, 0.22, 0.07))
    for i in range(6):  # Stege und Buckel
        a = i * TAU / 6 + TAU / 24
        t.kopf.append(tonen(stab([polar(0.262 * g, a, -0.36 * g), polar(0.295 * g, a, -0.62 * g)], 0.018 * g, '#fff0a8', n=4), 0.2, 0))
        a += TAU / 12
        for dy in (0.42, 0.5):
            t.kopf.append(spitz(polar(0.26 * g, a, -dy * g), polar(0.325 * g, a, -dy * g), 0.03 * g, GOLD, glanz=0.9))
    t.kopf += [o for o in [tonen(ring(0.055, 0.022, '#8a4a1c', (0, 0.03, 0), (math.pi / 2, 0, 0), n=10, m=4), 0.2, 0)]]
    juwel(t.kopfGlut, 0.11 * g, 0.36 * g, GELB, (0, -0.84 * g, 0), n=5, kanten=GELBH)
    t.kopfGlut.append(tonen(dreh_profil([(0.25 * g, -0.68 * g), (0.27 * g, -0.7 * g)], ec, '#ffb81e'), 0.1, 0.05))
    g /= 0.96
    t.meta = dict(kopfY=oben - 0.16 * g, muendung=h + 0.3, laeutet=True)
    auf_mass(t, st)


# ---------- Chaos ----------
C_HOLZ, C_GRAT = '#54363e', '#a87a5a'
GIFTT, GIFTH = '#a8c81a', '#e6f29a'


def ballon(liste, m, R, seg=14, ringe=8, pegel=0.36):
    """Papierballon: versetzte Faltdreiecke, unten Gift, darüber helles Glas mit Lichtfenster."""
    m = Vector(m)
    v = [m + Vector((0, -R, 0))]
    for k in range(ringe):
        w = math.pi * ((k + 1) / (ringe + 1) - 0.5)
        rr = R * (1.0 if k % 2 else 0.945)
        for i in range(seg):
            a = (i + 0.5 * (k % 2)) / seg * TAU
            v.append(m + Vector((math.cos(w) * math.cos(a) * rr, math.sin(w) * rr, math.cos(w) * math.sin(a) * rr)))
    v.append(m + Vector((0, R, 0)))
    f = [[0, 1 + i, 1 + (i + 1) % seg] for i in range(seg)]
    for k in range(ringe - 1):
        for i in range(seg):
            j = (i + 1) % seg
            a, b, c, d = 1 + k * seg + i, 1 + k * seg + j, 1 + (k + 1) * seg + i, 1 + (k + 1) * seg + j
            f += [[a, c, b], [b, c, d]] if k % 2 == 0 else [[a, c, d], [a, d, b]]
    e = len(v) - 1
    f += [[e, 1 + (ringe - 1) * seg + (i + 1) % seg, 1 + (ringe - 1) * seg + i] for i in range(seg)]
    toepfe = {}
    for x in f:
        s = sum((v[i] - m for i in x), Vector((0, 0, 0))) / 3
        welle = pegel + 0.1 * math.sin(math.atan2(s.z, s.x) * 2 + 0.6)
        y = s.y / R
        c = '#c6da6a' if y > welle + 0.16 else '#eaf58a' if y > welle - 0.06 else GIFTT if y > -0.42 else '#7f9e12'
        toepfe.setdefault(c, []).append(x)
    for c, fl in toepfe.items():
        nutz = sorted({i for x in fl for i in x})
        wo = {a: b for b, a in enumerate(nutz)}
        liste.append(tonen(Form([v[i] for i in nutz], [[wo[i] for i in x] for x in fl], c), 0.3, 0.1))
    # Lichtfenster links oben
    for w0, w1, h0, h1 in ((1.95, 2.35, 0.42, 0.92), (2.45, 2.62, 0.5, 0.84)):
        q = [m + Vector((math.cos(y) * math.cos(a), math.sin(y), math.cos(y) * math.sin(a))) * R * 1.02 for a, y in ((w0, h0), (w1, h0 + 0.06), (w1 - 0.04, h1 - 0.05), (w0 + 0.05, h1))]
        o = Form(q, [[3, 2, 1, 0], [0, 1, 2, 3]], '#ffffff', weich=1)
        o.toene = [1.3, 1.3]
        liste.append(o)


def blasen(liste, m, R, zahl):
    for i in range(zahl):
        a, y, r = 0.7 + i * 1.9, (-0.1, 0.15, -0.4, 0.02, -0.25, 0.2, -0.5)[i % 7], (0.2, 0.11, 0.15, 0.09, 0.17, 0.1, 0.12)[i % 7]
        q = math.sqrt(1 - y * y)
        o = Vector(m) + Vector((math.cos(a) * q, y, math.sin(a) * q)) * R * 0.97
        b = brocken(R * r, '#e2f27a', tuple(o), n=12, rau=0.02)
        liste.append(tonen(b, 0.3, 0.03))


def schleim(liste, punkte, radien, c=GIFTT, tropfen=0.06):
    liste.append(tonen(stab(punkte, radien, c, n=5), 0.3, 0.05))
    if tropfen:
        e = Vector(punkte[-1])
        liste.append(form_huelle([e + Vector((0, tropfen * 1.6, 0)), e + Vector((0, -tropfen, 0))] + [e + Vector(polar(tropfen * 0.75, i * TAU / 5, -tropfen * 0.2)) for i in range(5)], '#c8e02c', 0.3))


def pilz(liste, glut, ort, richt, g, c='#8a3a56'):
    """Gefalteter Schirmling, plissierter Hut."""
    o, d = Vector(ort), Vector(richt).normalized()
    k = o + d * g * 0.7 + Vector((0, g * 0.75, 0))
    liste.append(tonen(stab([o, o + d * g * 0.55 + Vector((0, g * 0.25, 0)), k], [g * 0.16, g * 0.12, g * 0.1], '#e4d4b0', n=4), 0.2, 0))
    faecher(liste, k + Vector((0, g * 0.36, 0)), (1, 0, 0), (0, 0, -1), 0, TAU, 0.0, g * 0.62, 10, g * 0.05, c, GIFTT, '#d8c070', nach=-g * 0.4, dicke=0.01, kante=None)


def dampf(liste, a, weg, breit, c, c2, staerke=0.8):
    """Aufsteigende Papierschwade, unten fest."""
    ab, o = len(liste), Vector(a)
    band(liste, [o + Vector(p) for p in weg], breit, [(1, 0, 0.3 * (-1) ** i) for i in range(len(weg))], c, c2, gabel=-0.08)
    weht(liste, ab, o, staerke)


def hexenkessel(t):
    """Bauchiger Eisenkessel, randvoll, die Brühe läuft über."""
    k, gl = t.kopf, t.kopfGlut
    eisen, eisend, gr = '#5a4664', '#3c2c46', '#f0c060'
    for i in range(3):
        a = i * TAU / 3 + TAU / 4
        balken(k, [polar(0.26, a, 0.2), polar(0.4, a, 0.14), polar(0.33, a, -0.05)], [0.06, 0.055, 0.03], polar(1, a), eisend, gr)
    schale(k, [(0.12, 0.05), (0.32, 0.11), (0.47, 0.28), (0.5, 0.42), (0.43, 0.58), (0.41, 0.63), (0.49, 0.68), (0.5, 0.74), (0.41, 0.74), (0.38, 0.66)], 12,
           [eisend, eisend, eisen, eisen, eisend, gr, '#ffe0a0', gr, '#6a7a1a'], stark=0.34, glanz=0.4, dreh=TAU / 24)
    schale(gl, [(0.4, 0.69), (0.24, 0.73), (0.01, 0.75)], 12, ['#a8d020', '#d8ee50'], stark=0.2, spiel=0.12, zu=(False, True))
    for a, x, r_ in ((0.6, 0.2, 0.12), (2.5, 0.22, 0.09), (4.2, 0.16, 0.14), (5.4, 0.28, 0.06)):
        gl.append(tonen(brocken(r_, '#e2f27a', polar(x, a, 0.74 + r_ * 0.3), n=12, rau=0.02), 0.26, 0.03))
    for a, l in ((TAU / 4 + 0.75, 0.42), (TAU / 4 - 0.8, 0.26), (3.7, 0.34), (5.4, 0.3)):  # Überlauf
        schleim(gl, [polar(0.38, a, 0.735), polar(0.52, a, 0.75), polar(0.54, a, 0.68 - l * 0.4), polar(0.545, a, 0.7 - l)], [0.06, 0.07, 0.045, 0.028], tropfen=0.055)
    for s in (-1, 1):  # Henkelringe
        o = tonen(ring(0.1, 0.022, gr, (s * 0.53, 0.4, 0), (math.pi / 2, 0, 0.0), n=8, m=4), 0.24, 0)
        k += [o, form_huelle([(s * 0.46, 0.47, 0.05), (s * 0.46, 0.47, -0.05), (s * 0.55, 0.5, 0.03), (s * 0.55, 0.5, -0.03), (s * 0.47, 0.54, 0)], gr, 0.3)]
    # Kelle
    k.append(tonen(stab([(-0.1, 0.62, -0.12), (-0.3, 1.02, -0.3), (-0.36, 1.2, -0.35)], [0.026, 0.03, 0.022], '#8a5a3c', n=5), 0.24, 0))
    k.append(form_huelle([(-0.36, 1.18, -0.35), (-0.43, 1.25, -0.33), (-0.31, 1.27, -0.35), (-0.4, 1.33, -0.39), (-0.37, 1.24, -0.43)], gr, 0.3))
    # Drei Tropfen als Zeichen auf dem Bauch
    m = Matrix.Translation((0, 0.35, 0.482)) @ Matrix.Rotation(0.12, 4, 'X')
    for x, y, g in ((0, 0.05, 1.0), (-0.13, -0.05, 0.7), (0.13, -0.05, 0.7)):
        marke(gl, [(x + u * g * 0.1, y + v * g * 0.1) for u, v in ((0, 1.2), (0.62, -0.1), (0.45, -0.75), (-0.45, -0.75), (-0.62, -0.1))], m, '#cfee3a', 0.05)
    dampf(gl, (0.05, 0.72, -0.05), [(0, 0, 0), (0.08, 0.16, 0), (-0.06, 0.34, 0.02), (0.08, 0.52, 0), (0.02, 0.72, -0.03)], [0.07, 0.1, 0.09, 0.07, 0.03], '#b8d838', '#e6f29a')


def leerenportal(t):
    """Riesige Trichterblüte, deren Schlund ins Leere führt: der Wirbel zeigt schräg nach oben, von hinten steht der Blütenkelch."""
    k, gl = t.kopf, t.kopfGlut
    r_ = Vector((0, 0.8, 0.6)).normalized()
    c0 = Vector((0, 0.8, 0.02))
    m = achse(c0, r_)
    R, n = 0.74, 16
    kelch, kelchd, gr = '#5c2a6e', '#3a1c4c', '#d8b04a'
    innen = [(R, 0.02), (0.56, -0.12), (0.36, -0.26), (0.18, -0.36), (0.01, -0.4)]
    # Kelch außen mit gezackter Goldnaht, innen immer dunkler
    schale(k, [(0.07, -0.78), (0.14, -0.62), (0.24, -0.44), (0.46, -0.22), (0.76, -0.08), (0.84, 0.0), (0.8, 0.08), (R, 0.02)], n, ['#6f8a24', '#7f9e2a', kelchd, kelch, '#7c3c8c', gr, '#ffe49a'], m, stark=0.32, zu=(True, False))
    schale(k, innen, n, ['#4a1c66', '#321048', '#200830', '#12041c'], m, stark=0.1, spiel=0.04, zu=(False, True))
    for i in range(8):  # Kelchrippen
        a = i / 8 * TAU
        s = tonen(stab([m @ Vector(polar(x, a, y)) for x, y in ((0.13, -0.66), (0.25, -0.45), (0.47, -0.23), (0.77, -0.085))], [0.012, 0.024, 0.024, 0.012], '#a868b0', n=3), 0.2, 0)
        k.append(s)
    # Wirbel: fünf Falzarme, die sich in den Schlund drehen
    def tiefe(x):
        for (r0, y0), (r1, y1) in zip(innen, innen[1:]):
            if x >= r1:
                return y0 + (y1 - y0) * (r0 - x) / (r0 - r1)
        return innen[-1][1]
    for i in range(5):
        v, felder, z = [], [], 8
        for j in range(z + 1):
            f = j / z
            x = 0.7 * (1 - f) ** 0.9 + 0.05
            a = i / 5 * TAU + 2.7 * f
            w = (0.5 if j else 0.03) * (1 - f * 0.2)
            for da, hub in ((-w * 0.5, 0.012), (0.0, 0.05), (w * 0.5, 0.012)):
                v.append(m @ Vector(polar(x, a + da, tiefe(x) + hub + 0.01)))
        for j in range(z):
            q = j * 3
            felder += [([q, q + 3, q + 4, q + 1], 1.12 - 0.03 * j, '#b6e026', '#b6e026'), ([q + 1, q + 4, q + 5, q + 2], 0.84, '#7fc01e', '#7fc01e')]
        papier(gl, v, felder, 0.008, None)
    gl.append(form_huelle([m @ Vector(polar(0.11, i / 6 * TAU, -0.33)) for i in range(6)] + [m @ Vector((0, -0.22, 0))], '#f4ffb0', 0.1))
    for i in range(8):  # Blütenzipfel wie Reißzähne, nach innen gekrallt
        a = (i + 0.5) / 8 * TAU
        P = [m @ Vector(polar(x, a, y)) for x, y in ((0.83, -0.03), (1.0, 0.08), (1.04, 0.34), (0.8, 0.56))]
        balken(k, P, [0.095, 0.085, 0.055, 0.002], lambda j, a=a: (m.to_3x3() @ (Vector(polar(1, a)) + Vector((0, (-0.8, -0.2, 0.6, 1)[j], 0)))), '#7c3c8c', gr)
    # Stiel und zwei Ranken tragen den Kelch
    fuss = m @ Vector((0, -0.74, 0))
    schale(k, [(0.16, -0.02), (0.3, 0.03), (0.26, 0.1), (0.12, 0.13)], 8, [C_HOLZ, gr, C_HOLZ], dreh=TAU / 16)
    k.append(tonen(stab([(0, 0.06, 0), (0, 0.16, -0.2), fuss + Vector((0, -0.05, -0.05)), fuss + r_ * 0.08], [0.1, 0.09, 0.08, 0.075], '#6f8a24', n=6), 0.3, 0.04))
    for s in (-1, 1):
        balken(k, [(s * 0.1, 0.06, 0), (s * 0.46, 0.12, 0.02), (s * 0.68, 0.38, 0.0), (s * 0.82, 0.72, 0.03)], [0.06, 0.07, 0.065, 0.045], (s, -0.6, 0), C_HOLZ, gr)
        balken(k, [(s * 0.6, 0.26, 0.0), (s * 0.86, 0.3, -0.04), (s * 0.98, 0.48, -0.06)], [0.05, 0.04, 0.002], (s, -0.5, 0), C_HOLZ, gr)
    for i in range(6):  # Splitter stürzen in den Schlund
        a = i / 6 * TAU + 0.3
        fetzen(gl, m @ Vector(polar(0.62 - 0.12 * (i % 3), a, 0.34 + 0.13 * (i % 3))), m.to_3x3() @ Vector(polar(1, a + 1.9, -0.6)), 0.2, 0.06, '#c8f03a')


def fluchaltar(t, h, bann):
    """Schwerer Opferstein mit hochgezogenen Ecken; vier Hörner halten den Goldreif mit den Bannzetteln, darin lodert die Fluchflamme."""
    b, k, gl = t.basis, t.kopf, t.kopfGlut
    stein, steind, gr, dorn, dgr = '#6a4a72', '#46304e', '#e0a04a', '#5c3856', '#d08ab8'
    e = TAU / 8
    schale(b, [(0.3, h + 0.0), (0.56, h + 0.06), (0.52, h + 0.13), (0.36, h + 0.17), (0.34, h + 0.28), (0.72, h + 0.36), (0.78, h + 0.44), (0.7, h + 0.47)], 4, [steind, stein, steind, '#8a5c90', steind, gr, stein], dreh=e, stark=0.36, spiel=0.0)
    for i in range(4):
        a = i * TAU / 4 + e
        n = Vector(polar(1, a))
        balken(b, [n * 0.64 + Vector((0, h + 0.4, 0)), n * 0.86 + Vector((0, h + 0.52, 0)), n * 0.84 + Vector((0, h + 0.86, 0)), n * 0.66 + Vector((0, h + 1.12, 0)), n * 0.72 + Vector((0, h + 1.36, 0))], [0.075, 0.085, 0.07, 0.045, 0.002], n - Vector((0, 0.4, 0)), dorn, dgr)
        # Tuch über der Kante, Auge darauf
        a -= e
        n, q = Vector(polar(1, a)), Vector(polar(1, a - TAU / 4))
        ab, v = len(b), []
        for x, y, w in ((0.36, 0.478, 0.15), (0.548, 0.462, 0.155), (0.56, 0.3, 0.16), (0.55, 0.12, 0.165), (0.57, -0.02, 0.0)):
            v += [n * x + q * s * w + Vector((0, h + y, 0)) for s in (-1, 1)]
        papier(b, v, [([j * 2, j * 2 + 2, j * 2 + 3, j * 2 + 1], (1.15, 1.0, 0.92, 1.04)[j], '#7a2a8c', '#4a1858') for j in range(4)], 0.014, gr)
        m = Matrix(((q.x, 0, n.x, n.x * 0.568), (q.y, 1, n.y, h + 0.21), (q.z, 0, n.z, n.z * 0.568), (0, 0, 0, 1)))
        marke(t.glut, [(-0.1, 0), (0, 0.055), (0.1, 0), (0, -0.055)], m, '#f08cff', 0.012)
        wehen(b[ab:] + t.glut[-1:], [n * 0.36 + Vector((0, h + 0.48, 0)), n * 0.55 + Vector((0, h + 0.46, 0))], 0.35)  # Raute klebt am Tuch
    # Goldreif mit acht Zetteln, Lücke in jeder Seitenmitte
    y, R = h + 1.1, 0.66
    schale(b, [(R - 0.03, y - 0.025), (R + 0.03, y - 0.03), (R + 0.05, y), (R + 0.02, y + 0.03), (R - 0.03, y + 0.025), (R - 0.03, y - 0.025)], 16, ['#a06a2c', gr, '#ffe49a', gr, '#a06a2c'], zu=(False, False), glanz=0.7)
    for i in range(8):
        a = i * TAU / 8 + TAU / 16
        ab = len(b)
        o = Vector(polar(R + 0.055, a, y))
        bann(b, o, polar(1, a - TAU / 4), 0.46, 0.17, vor=polar(0.05, a))
        weht(b, ab, o, 0.6)
    # Schale und Flamme
    schale(b, [(0.14, h + 0.45), (0.12, h + 0.52), (0.3, h + 0.64), (0.33, h + 0.7), (0.24, h + 0.68)], 8, [gr, dorn, gr, '#ffe49a'], stark=0.3, glanz=0.5)
    ab = len(gl)
    for i in range(5):
        a = i / 5 * TAU
        P = [polar(0.13, a, -0.1), polar(0.23, a + 0.35, 0.12), polar(0.2, a + 0.9, 0.36), polar(0.27, a + 1.35, 0.56 + 0.09 * (i % 2))]
        gl.append(tonen(stab(P, [0.09, 0.115, 0.07, 0.002], '#a83cf0' if i % 2 else '#8a2ce0', n=4), 0.24, 0.05))
    gl.append(tonen(stab([(0, -0.12, 0), (0.05, 0.16, 0.02), (-0.06, 0.48, 0), (0.05, 0.78, 0), (0.0, 1.06, 0)], [0.12, 0.23, 0.18, 0.09, 0.002], '#c868ff', n=5), 0.3, 0.05))
    gl.append(tonen(stab([(0.02, 0.0, 0.14), (0.05, 0.2, 0.2), (-0.03, 0.46, 0.15), (0.02, 0.64, 0.06)], [0.06, 0.1, 0.06, 0.002], '#f4b8ff', n=4), 0.2, 0.03))
    weht(gl, ab, [(0, -0.1, 0), (0, 0.05, 0)], 0.6)


def chaos_turm(t, st, zw):
    k, gl, b = t.kopf, t.kopfGlut, t.basis
    if st == 0 or st == 3 and zw == 'seuche':
        h = 1.2 if st == 0 else 1.36
        geruest(t, h, st, C_HOLZ, C_GRAT, '#7a8a2a', '#d2e04a', dick=0.92 if st == 0 else 1.2, dreh=0.75, gold=BRONZE if st else None, horn_=0.35 if st else 0.5)
        if st == 0:
            hexenkessel(t)
            t.meta = dict(kopfY=h + 0.06, muendung=h + 0.85, dreht=True)
        else:
            zeichen(t.glut, h, 0.75, '#d8f03a', [(0, 1.7), (0.6, 0.6), (-0.5, -0.4), (0, -1.6)], f=0.44)
            leerenportal(t)
            t.meta = dict(kopfY=h + 0.07, muendung=h + 1.0, dreht=True)
        return auf_mass(t, st)
    if st == 1 or zw == 'seuche':
        h = (0, 1.36, 1.4)[st]
        geruest(t, h, st, C_HOLZ, C_GRAT, '#7a8a2a', '#d2e04a', dick=(0.92, 1.0, 1.12, 1.2)[st], dreh=0.75, gold=BRONZE if st else None)
        R = (0.36, 0.46, 0.55, 0.68)[st]
        m = Vector((0, 0.17 + R, 0.05))
        ballon(gl, m, R, (12, 14, 16, 16)[st], (7, 8, 9, 9)[st])
        blasen(gl, m, R, (3, 4, 5, 5)[st])
        c, gr = '#8a5428', '#f0c060'
        # Sockelkelch mit Klauen, die den Ballon tragen
        k.append(form_huelle([Vector(polar(r, i * TAU / 8, y)) for y, r in ((0.0, 0.17), (0.06, 0.22), (0.15, 0.13)) for i in range(8)], c, 0.28, glanz=0.5))
        faecher(k, m - Vector((0, R * 0.98, 0)), (1, 0, 0), (0, 0, -1), 0, TAU, 0.08, R * 0.78, 16, R * 0.04, '#9a5c2c', '#6a3a24', gr, nach=R * 0.3, kante=None)
        for i in range(4):
            a = i * TAU / 4 + TAU / 8
            e = Vector(polar(1, a))
            P = lambda w: m + (e * math.cos(w) + Vector((0, math.sin(w), 0))) * R * 1.05
            balken(k, [P(w) for w in (-1.35, -0.95, -0.55, -0.15, 0.2)], [0.036, 0.05, 0.05, 0.04, 0.002], lambda i, P=P: P((-1.35, -0.95, -0.55, -0.15, 0.2)[i]) - m, c, gr)
        # Deckel mit Plissee, Knauf und peitschender Giftschlange
        d = m + Vector((0, R * 0.96, 0))
        hut = 0.5 if st < 2 else 1.02  # breite Krempe des Pestdoktors
        faecher(k, d + Vector((0, R * 0.13, 0)), (1, 0, 0), (0, 0, -1), 0, TAU, 0.02, R * hut, 14 if st < 2 else 18, R * 0.035, c if st < 2 else '#5a3a34', '#6a3a24', gr, nach=-R * 0.2 * hut / 0.6, kante=None, saumbreit=0.12)
        for y, r, ho in ((0.12, 0.26, 0.1), (0.21, 0.19, 0.09), (0.31, 0.25, 0.1)):
            x = []
            ringel(x, 0, r * R, ho * R, gr if y > 0.3 else c)
            k += [o.um((d.x, d.y + y * R, d.z)) for o in x]
        s = d + Vector((0, R * 0.34, 0))
        f = R / 0.5
        weg = [(0, -0.03, 0), (-0.03, 0.08, 0), (-0.17, 0.12, 0.02), (-0.33, 0.03, 0.05), (-0.46, -0.13, 0.04), (-0.6, -0.22, -0.02), (-0.78, -0.16, -0.06), (-0.93, -0.22, -0.02)]
        ab = len(gl)
        band(gl, [s + Vector(x) * f for x in weg], [x * f for x in (0.06, 0.08, 0.1, 0.115, 0.115, 0.1, 0.08, 0.05)],
             [(0.7, 0, 0.7), (0.6, 0, 0.8), (0.3, 0.6, 0.8), (0.2, 0.8, 0.6), (0, 0.9, 0.5), (0, 0.8, 0.6), (0.2, 0.9, 0.4), (0.3, 0.8, 0.5)], '#b4d41e', '#e0f05a', gabel=0.1 * f)
        weht(gl, ab, s, 0.9)
        # Ausguss nach vorn: das zielt
        q = Vector((0, 0.12, 1)).normalized()
        o = m + q * R * 0.9
        rot = Vector((0, 1, 0)).rotation_difference(q).to_matrix().to_4x4()
        if st < 2:
            for pr, cc in (([(R * 0.36, 0), (R * 0.42, R * 0.08), (R * 0.27, R * 0.2), (R * 0.22, R * 0.36)], c), ([(R * 0.22, R * 0.34), (R * 0.33, R * 0.42), (R * 0.33, R * 0.5), (R * 0.24, R * 0.52)], gr)):
                x = dreh_profil(pr, 8, cc, glanz=0.6)
                x.v = [Matrix.Translation(o) @ rot @ p for p in x.v]
                k.append(tonen(x, 0.28, 0.06))
            x = dreh_profil([(R * 0.23, R * 0.5), (R * 0.12, R * 0.6)], 8, '#e0f04a')
            x.v = [Matrix.Translation(o) @ rot @ p for p in x.v]
            gl.append(tonen(x, 0.2, 0.05))
            z = o + q * R * 0.5
            schleim(gl, [z + Vector((0, -R * 0.12, 0)), z + Vector((0.01, -R * 0.4, R * 0.1)), z + Vector((-0.01, -R * 0.72, R * 0.06)), z + Vector((0.01, -R * 1.0, R * 0.07))], [R * 0.13, R * 0.08, R * 0.05, R * 0.035], tropfen=R * 0.13)
        else:  # Rabenschnabel mit Schutzgläsern
            P = [m + Vector((0, y * R, z * R)) for y, z in ((0.02, 0.84), (0.04, 1.12), (-0.06, 1.42), (-0.28, 1.68), (-0.5, 1.8))]
            balken(k, P, [R * x for x in (0.4, 0.33, 0.23, 0.12, 0.004)], (0, 1, 0.25), '#d8b078', '#ffe0a0', tief=0.95)
            for s in (-1, 1):  # Schnabelspalt und Nüster
                k.append(tonen(stab([p + Vector((s * w * R, -0.08 * R, 0)) for p, w in zip(P[:4], (0.37, 0.31, 0.22, 0.11))], [R * 0.02, R * 0.028, R * 0.022, 0.002], '#4a2a24', n=4), 0.1, 0))
                n = Vector((s * 0.52, 0.34, 0.79)).normalized()
                rot = Vector((0, 1, 0)).rotation_difference(n).to_matrix().to_4x4()
                for pr, cc, wo in (([(0.3, -0.06), (0.33, 0.04), (0.25, 0.1)], c, k), ([(0.28, 0.07), (0.26, 0.14), (0.2, 0.1)], gr, k), ([(0.215, 0.115), (0.09, 0.18)], '#9ae02a', gl)):
                    x = dreh_profil([(p * R, y * R) for p, y in pr], 8, cc, glanz=0.6)
                    x.v = [Matrix.Translation(m + n * R * 0.97) @ rot @ p for p in x.v]
                    wo.append(tonen(x, 0.28, 0.06))
            ringel_ = dreh_profil([(R * 0.46, 0), (R * 0.48, R * 0.07), (R * 0.36, R * 0.16)], 8, c, glanz=0.6)
            rot = Vector((0, 1, 0)).rotation_difference(q).to_matrix().to_4x4()
            ringel_.v = [Matrix.Translation(m + q * R * 0.86) @ rot @ p for p in ringel_.v]
            k.append(tonen(ringel_, 0.28, 0.06))
            z = P[2] - Vector((0, R * 0.14, 0))
            schleim(gl, [z, z + Vector((0.01, -R * 0.25, 0)), z + Vector((-0.01, -R * 0.5, 0.01)), z + Vector((0, -R * 0.75, 0))], [R * 0.1, R * 0.07, R * 0.045, R * 0.03], tropfen=R * 0.11)
        if st:  # Pilze an den Beinen
            for i in range(2):
                a = i * TAU / 4 + TAU / 8
                f = 0.3 if i < 4 else 0.16
                pilz(b, t.glut, turmbein(h, a, f, 0.75, 0.03), polar(1, a + 0.9 * (1 if i % 2 else -0.6)), 0.15 * (1 if i < 4 else 0.8))
        if st > 1:
            zeichen(t.glut, h, 0.75, '#d8f03a', [(0, 1.7), (0.6, 0.6), (-0.5, -0.4), (0, -1.6)], f=0.44)
        t.meta = dict(kopfY=h + 0.05, muendung=h + 0.05 + m.y + 0.05, dreht=True)
        return auf_mass(t, st)
    # Fluch
    h = (0, 0, 1.4, 1.42)[st]
    seide, seide2 = '#6a2a78', '#d070d8'
    dorn, dgr = '#5c3856', '#d08ab8'
    geruest(t, h, st, dorn, dgr, seide, seide2, dick=1.12, dreh=-0.9, gold='#c89a4a', horn_=0.3 if st == 2 else 1.0)
    zeichen(t.glut, h, -0.9, '#d86aff', [(-0.7, 1.4), (0.6, 0.8), (-0.6, -0.2), (0.7, -0.8), (0, -1.6)], f=0.42)

    def bann(liste, ort, quer, hh, bb, vor=(0, 0, 0)):
        """Bannzettel: Auge, drei Striche, Siegel. Bewusst keine echte Schrift."""
        o, q = Vector(ort), Vector(quer).normalized()
        n = q.cross(Vector((0, 1, 0)))
        v = []
        for y, z in ((0, 0), (-0.33, 0.12), (-0.68, -0.06), (-1, 0.14)):
            v += [o + q * s * bb / 2 + Vector((0, y * hh, 0)) + n * z * bb * 1.4 - Vector(vor) * y for s in (-1, 1)]
        papier(liste, v, [([i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1], (1.1, 0.86, 1.08)[i], '#e8d8b8', '#b06ab8') for i in range(3)], 0.01, '#fff4dc')
        for i, zug in enumerate(((((-0.36, 0.0), (0.0, -0.24)), ((0.0, -0.24), (0.36, 0.0)), ((0.36, 0.0), (0.0, 0.24)), ((0.0, 0.24), (-0.36, 0.0))), (((-0.3, -0.2), (0.3, -0.26)), ((-0.2, 0.06), (0.2, 0.02)), ((-0.3, 0.32), (0.3, 0.26))), (((-0.13, 0.0), (0.13, 0.0)),))):
            a_, b_ = (v[i * 2] + v[i * 2 + 1]) / 2, (v[i * 2 + 2] + v[i * 2 + 3]) / 2
            ab = b_ - a_
            for (x0, y0), (x1, y1) in zug:  # Pinselstriche, zuletzt das Siegel
                p0, p1 = (a_.lerp(b_, 0.5 + y) + q * bb * x + n * 0.0125 for x, y in ((x0, y0), (x1, y1)))
                w = n.cross(p1 - p0).normalized() * (0.014 if i < 2 else 0.022)
                x = Form([p0 - w, p1 - w * 0.5, p1 + w * 0.5, p0 + w] if i < 2 else [p0 - w, p1 - w, p1 + w, p0 + w], [[0, 1, 2, 3], [3, 2, 1, 0]], '#5a1030' if i < 2 else '#d02a30', weich=1)
                x.toene = [1.0, 1.0]
                liste.append(x)

    if st == 2:
        fluchaltar(t, h, bann)
        t.meta = dict(kopfY=h + 0.7, muendung=h + 1.2, kreist=0.9, schwebt=0.02)
        return auf_mass(t, st)
    # Endstufe: das große Auge zwischen Fächerlidern
    for i in range(3):
        geweih(b, i * TAU / 3 + TAU / 4 + math.pi, h + 0.02, 0.5, 0.36, dorn, dgr, 1.15, sporn=2, ein=0.75)
    R = 0.42
    X, Y, Z = (1, 0, 0), (0, 1, 0), Vector((0, 0, 1))
    n = 12
    # Augapfel mit Schlitzpupille
    aug = [Vector((math.cos(i * TAU / n) * r, math.sin(i * TAU / n) * r, z)) for r, z in ((R, -0.02), (R * 0.88, R * 0.42), (R * 0.62, R * 0.66)) for i in range(n)]
    f = [[j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i] for j in range(2) for i in range(n)]
    t.kopfGlut.append(tonen(Form(aug, f, '#e9c4f8'), 0.2, 0.05))
    faecher(t.kopfGlut, Z * R * 0.6, X, Y, 0, TAU, 0.03, R * 0.64, 20, 0.02, '#a42cf0', '#a42cf0', '#6a18b8', saumbreit=0.24, nach=0.03, kante=None)
    faecher(t.kopfGlut, Z * R * 0.67, X, Y, 0, TAU, 0.02, R * 0.36, 14, 0.015, '#f08cff', '#f08cff', nach=0.0, kante=None)
    k.append(form_huelle([Z * R * 0.88, Vector((0, R * 0.54, R * 0.7)), Vector((0, -R * 0.54, R * 0.7)), Vector((R * 0.1, 0, R * 0.74)), Vector((-R * 0.1, 0, R * 0.74)), Vector((0, 0, R * 0.6))], '#1c0820', 0.2))
    # Rückenschale
    k.append(tonen(leib_schale(R * 1.1, dorn), 0.28, 0.08))
    # Lider: drei Lagen Plissee, oben groß und weit, unten schmal
    c1, c2, c3 = '#5a2266', '#8a3490', '#c050b8'
    faecher(k, (0, 0, -0.08), X, Y, -0.2, math.pi + 0.2, R * 0.98, lambda x: R * (1.7 + 0.62 * math.sin(x * math.pi) ** 1.5), 22, 0.045, c1, '#34143e', '#e0a04a', saumbreit=0.1, nach=-0.4)
    faecher(k, (0, 0, 0.0), X, Y, -0.08, math.pi + 0.08, R * 1.0, lambda x: R * (1.38 + 0.34 * math.sin(x * math.pi)), 18, 0.038, c2, '#34143e', '#f0a8e8', saumbreit=0.12, nach=-0.16, kante=None)
    faecher(k, (0, 0, 0.0), X, Y, math.pi + 0.0, TAU - 0.0, R * 1.0, lambda x: R * (1.24 + 0.3 * math.sin(x * math.pi)), 14, 0.036, c2, '#34143e', '#f0a8e8', saumbreit=0.14, nach=-0.2, kante=None)
    k.append(form_huelle([Vector((math.cos(w) * R * 1.01, math.sin(w) * R * 1.01, 0)) for w in (0.35, 0.8, 1.2, 1.57, 1.94, 2.34, 2.79)] +
                         [Vector((x * R, y * R, z * R)) for x, y, z in ((0, 0.6, 0.86), (-0.5, 0.72, 0.66), (0.5, 0.72, 0.66), (-0.9, 0.62, 0.2), (0.9, 0.62, 0.2), (0, 0.98, 0.5), (-0.36, 0.92, 0.5), (0.36, 0.92, 0.5), (0, 0.76, 0.76))], c2, 0.3))
    k.append(form_huelle([Vector((math.cos(w) * R * 1.01, -math.sin(w) * R * 1.01, 0)) for w in (0.3, 0.8, 1.2, 1.57, 1.94, 2.34, 2.84)] +
                         [Vector((x * R, y * R, z * R)) for x, y, z in ((0, -0.72, 0.72), (-0.5, -0.66, 0.6), (0.5, -0.66, 0.6), (-0.92, -0.34, 0.2), (0.92, -0.34, 0.2), (0, -0.98, 0.4), (-0.4, -0.9, 0.36), (0.4, -0.9, 0.36))], c2, 0.3))
    # Lidkanten: schräg, damit das Auge zornig blickt
    for s in (-1, 1):
        balken(k, [(0, R * 0.62, R * 0.86), (s * R * 0.5, R * 0.8, R * 0.62), (s * R * 0.98, R * 0.72, R * 0.2), (s * R * 1.55, R * 0.98, -0.1)], [0.05, 0.085, 0.07, 0.002], (0, 0.5, 1), c1, '#e0a04a')
        balken(k, [(0, -R * 0.73, R * 0.76), (s * R * 0.52, -R * 0.65, R * 0.62), (s * R * 0.94, -R * 0.33, R * 0.24), (s * R * 1.08, -R * 0.05, R * 0.08)], [0.045, 0.055, 0.045, 0.03], (0, -0.5, 1), c1, c3)
        # Hörner
        balken(k, [(s * R * 0.85, R * 0.5, -0.12), (s * R * 1.9, R * 0.9, -0.3), (s * R * 2.35, R * 1.7, -0.36), (s * R * 2.05, R * 2.5, -0.2)], [0.08, 0.095, 0.065, 0.002], (s * 0.5, -0.3, 1), '#7a4c72', dgr)
        balken(k, [(s * R * 1.8, R * 0.85, -0.28), (s * R * 2.6, R * 0.8, -0.34), (s * R * 3.0, R * 1.2, -0.34)], [0.06, 0.055, 0.002], (s * 0.3, 0.3, 1), '#7a4c72', dgr)
        # Bänder und Bannzettel
        ab = len(k)
        band(k, [(s * R * 1.0, -R * 0.45, -0.12), (s * R * 1.5, -R * 0.75, -0.16), (s * R * 1.62, -R * 1.3, -0.22), (s * R * 2.05, -R * 1.65, -0.3), (s * R * 2.1, -R * 2.15, -0.34)], [0.04, 0.08, 0.1, 0.075, 0.05], (1, 0.35 * s, 0.4), c3, c1)
        weht(k, ab, (s * R, -R * 0.45, -0.12), 0.8)
        ab, o = len(k), (s * R * 2.42, R * 0.78, -0.33)
        bann(k, o, (1, 0, 0), 0.44, 0.16, vor=(0, 0, 0.05))
        weht(k, ab, o, 0.7)
    # Hinterkopf: geschlossenes zweites Auge
    hinten = Matrix.Translation((0, 0, -R * 0.97)) @ Matrix.Rotation(math.pi, 4, 'Y')
    k.append(form_huelle([hinten @ Vector((x * R, y * R, z)) for x, y, z in ((-0.62, 0.1, -0.1), (0.62, 0.1, -0.1), (-0.3, 0.34, -0.04), (0.3, 0.34, -0.04), (-0.3, -0.3, -0.04), (0.3, -0.3, -0.04), (0, 0.06, 0.06))], c2, 0.3))
    marke(t.kopfGlut, [(x * R, y * R) for x, y in ((-0.66, 0.12), (-0.3, -0.1), (0, -0.17), (0.3, -0.1), (0.66, 0.12), (0.3, 0.04), (0, -0.02), (-0.3, 0.04))], hinten @ Matrix.Translation((0, 0, 0.05)), '#f08cff', 0.05)
    for o in k + t.kopfGlut:  # der Augapfel steht weit vor, das Ganze lehnt sich zurück
        o.v = [Matrix.Rotation(-0.46, 4, 'X') @ Vector((p.x, p.y, p.z * 1.3 if p.z > 0 else p.z)) for p in o.v]
    for i in range(6):
        a = i / 6 * TAU + 0.26
        fetzen(t.glut, polar(0.95, a, h + 0.24 + 0.2 * (i % 2)), polar(1, a + 1.9, 0.9), 0.24, 0.07, '#b84cf4')
    t.meta = dict(kopfY=h + 1.06, muendung=h + 1.08, dreht=True, schwebt=0.07)
    auf_mass(t, st)


def leib_schale(R, c):
    """Kantige Halbkugel nach hinten."""
    p = [(math.cos(i * TAU / 10) * R * r, math.sin(i * TAU / 10) * R * r, z * R) for r, z in ((1, -0.02), (0.86, -0.42), (0.5, -0.74)) for i in range(10)]
    return huelle(p + [(0, 0, -R * 0.86)], c)


def anwenden(figuren, tuerme):
    tuerme.BAUTEN['frost'] = frost_turm
    tuerme.BAUTEN['blitz'] = blitz_turm
    tuerme.BAUTEN['chaos'] = chaos_turm
