# Wohnzimmer: Verzierungen, Pflanzen und alles, was sich bewegt, leuchtet oder reagiert.
# Läuft im Namensraum von raum.py (siehe main dort). Die Möbel selbst kommen weiter aus raum.py; ersetzt oder umhüllt werden hier
# nur Fernseher, Kommode, Regal, Monstera, Ficus, Vorhänge, Fußleiste (Mauseloch) und der Kleinkram.
# Aufbau: Farben · Werkzeuge · Pflanzen · Möbel mit Leben · Hülle (Ausblick, Mauseloch) · Deko und Leben (leben_und_deko)
import zlib


def hash(s):   # Pythons hash() für Text ist je Lauf anders, die Pflanzen sähen jedes Mal anders aus
    return zlib.crc32(str(s).encode())


# ================================================================== Farben
MAT.update({
    # weniger Metall als in raum.py: ohne Spiegelbild der Umgebung wird reines Metall im Spiel schwarz
    'Messing':     dict(f='#d9a548', r=0.35, m=0.35, k=0.3),
    'Gold':        dict(f='#f0bb45', r=0.3, m=0.3, k=0.4),
    'Glut':        dict(f='#ff7a2a', r=0.8, e=('#ff5210', 1.7)),
    'Flamme':      dict(f='#ffb347', r=0.8, e=('#ff7a18', 1.5), d=True),
    'FlammeKern':  dict(f='#ffe9a8', r=0.8, e=('#ffc040', 1.7), d=True),
    'Birne':       dict(f='#ffe2ad', r=0.4, e=('#ffb850', 1.9)),
    'BirneRosa':   dict(f='#ffb0a0', r=0.4, e=('#ff8f78', 2.6)),
    'BirneGruen':  dict(f='#c9f0b0', r=0.4, e=('#a8e67a', 2.2)),
    'WarnRot':     dict(f='#ff6a4a', r=0.4, e=('#ff4a22', 3.4)),
    'SignalGruen': dict(f='#7ff09a', r=0.4, e=('#4be070', 3.0)),
    'LavaGlas':    dict(f='#ff9fc0', r=0.05, a=0.28, d=True),
    'Muenze':      dict(f='#ffcb3d', r=0.3, k=0.5, e=('#ffb820', 0.22)),
    'BootWeiss':   dict(f='#fff8ea', r=0.8, d=True), 'BootRot': dict(f='#f0644a', r=0.8, d=True),
    'Lava':        dict(f='#ff5f6f', r=0.4, e=('#ff3a4c', 0.9)),
    'Wasser':      dict(f='#9fdcea', r=0.05, a=0.24, d=True),
    'Klarglas':    dict(f='#eefaff', r=0.03, a=0.2, d=True),
    'Kaminstein':  dict(f='#d8c3a5', r=0.85, mu='putz', f2='#b99a78'),
    'Kaminsims':   dict(f='#8a5a36', r=0.45, k=0.3, mu='holz', f2='#6a4126'),
    'Russ':        dict(f='#3a2c28', r=1.0, mu='stein', f2='#231a19'),
    'Asche':       dict(f='#6f645e', r=1.0),
    'Scheit':      dict(f='#7a5236', r=0.9, mu='holz', f2='#553622'),
    'ScheitHell':  dict(f='#d9b27c', r=0.8),
    'Mahagoni':    dict(f='#8c4a2c', r=0.35, k=0.5, mu='holz', f2='#6a3420'),
    'MahagoniTief': dict(f='#4a2418', r=0.6),
    'Creme':       dict(f='#f6ead0', r=0.6),
    'Tinte':       dict(f='#2b2a35', r=0.6),
    'Katze':       dict(f='#e39a4f', r=0.95, s=1.2),
    'KatzeStreif': dict(f='#c26f2f', r=0.95, s=1.2),
    'KatzeHell':   dict(f='#f8e3c4', r=0.95, s=1.2),
    'KatzeRosa':   dict(f='#eda79a', r=0.9),
    'FischOrange': dict(f='#ff8130', r=0.35, k=0.5),
    'FischGelb':   dict(f='#ffd046', r=0.35, k=0.5),
    'FischBlau':   dict(f='#3f8fe0', r=0.35, k=0.5),
    'Sand':        dict(f='#e8cf9a', r=0.95, mu='kies', f2='#c9a86b'),
    'Koralle':     dict(f='#ef7f7a', r=0.8),
    'BlattTief':   dict(f='#2c6b3d', r=0.45, k=0.3, d=True),
    'BlattBlau':   dict(f='#5d9d86', r=0.5, k=0.2, d=True),
    'BlattAder':   dict(f='#a4cf6b', r=0.5, d=True),
    'BlattRand':   dict(f='#e4d97a', r=0.5, d=True),
    'BlattMuster': dict(f='#b9dba0', r=0.5, d=True),
    'BlattPurpur': dict(f='#7d3a5c', r=0.5, d=True),
    'Kaktus':      dict(f='#4f9a63', r=0.7),
    'KaktusHell':  dict(f='#86c07a', r=0.7),
    'Stachel':     dict(f='#fbf0cf', r=0.6, d=True),
    'BlueteRosa':  dict(f='#f58fb0', r=0.6, d=True),
    'BlueteWeiss': dict(f='#fdf3f4', r=0.6, d=True),
    'BlueteMagenta': dict(f='#d6407f', r=0.6, d=True),
    'BlueteGelb':  dict(f='#ffcf45', r=0.6, d=True),
    'BlueteOrange': dict(f='#ff8a3c', r=0.6, d=True),
    'BlueteRot':   dict(f='#e4483f', r=0.6, d=True),
    'BlueteBlau':  dict(f='#4a63d0', r=0.6, d=True),
    'TopfBlau':    dict(f='#3f7fa6', r=0.3, k=0.6),
    'TopfWeiss':   dict(f='#f4ede0', r=0.35, k=0.5),
    'TopfRosa':    dict(f='#e8a08d', r=0.4, k=0.4),
    'TopfGelb':    dict(f='#efbb4a', r=0.35, k=0.5),
    'TopfPetrol':  dict(f='#1f6f78', r=0.3, k=0.6),
    'Schnur':      dict(f='#e9d8b4', r=0.95),
    'Wachs':       dict(f='#fbf1dc', r=0.5, k=0.2),
    'WachsRot':    dict(f='#c8433a', r=0.5, k=0.2),
    'Gitarre':     dict(f='#dfa055', r=0.25, k=0.7, mu='holz', f2='#bd7a35'),
    'GitarreRand': dict(f='#6b3a20', r=0.3, k=0.6),
    'Stahl':       dict(f='#c9ced6', r=0.3, m=0.3),
    'Zink':        dict(f='#8f9aa3', r=0.5, m=0.3),
    'Ozean':       dict(f='#4a9cc4', r=0.35, k=0.4),
    'Land':        dict(f='#8fbf68', r=0.6),
    'Schnee':      dict(f='#f8fbff', r=0.8),
    'Tanne':       dict(f='#2f7d55', r=0.7),
    'ZugRot':      dict(f='#d8413a', r=0.35, k=0.5),
    'ZugBlau':     dict(f='#2f74c0', r=0.35, k=0.5),
    'ZugGelb':     dict(f='#f3bb35', r=0.35, k=0.5),
    'ZugGruen':    dict(f='#3f9a5c', r=0.35, k=0.5),
    'Schiene':     dict(f='#b98a55', r=0.7),
    'Schwelle':    dict(f='#8a5f38', r=0.8),
    'Filz':        dict(f='#7fae62', r=1.0, s=1.0, mu='stoff'),
    'FilzTeich':   dict(f='#6fc0d8', r=0.2, k=0.8),
    'HausFenster': dict(f='#ffe0a0', r=0.5, e=('#ffb84a', 1.3)),
    'Kaese':       dict(f='#f7cd52', r=0.55),
    'MausTapete':  dict(f='#f0c9a0', r=0.9, e=('#e8a56a', 0.35)),
    'MausBoden':   dict(f='#c07f4a', r=0.8, e=('#b0703c', 0.2)),
    'Staubflocke': dict(f='#b7ab9f', r=1.0, s=1.5),
    'Pappe':       dict(f='#c9a06a', r=0.9),
    'Mantel':      dict(f='#c9553f', r=0.9, s=0.8, mu='stoff'),
    'MantelBlau':  dict(f='#355c8a', r=0.9, s=0.8, mu='stoff'),
    'Schal':       dict(f='#f3c553', r=0.95, s=0.8, mu='karo', f2='#d9743a'),
    'Matte':       dict(f='#b88a55', r=1.0, mu='flausch', f2='#8a6238'),
    'Gummi':       dict(f='#e8b93a', r=0.35, k=0.4),
    'GummiSohle':  dict(f='#4a5a3a', r=0.7),
    'Patchwork1':  dict(f='#e98a6a', r=0.95, s=0.8, mu='stoff'), 'Patchwork2': dict(f='#6fa8a0', r=0.95, s=0.8, mu='stoff'),
    'Patchwork3':  dict(f='#f3d48a', r=0.95, s=0.8, mu='stoff'), 'Patchwork4': dict(f='#a56a8a', r=0.95, s=0.8, mu='stoff'),
    'Kaefer':      dict(f='#e2382e', r=0.25, k=0.8),
    'Schwarz':     dict(f='#26242a', r=0.5, k=0.3),
    'Ameise':      dict(f='#4a2b22', r=0.4, k=0.4),
    'FluegelA':    dict(f='#ff9a3c', r=0.6, d=True, e=('#ff8a2c', 0.4)),
    'FluegelB':    dict(f='#ffd9a0', r=0.6, d=True),
    'Motte':       dict(f='#efe2c8', r=0.8, d=True, e=('#f3dcae', 0.5)),
    'Warnorange':  dict(f='#ff7a28', r=0.5),
    'BaggerGelb':  dict(f='#f7b52a', r=0.4, k=0.4),
    'TVDunkel':    dict(f='#0c1118', r=0.12, k=1.0),
    'TVHimmel1':   dict(f='#203a6a', r=0.4, e=('#2a4f96', 0.23)), 'TVHimmel2': dict(f='#5a5aa8', r=0.4, e=('#5f62b8', 0.32)),
    'TVHimmel3':   dict(f='#e58a7a', r=0.4, e=('#e98a72', 0.40)), 'TVHimmel4': dict(f='#ffc27a', r=0.4, e=('#ffb868', 0.48)),
    'TVMeer1':     dict(f='#3a78a8', r=0.4, e=('#3f86bb', 0.29)), 'TVMeer2': dict(f='#1f4f86', r=0.4, e=('#225a96', 0.21)),
    'TVInsel':     dict(f='#22405a', r=0.4, e=('#24506a', 0.13)), 'TVSonne': dict(f='#fff0c0', r=0.4, e=('#ffe09a', 0.84)),
    'TVSegel':     dict(f='#fff4e4', r=0.4, e=('#fff0dc', 0.42)), 'TVBoot': dict(f='#c8503c', r=0.4, e=('#d05a42', 0.21)),
    'AussenHuegel1': dict(f='#b98aa0', r=1.0, e=('#c98f98', 0.28)), 'AussenHuegel2': dict(f='#8f7f8a', r=1.0, e=('#8f7d86', 0.23)),
    'AussenHuegel3': dict(f='#6b7f5a', r=1.0, e=('#6f7f4e', 0.17)), 'AussenBaum': dict(f='#4f6b45', r=1.0, e=('#55703f', 0.14)),
    'AussenHaus':  dict(f='#d9a184', r=1.0, e=('#d08f70', 0.20)), 'AussenDach': dict(f='#a0503c', r=1.0, e=('#a0503c', 0.15)),
    'AussenWolke': dict(f='#ffe6d2', r=1.0, e=('#ffdcc0', 0.45), d=True), 'AussenSonne': dict(f='#fff2c8', r=1.0, e=('#ffe6a0', 1.80)),
    'AussenAst':   dict(f='#5a4236', r=0.9), 'AussenBlatt': dict(f='#7fa04a', r=0.7, d=True, e=('#86a040', 0.12)),
    'VorhangRand': dict(f='#d98f34', r=0.85, s=0.6, d=True),
    'Bernstein':   dict(f='#ffb24a', r=0.2, e=('#ff9f30', 0.8)),
    'Weinflasche': dict(f='#4f8a5a', r=0.05, a=0.4, d=True),
})
# Abendhimmel hinter dem Fenster in Streifen

HIMMELSTREIFEN = 16
for _i in range(HIMMELSTREIFEN):
    _u = _i / (HIMMELSTREIFEN - 1)            # 0 = Horizont, 1 = Zenit
    _c0, _c1, _s = (('#ff9d6c', '#ffd3a0', _u / 0.4) if _u < 0.4 else ('#ffd3a0', '#88a6dc', (_u - 0.4) / 0.6))
    _h = '#' + ''.join('%02x' % round(int(_c0[k:k + 2], 16) * (1 - _s) + int(_c1[k:k + 2], 16) * _s) for k in (1, 3, 5))
    MAT['Abend%d' % _i] = dict(f=_h, r=1.0, e=(_h, 0.5))


# ================================================================== Werkzeuge
OBEN = V((0, 1, 0))


def flaeche(t, pts, mat, zu=None):
    """Ebenes Vieleck; zu = Richtung, in die die Vorderseite zeigt."""
    f = t.face([t.bm.verts.new(V(p)) for p in pts], mat)
    f.normal_update()
    if zu is not None and f.normal.dot(V(zu)) < 0:
        f.normal_flip()
    return f


def schlauch(t, punkte, r, mat, n=6, ringmat=None):
    """Wie rohr, weich abgerundet, Material je Ring (ringmat(i, k) -> Name)."""
    vor = len(t.bm.faces)
    vs = t.rohr(punkte, r, mat, n=n, **({'genau': True} if ringmat else {}))     # 'genau' kennt nur sparsam()
    t.weich(vs)
    if ringmat:
        t.bm.faces.ensure_lookup_table()
        for i in range(len(punkte) - 1):
            for k in range(n):
                t.bm.faces[vor + i * n + k].material_index = t.mi(ringmat(i, k))
    return vs


def bogen(a, b, durchhang, n=10):
    a, b = V(a), V(b)
    return [a + (b - a) * (i / n) - OBEN * (durchhang * 4 * (i / n) * (1 - i / n)) for i in range(n + 1)]


def verschiebe(vs, d):
    for v in vs:
        v.co += V(d)


def neue(t, f):
    """Baut f() in t und gibt die neuen Ecken zurück, zum Drehen und Verschieben."""
    vor = set(t.bm.verts)
    f()
    return [v for v in t.bm.verts if v not in vor]


def frei_stelle(z, x, zz, r, y0=0, y1=6, weit=45, ausser=(), rand=1.5, wo=None, merken=True):
    """Nächste freie Stelle auf dem Boden (Fahrwege, Stützen, Möbel, schon Hingestelltes), sonst None."""
    for k in range(int(weit * weit / 1.6)):
        rr, a = 1.25 * math.sqrt(k), k * 2.39996
        px, pz = x + math.cos(a) * rr, zz + math.sin(a) * rr
        if rr > weit:
            break
        if not (r + rand < px < z.B - r - rand and r + rand < pz < z.T - r - rand) or (wo and not wo(px, pz)):
            continue
        if any(math.hypot(px - kx, pz - kz) < r + kr for kx, kz, kr in z.kram):
            continue
        if z.auto_pos and math.hypot(px - z.auto_pos[0], pz - z.auto_pos[2]) < r + 7:
            continue
        if z.frei(px, pz, y0, y1, r=r + 0.4) and z.frei_moebel(px, pz, r, ausser):
            if merken:
                z.kram.append((px, pz, r + 0.6))
            return px, pz
    print(f'    Deko: kein Platz bei {x:.0f}, {zz:.0f} (Radius {r})')
    return None


def am_rand(z, sid, von, bis, r, hoch=5, abstand=0.8, seiten=(1, -1)):
    """Freier Platz direkt neben einer Strecke auf dem Boden: (x, z, Winkel zur Fahrbahn hin)."""
    s = next(s for s in z.strecken if s['id'] == sid)
    P, N = s['pk'], len(s['pk'])
    for i in range(int(von * N), int(bis * N)):
        p, a, b = P[i % N], P[(i - 1) % N], P[(i + 1) % N]
        if p[2] > 0.4:
            continue
        l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1
        nx, nz = -(b[1] - a[1]) / l, (b[0] - a[0]) / l
        for sg in seiten:
            q = s['breite'] / 2 + 1.9 + abstand + r
            x, zz = p[0] + nx * sg * q, p[1] + nz * sg * q
            if not (r + 1 < x < z.B - r - 1 and r + 1 < zz < z.T - r - 1):
                continue
            if any(math.hypot(x - kx, zz - kz) < r + kr for kx, kz, kr in z.kram):
                continue
            if z.frei(x, zz, 0, hoch, r=r) and z.frei_moebel(x, zz, r):
                z.kram.append((x, zz, r + 0.6))
                return x, zz, math.atan2(-nz * sg, -nx * sg)
    print(f'    Deko: kein Platz am Rand von {sid} {von}–{bis} (Radius {r})')
    return None


def bodenhoehe(z, x, zz):
    """0 auf dem Parkett, sonst die Oberseite des Teppichs."""
    return max([m['h'] for m in z.moebel if m['art'] == 'flach' and abs(x - m['x']) < m['b'] / 2 and abs(zz - m['z']) < m['t'] / 2] + [0])


def kies_sperren(z):
    """Kiesbetten zählen für frei() mit: dort kommt keine Deko hin."""
    for s in z.strecken:
        P, N = s['pk'], len(s['pk'])
        dist = [0.0]
        for i in range(1, N):
            dist.append(dist[-1] + math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
        L = dist[-1] + math.hypot(P[0][0] - P[-1][0], P[0][1] - P[-1][1])
        for i in range(N):
            for a, b, seite in s.get('kies') or []:
                if a <= dist[i] / L <= b:
                    p0, p1 = P[(i - 1) % N], P[(i + 1) % N]
                    l = math.hypot(p1[0] - p0[0], p1[1] - p0[1]) or 1
                    q = seite * (s['breite'] / 2 + 5.7)
                    z.sp.append((P[i][0] - (p1[1] - p0[1]) / l * q, P[i][1] + (p1[0] - p0[0]) / l * q, P[i][2], 5.5))


def wandpunkt(z, w):
    """P(u, v, t): u entlang der Wand, v hoch, t in den Raum; dazu die Richtung in den Raum."""
    f = {'s': lambda u, v, t: V((u, v, z.T - t)), 'n': lambda u, v, t: V((u, v, t)),
         'w': lambda u, v, t: V((t, v, u)), 'o': lambda u, v, t: V((z.B - t, v, u))}[w]
    return f, f(0, 0, 1) - f(0, 0, 0)


def wandklotz(t, z, w, u0, u1, v0, v1, t0, t1, mat, **kw):
    P, _ = wandpunkt(z, w)
    a, b = P(u0, v0, t0), P(u1, v1, t1)
    return t.klotz((a.x + b.x) / 2, (a.z + b.z) / 2, abs(a.x - b.x) / 2, abs(a.z - b.z) / 2, v0, v1, mat, **kw)


def bild(t, z, w, u, y, bb, hh, motiv, rahmen='Nuss'):
    """Gerahmtes Bild mit einfachem Motiv aus Farbflächen (kein Gesicht, keine Schrift)."""
    P, raus = wandpunkt(z, w)
    rb = min(1.4, bb * 0.09)
    x0, x1, y0, y1 = u - bb / 2, u + bb / 2, y - hh / 2, y + hh / 2
    for a in ((x0, x1, y0, y0 + rb), (x0, x1, y1 - rb, y1), (x0, x0 + rb, y0, y1), (x1 - rb, x1, y0, y1)):
        wandklotz(t, z, w, *a, 0, 1.0, rahmen, r=0.03, fo=0.3, n=0, m=1)
    pp = min(1.8, bb * 0.09)
    flaeche(t, [P(a, b, 0.35) for a, b in ((x0 + rb, y0 + rb), (x1 - rb, y0 + rb), (x1 - rb, y1 - rb), (x0 + rb, y1 - rb))], 'Bild5', raus)
    a0, a1, b0, b1 = x0 + rb + pp, x1 - rb - pp, y0 + rb + pp, y1 - rb - pp
    ebene = [0.45]

    def m(pts, mat):
        flaeche(t, [P(a0 + (a1 - a0) * min(1, max(0, p)), b0 + (b1 - b0) * min(1, max(0, q)), ebene[0]) for p, q in pts], mat, raus)
        ebene[0] += 0.045

    def kreis(cx, cy, r, mat, n=16):
        v = (a1 - a0) / (b1 - b0)
        m([(cx + r * math.cos(2 * PI * k / n), cy + r * v * math.sin(2 * PI * k / n)) for k in range(n)], mat)
    voll = [(0, 0), (1, 0), (1, 1), (0, 1)]
    if motiv == 'berge':
        m(voll, 'Bild1'); kreis(0.7, 0.7, 0.1, 'Creme')
        m([(0, 0), (1, 0), (1, 0.5), (0.8, 0.62), (0.62, 0.46), (0.4, 0.74), (0.2, 0.5), (0, 0.62)], 'Bild2')
        m([(0.3, 0.6), (0.4, 0.74), (0.52, 0.6), (0.45, 0.62), (0.41, 0.58), (0.36, 0.63)], 'Creme')
        m([(0, 0), (1, 0), (1, 0.3), (0.7, 0.42), (0.35, 0.26), (0, 0.4)], 'Bild3')
        m([(0, 0), (1, 0), (1, 0.12), (0.5, 0.22), (0, 0.12)], 'Bild4')
    elif motiv == 'blatt':
        m(voll, 'Creme')
        m([(0.49, 0.06), (0.51, 0.06), (0.51, 0.92), (0.49, 0.92)], 'Stiel')
        for k in range(5):
            h, l = 0.2 + k * 0.14, 0.4 - k * 0.055
            for s in (-1, 1):
                m([(0.5, h), (0.5 + s * l * 0.5, h + 0.02), (0.5 + s * l, h + 0.13), (0.5 + s * l * 0.45, h + 0.1)], 'BlattTief' if k % 2 else 'Blatt')
    elif motiv == 'ballon':
        m(voll, 'Bild1'); m([(0, 0), (1, 0), (1, 0.2), (0.6, 0.3), (0.25, 0.16), (0, 0.25)], 'Bild3')
        kreis(0.5, 0.66, 0.24, 'Bild2', 18); kreis(0.5, 0.66, 0.1, 'Creme', 14)
        m([(0.44, 0.34), (0.56, 0.34), (0.55, 0.42), (0.45, 0.42)], 'Nuss')
    elif motiv == 'mond':
        m(voll, 'Bild4'); kreis(0.5, 0.68, 0.18, 'Creme', 20)
        m([(0, 0), (1, 0), (1, 0.36), (0, 0.36)], 'Buch2')
        for k in range(4):
            m([(0.5 - 0.16 + k * 0.03, 0.3 - k * 0.08), (0.5 + 0.16 - k * 0.03, 0.3 - k * 0.08), (0.5 + 0.13 - k * 0.03, 0.26 - k * 0.08), (0.5 - 0.13 + k * 0.03, 0.26 - k * 0.08)], 'Creme')
    elif motiv == 'blumen':
        m(voll, 'Bild5'); m([(0.36, 0.05), (0.64, 0.05), (0.7, 0.4), (0.3, 0.4)], 'TopfBlau')
        for cx, cy, mt in ((0.3, 0.68, 'BlueteRot'), (0.52, 0.8, 'BlueteGelb'), (0.72, 0.66, 'BlueteRosa'), (0.46, 0.56, 'BlueteOrange')):
            m([(0.49, 0.4), (0.51, 0.4), (cx + 0.01, cy), (cx - 0.01, cy)], 'Stiel'); kreis(cx, cy, 0.12, mt, 10); kreis(cx, cy, 0.045, 'Creme', 8)
    elif motiv == 'boegen':
        m(voll, 'Bild5')
        for r, mt in ((0.42, 'Bild2'), (0.32, 'Bild1'), (0.22, 'Bild3'), (0.12, 'Bild4')):
            m([(0.5 - r, 0.1)] + [(0.5 + r * math.cos(PI - PI * k / 12), 0.42 + r * 1.1 * math.sin(PI * k / 12)) for k in range(13)] + [(0.5 + r, 0.1)], mt)


# ---- Dreiecke sparen: kleine Deko braucht weniger Segmente als Möbel --------------------------------
class sparsam:
    """Solange aktiv, begrenzt es Segmente nach der Größe des Bauteils (weich schattiert bleibt es trotzdem)."""

    def __enter__(self):
        self.alt = alt = {n: getattr(Teil, n) for n in ('klotz', 'dreh', 'kugel', 'rohr', 'kissen', '__init__')}

        def init(t, name, ursprung=(0, 0, 0), sammlung='zimmer', kante=52, **kw):   # 45-Grad-Fasen weich schattieren
            alt['__init__'](t, name, ursprung, sammlung, kante, **kw)

        def grenze(r):
            return 4 if r < 0.25 else 5 if r < 0.55 else 7 if r < 1.1 else 9 if r < 1.9 else 13 if r < 4 else 18 if r < 8 else 26

        def klotz(t, cx, cz, hb, ht, y0, y1, mat, **kw):
            g = max(hb, ht, (y1 - y0) / 2)
            if min(hb, ht) < 1.2 and kw.get('n', 3) > 0:
                kw['n'] = kw['m'] = 1
                kw['fu'] = 0.0
            elif g < 12 and kw.get('n', 3) > 0:
                kw['n'] = min(kw.get('n', 3), 1 if g < 2.2 else 2 if g < 5 else 3)
                kw['m'] = 1 if g < 6 or kw.get('fo', 0) < 0.7 else 2
            if g < 1.6 and kw.get('r', 0) < g * 0.5:
                kw['fu'] = 0.0
            return alt['klotz'](t, cx, cz, hb, ht, y0, y1, mat, **kw)

        def dreh(t, cx, cz, profil, mat, segs=16, **kw):
            if not kw.pop('genau', False) and not kw.get('welle'):
                segs = min(segs, grenze(max(r for r, _ in profil)))
            vs = alt['dreh'](t, cx, cz, profil, mat, segs=segs, **kw)
            if 4 < segs < 8:        # raum.py rundet erst ab 8 Segmenten
                lay, k, ringe = t.bm.edges.layers.int.get('rund'), 0, []
                for q, _ in profil:
                    n = 1 if q < 1e-6 else segs
                    ringe.append(vs[k:k + n])
                    k += n
                for A, B in zip(ringe, ringe[1:]):
                    for j in range(segs):
                        e = t.bm.edges.get((A[j % len(A)], B[j % len(B)])) if A[j % len(A)] is not B[j % len(B)] else None
                        if e:
                            e[lay] = 1
            return vs

        def kugel(t, mitte, r, mat, segs=12, ringe=7, skala=(1, 1, 1)):
            g = grenze(r * max(skala))
            segs, ringe = min(segs, g), min(ringe, max(3, g * 2 // 3))
            prof = [(math.sin(PI * i / ringe), -math.cos(PI * i / ringe)) for i in range(ringe + 1)]
            vs = alt['dreh'](t, 0, 0, prof, mat, segs=segs, achse=((0, 0, 0), (0, 1, 0)))
            for v in vs:
                v.co = V((v.co.x * r * skala[0], v.co.y * r * skala[1], v.co.z * r * skala[2])) + V(mitte)
            t.weich(vs)
            return vs

        def rohr(t, punkte, r, mat, n=6, **kw):
            if kw.pop('genau', False):
                return alt['rohr'](t, punkte, r, mat, n=n, **kw)
            g = max(r) if isinstance(r, (list, tuple)) else r
            return alt['rohr'](t, punkte, r, mat, n=min(n, 3 if g < 0.2 else 5 if g < 0.5 else 7 if g < 2 else n), **kw)

        def kissen(t, mitte, halb, mat, e=0.35, segs=14, ringe=9, bausch=0.0):
            g = grenze(max(halb))
            return alt['kissen'](t, mitte, halb, mat, e=e, segs=min(segs, g + 2), ringe=min(ringe, g * 2 // 3 + 1), bausch=bausch)
        for n, f in (('klotz', klotz), ('dreh', dreh), ('kugel', kugel), ('rohr', rohr), ('kissen', kissen), ('__init__', init)):
            setattr(Teil, n, f)

    def __exit__(self, *a):
        for n, f in self.alt.items():
            setattr(Teil, n, f)


# ---- Leben: kurze Schreibweisen ------------------------------------------------------------------
def pendel(achse, winkel, periode, phase=0.0):
    return dict(art='pendel', achse=list(achse), winkel=winkel, periode=periode, phase=phase)


def nah(tut, radius=18, **kw):
    return dict(art='nah', tut=tut, radius=radius, **kw)


def schein(farbe='#ffcf7a', groesse=20, staerke=0.35, **kw):
    return dict(art='schein', farbe=farbe, groesse=groesse, staerke=staerke, **kw)


def licht(wie='puls', von=0.5, bis=1.0, periode=3.0, phase=0.0):
    return dict(art='licht', wie=wie, von=von, bis=bis, periode=periode, phase=phase)


def flamme(t, x, y, zz, gr=1.0):
    t.dreh(x, zz, [(0, y), (0.26 * gr, y + 0.3 * gr), (0.32 * gr, y + 0.65 * gr), (0.16 * gr, y + 1.25 * gr), (0, y + 1.9 * gr)], 'Flamme', segs=8)
    t.dreh(x, zz, [(0, y + 0.1 * gr), (0.36 * gr, y + 0.45 * gr), (0, y + 0.8 * gr)], 'FlammeKern', segs=6)


def kerze(t, x, y, zz, h, r=0.9, mat='Wachs'):
    """Kerze mit Schmelzrand und Docht; die Flamme kommt in ein eigenes lebendiges Teil. Gibt den Dochtort zurück."""
    t.dreh(x, zz, [(0, y), (r, y), (r, y + h - 0.25), (r * 0.9, y + h), (0, y + h - 0.3)], mat, segs=11, genau=True)
    t.zylinder((x, y + h - 0.4, zz), (x + 0.05, y + h + 0.35, zz), 0.07, 'Schwarz', segs=5)
    return x, y + h + 0.1, zz


def flammen(name, orte, gr=1.0, phase=0.0, hof=14, staerke=0.4):
    """Flammen einer Kerzengruppe als ein Teil, dazu ein flackernder Lichthof."""
    m = V((sum(o[0] for o in orte), sum(o[1] for o in orte), sum(o[2] for o in orte))) / len(orte)
    t = Teil(name, ursprung=m, leben=[licht('flacker', 0.55, 1.0, phase=phase), pendel((0, 0, 1), 3, 0.9, phase),
                                      schein('#ffb45e', hof, staerke, wie='flacker')])
    for x, y, zz in orte:
        flamme(t, x, y, zz, gr)


def lichterkette(z, fest, name, pts, abstand=5.0, gruppen=2, farben=('Birne',), wie='puls', r=0.55, periode=4.0):
    """Kabel entlang pts, kleine Birnen hängen daran; je Gruppe ein Teil, damit sie versetzt glimmen."""
    P = [V(p) for p in pts]
    fest.rohr(P, 0.14, 'Kabel', n=3)
    m = sum(P, V((0, 0, 0))) / len(P)
    teile = [Teil(f'{name}_{g}', ursprung=m, leben=[licht(wie, 0.3, 1.0, periode, g / gruppen)]) for g in range(gruppen)]
    rest, k = abstand * 0.5, 0
    for a, b in zip(P, P[1:]):
        L = (b - a).length
        while rest < L:
            q = a + (b - a) * (rest / L)
            fest.zylinder(q, q - OBEN * 0.55, 0.24, 'Kabel', segs=3)
            teile[k % gruppen].kugel(q - OBEN * (0.5 + r * 1.2), r, farben[(k // gruppen + k) % len(farben)], segs=6, ringe=4, skala=(1, 1.35, 1))
            k += 1
            rest += abstand
        rest -= L


# ================================================================== Pflanzen
FORM = {'oval': lambda u: math.sin(PI * (0.04 + 0.96 * u)) ** 0.8,
        'lanze': lambda u: math.sin(PI * min(1, 0.05 + 0.95 * u) ** 0.75) ** 0.75,
        'herz': lambda u: min(1.0, (u + 0.05) * 5) ** 0.5 * (1 - u) ** 0.62 * 1.12,
        'rund': lambda u: math.sqrt(max(0.0, 1 - (2 * u - 1) ** 2))}


def blatt(t, p, d, L, B, mat, ader=None, form='oval', haengen=0.35, falt=0.3, n=5, fein=True):
    """Gewölbtes Blatt: hellere Mittelrippe, Hälften steigen an und hängen am Rand über. B = halbe Breite."""
    p, d = V(p), V(d).normalized()
    s_ = d.cross(OBEN)
    if s_.length < 0.05:
        s_ = d.cross(V((0.3, 0, 1)))
    s_.normalize()
    n_ = s_.cross(d).normalized()
    sp = (-1, -0.55, -0.09, 0.09, 0.55, 1) if fein else (-1, 0, 1)
    reihen = []
    for i in range(n + 1):
        u = i / n
        w = B * FORM[form](u) if 0 < i < n else B * (0.12 if i == 0 else 0.02)
        m = p + d * L * u - OBEN * (L * haengen * u * u)
        reihen.append([t.bm.verts.new(m + s_ * w * v + n_ * w * (falt * abs(v) * 1.5 - falt * 1.2 * v * v)) for v in sp])
    for a, b in zip(reihen, reihen[1:]):
        for k in range(len(sp) - 1):
            t.face([a[k], a[k + 1], b[k + 1], b[k]], (ader or mat) if (fein and k == 2) or (not fein and k == 1) else mat)
    t.weich([v for r in reihen for v in r])


def topf(t, x, y, zz, r, h, mat, untersetzer=True, segs=14):
    segs = min(segs, 12) if r < 3 else segs
    if untersetzer:
        t.dreh(x, zz, [(r * 0.95, y), (r * 1.12, y + 0.5), (r * 1.0, y + 0.55), (r * 0.7, y + 0.25)], mat, segs=segs, genau=True)
        y += 0.25
    t.dreh(x, zz, [(r * 0.68, y), (r * 0.9, y + h * 0.75), (r * 1.02, y + h * 0.78), (r * 1.02, y + h), (r * 0.9, y + h), (r * 0.86, y + h * 0.86), (0, y + h * 0.88)],
           mat, segs=segs, genau=True, mats=[mat] * 5 + ['Erde'])
    return y + h * 0.88


def rankpflanze(t, x, y, zz, rnd, z, ranken, laenge, herunter, gr=2.4, blattmat=('Blatt', 'BlattHell'), ader='BlattAder'):
    """Efeutute: Ranken laufen über den Rand und hängen herab. herunter(a, s) -> Ort entlang der Ranke."""
    for a in ranken:
        L = laenge * rnd.uniform(0.7, 1.15)
        n = max(5, int(L / 2.6))
        P = []
        for i in range(n + 1):
            q = herunter(a, L * i / n)
            q = V(q) + V((rnd.uniform(-0.3, 0.3), 0, rnd.uniform(-0.3, 0.3)))
            if not (1 < q.x < z.B - 0.5 and 1 < q.z < z.T - 0.5) or not z.frei(q.x, q.z, q.y - 2, q.y + 2, r=2.2):
                break
            P.append(q)
        if len(P) < 3:
            continue
        t.rohr(P, 0.16, 'Stiel', n=3)
        for i in range(1, len(P)):
            aus = V((math.cos(a + (i % 2 * 2 - 1) * 0.9), rnd.uniform(-0.5, 0.1), math.sin(a + (i % 2 * 2 - 1) * 0.9)))
            g = gr * rnd.uniform(0.75, 1.1) * (1 - 0.35 * i / len(P))
            blatt(t, P[i], aus, g * 1.5, g * 0.62, blattmat[i % len(blattmat)], blattmat[(i + 1) % len(blattmat)], 'herz', 0.5, n=3, fein=False)


def pflanze_strauss(t, x, y, zz, rnd, n, L, B, form, mats, ader, steil=(0.5, 1.2), haengen=0.5, stiel=0.35, passt=None):
    """Büschel: Stiele aus der Mitte, je ein Blatt am Ende."""
    for k in range(n):
        a = k * 2.4 + rnd.uniform(-0.25, 0.25)
        hoch = steil[0] + (steil[1] - steil[0]) * (k / max(1, n - 1))
        d = V((math.cos(a), hoch, math.sin(a))).normalized()
        l = L * rnd.uniform(0.8, 1.1)
        p0, p1 = V((x, y, zz)) + V((d.x, 0, d.z)) * 0.3, V((x, y, zz)) + d * l * stiel
        if passt and not (passt(p1 + d * l * 0.9) and passt(p1 + V((d.x, 0, d.z)) * l)):
            continue
        t.rohr([p0, p1], 0.05 * L ** 0.55, 'Stiel', n=3)
        fein = L > 9
        blatt(t, p1, d, l, B * rnd.uniform(0.85, 1.1), mats[k % len(mats)], ader if fein else mats[(k + 1) % len(mats)], form, haengen, n=4, fein=fein)


def kaktus(t, x, y, zz, art, gr=1.0):
    rnd = random.Random(art + 3)
    if art == 0:      # Säule mit Arm
        H = 7 * gr
        for (px, h0, h, r) in ((0, 0, H, 1.35 * gr), (1.9 * gr, 2.6 * gr, 3.1 * gr, 0.75 * gr)):
            if px:
                schlauch(t, [(x + 0.9 * gr, y + h0 - 0.3, zz), (x + px * 0.8, y + h0 - 0.4, zz), (x + px, y + h0 + 0.5, zz)], [0.7 * gr, 0.75 * gr, 0.75 * gr], 'Kaktus', n=10)
            t.weich(t.dreh(x + px, zz, [(r * 0.85, y + h0), (r, y + h0 + h * 0.3), (r, y + h0 + h * 0.75), (r * 0.7, y + h0 + h * 0.94), (0, y + h0 + h)], 'Kaktus', segs=16, welle=(0.13, 8)))
            for k in range(8):
                a = 2 * PI * k / 8
                for j in range(4 if not px else 2):
                    q = V((x + px + math.cos(a) * r * 1.1, y + h0 + h * (0.22 + j * 0.2), zz + math.sin(a) * r * 1.1))
                    for s in (-1, 1):
                        flaeche(t, [q + OBEN * 0.08, q - OBEN * 0.08, q + V((math.cos(a + s * 0.5) * 0.7, 0.25, math.sin(a + s * 0.5) * 0.7))], 'Stachel')
        for k in range(6):
            a = k * PI / 3
            blatt(t, (x, y + H - 0.1, zz), (math.cos(a), 0.9, math.sin(a)), 1.1 * gr, 0.42 * gr, 'BlueteRosa', haengen=0.2, n=3, fein=False)
    elif art == 1:    # Kugel mit Blütenkranz
        r = 2.1 * gr
        t.weich(t.dreh(x, zz, [(r * 0.7, y), (r, y + r * 0.6), (r * 0.95, y + r * 1.05), (r * 0.55, y + r * 1.5), (0, y + r * 1.55)], 'KaktusHell', segs=20, welle=(0.1, 10)))
        for k in range(10):
            a = 2 * PI * k / 10
            for j in range(3):
                rr = r * (1.12, 1.05, 0.7)[j]
                q = V((x + math.cos(a) * rr, y + r * (0.55, 1.05, 1.42)[j], zz + math.sin(a) * rr))
                flaeche(t, [q + OBEN * 0.09, q - OBEN * 0.09, q + V((math.cos(a) * 0.8, 0.35, math.sin(a) * 0.8))], 'Stachel')
        for k in range(8):
            a = k * PI / 4
            blatt(t, (x + math.cos(a) * 0.3, y + r * 1.5, zz + math.sin(a) * 0.3), (math.cos(a), 0.7, math.sin(a)), 1.2 * gr, 0.4 * gr, 'BlueteOrange' if k % 2 else 'BlueteGelb', haengen=0.2, n=3, fein=False)
    else:             # Feigenkaktus aus flachen Gliedern
        for dx, dy, dz, r in ((0, 1.7, 0, 1.7), (-1.1, 4.2, 0.2, 1.4), (1.3, 3.9, -0.1, 1.3), (-1.9, 6.3, 0.1, 1.0), (0.4, 6.1, 0.2, 0.95)):
            t.kugel((x + dx * gr, y + dy * gr, zz + dz * gr), r * gr, 'Kaktus' if dy < 5 else 'KaktusHell', segs=12, ringe=8, skala=(0.82, 1.1, 0.36))
            for k in range(6):
                q = V((x + dx * gr + math.cos(k * 1.05) * r * 0.5 * gr, y + dy * gr + math.sin(k * 1.05) * r * 0.65 * gr, zz + dz * gr + 0.33 * r * gr))
                flaeche(t, [q + V((0.07, 0, 0)), q - V((0.07, 0, 0)), q + V((0, 0.15, 0.6))], 'Stachel')
        for dx, dy in ((-1.9, 7.35), (0.5, 7.1)):
            t.kugel((x + dx * gr, y + dy * gr, zz + 0.15 * gr), 0.42 * gr, 'BlueteMagenta', segs=8, ringe=5, skala=(1, 1.3, 1))


def orchidee(t, x, y, zz, rnd, richtung=1, mat='BlueteWeiss', lippe='BlueteMagenta', H=13):
    for k in range(6):
        a = k * PI / 3 + 0.3
        blatt(t, (x, y, zz), (math.cos(a), 0.45, math.sin(a)), 5.2, 1.15, 'BlattTief', 'Blatt', 'lanze', 0.5, n=5)
    P = [V((x + richtung * H * 0.55 * u ** 2.2, y + H * (1.1 * u - 0.28 * u ** 3), zz + 0.4 * math.sin(u * 3))) for u in [i / 9 for i in range(10)]]
    t.rohr(P, [0.2 - 0.012 * i for i in range(10)], 'Stiel', n=5)
    t.zylinder((x + 0.5, y, zz + 0.4), (x + 0.4 + richtung, y + H * 0.7, zz + 0.4), 0.09, 'EicheHell', segs=4)
    for k in range(6):
        q = P[4 + k] if k < 6 and 4 + k < 10 else P[-1]
        vorn = V((richtung * 0.3, -0.1, 1)).normalized()
        quer = vorn.cross(OBEN).normalized()
        q = q + vorn * 0.6
        gr = 1.75 - k * 0.14
        for j in range(5):
            w = PI / 2 + j * 2 * PI / 5
            blatt(t, q, quer * math.cos(w) + OBEN * math.sin(w) + vorn * 0.25, gr, gr * (0.55 if j in (1, 4) else 0.36), mat, haengen=0.05, n=3, fein=False)
        t.kugel(q + vorn * 0.35 - OBEN * 0.2, gr * 0.24, lippe, segs=7, ringe=5)


def tulpen(t, x, y, zz, rnd, n=7, H=9, mats=('BlueteRot', 'BlueteGelb', 'BlueteRosa')):
    for k in range(n):
        a, neig = k * 2.4, 0.12 + 0.3 * math.sqrt(k / n)
        d = V((math.cos(a) * neig, 1, math.sin(a) * neig))
        h = H * rnd.uniform(0.85, 1.1)
        P = [V((x, y, zz)) + V((d.x * h * u ** 1.6, h * u, d.z * h * u ** 1.6)) for u in (0, 0.35, 0.7, 1)]
        t.rohr(P, 0.17, 'Stiel', n=5)
        ax = (P[-1] - P[-2]).normalized()
        vs = t.dreh(0, 0, [(0.15, 0), (0.85, 0.5), (1.0, 1.2), (0.72, 2.1), (0.6, 2.35), (0.55, 1.9), (0, 0.7)], mats[k % len(mats)], segs=9, welle=(0.1, 3), achse=(P[-1] - ax * 0.1, ax))
        t.weich(vs)
        if k % 2 == 0:
            blatt(t, P[0] + OBEN * H * 0.25, V((math.cos(a + 1), 1.3, math.sin(a + 1))), H * 0.75, 0.8, 'BlattBlau', 'BlattHell', 'lanze', 0.35)


def bogenhanf(t, x, y, zz, rnd, n=11, H=20):
    """Sansevieria: steife, leicht verdrehte Schwerter mit gelbem Rand."""
    for k in range(n):
        a, rr = k * 2.4, 0.45 * math.sqrt(k) * 1.2
        p = V((x + math.cos(a) * rr, y, zz + math.sin(a) * rr))
        h, w, neig, dr = H * rnd.uniform(0.55, 1.05), rnd.uniform(0.9, 1.25), 0.05 + 0.05 * rr, rnd.uniform(0, PI)
        reihen = []
        for i in range(7):
            u = i / 6
            b = w * (0.75 + 0.45 * math.sin(PI * min(1, u * 1.15)) if u < 0.8 else 1.1 * (1 - u) * 5 * 0.8 + 0.02)
            q = p + V((math.cos(a) * neig * h * u * u, h * u, math.sin(a) * neig * h * u * u))
            s = V((math.cos(dr + u * 1.2), 0, math.sin(dr + u * 1.2)))
            nn = V((-s.z, 0, s.x))
            reihen.append([t.bm.verts.new(q + s * b * v + nn * b * 0.3 * v * v) for v in (-1, -0.72, 0, 0.72, 1)])
        for i in range(6):
            for j in range(4):
                t.face([reihen[i][j], reihen[i][j + 1], reihen[i + 1][j + 1], reihen[i + 1][j]], 'BlattRand' if j in (0, 3) else ('BlattTief' if i % 2 else 'Blatt'))
        t.weich([v for r in reihen for v in r])


def baue_monstera_lebendig(z, m, t):
    """Wie in raum.py, aber die Blätter als eigenes Teil, das sich wiegt und beim Vorbeifahren raschelt; dazu Moosstab und Luftwurzeln."""
    h, r, cx, cz = m['h'], min(m['b'], m['t']) / 2, m['x'], m['z']
    rnd = random.Random(21)
    th = min(24, h * 0.33)
    t.dreh(cx, cz, [(0, 0), (r * 0.62, 0), (r * 0.8, th * 0.8), (r * 0.9, th * 0.82), (r * 0.9, th), (r * 0.82, th), (r * 0.8, th - 1.5), (0, th - 1.3)],
           'Terrakotta', segs=26, mats=['Terrakotta'] * 6 + ['Erde'])
    t.dreh(cx, cz, [(r * 0.71, th * 0.4), (r * 0.735, th * 0.42), (r * 0.775, th * 0.58), (r * 0.76, th * 0.6)], 'Creme', segs=26)
    t.zylinder((cx, th - 2, cz), (cx, h * 0.72, cz), 0.9, 'Rinde', segs=8)
    ur = (cx, th - 2, cz)
    gr = [Teil(f'monstera_blatt{k}', ursprung=ur, leben=[pendel((math.cos(k * 2.1), 0, math.sin(k * 2.1)), 1.3, 4.2 + k * 0.7, k / 3),
                                                         nah('wackel', 40, achse=[math.cos(k * 2.1), 0, math.sin(k * 2.1)], winkel=4, takt=1.6, dauer=2.2)]) for k in range(1)]
    gesetzt = 0
    for i in range(60):
        if gesetzt >= 7:
            break
        a = rnd.uniform(0, 2 * PI)
        d = V((math.cos(a), 0, math.sin(a)))
        L = rnd.uniform(14, 18)
        basis = V((cx, 0, cz)) + d * rnd.uniform(4, 8) + V((0, rnd.uniform(h * 0.42, h * 0.95) - 6, 0))
        spitze = basis + d * L * 0.9
        if not all(z.frei(q.x, q.z, q.y - 6, q.y + 4, r=3.5) and 3 < q.x < z.B - 3 and 3 < q.z < z.T - 3 for q in (basis, (basis + spitze) / 2, spitze)):
            continue
        g = gr[0]
        unten = V((cx + d.x * 1.2, th - 2 + basis.y * 0.25, cz + d.z * 1.2))
        g.rohr([unten + (basis - unten) * s + V((0, math.sin(s * PI) * 3, 0)) - d * math.sin(s * PI) * 2 for s in (0, 0.25, 0.5, 0.75, 1.0)], [0.6, 0.55, 0.5, 0.45, 0.4], 'Stiel', n=6)
        blatt_monstera(g, basis, d, L, rnd.uniform(8.2, 9.6), 'Blatt' if gesetzt % 3 else 'BlattHell', haengen=0.32, n=3)
        gesetzt += 1


def baue_ficus_lebendig(z, m, t):
    """Ficus aus raum.py, das Laub als eigenes Teil, das sich sacht wiegt."""
    laub = {'FicusBlatt', 'FicusHell'}
    rohr = Teil.rohr
    Teil.rohr = lambda t_, P, r_, mat, **kw: rohr(t_, P[::2] + ([P[-1]] if len(P) % 2 == 0 else []) if r_ == 0.11 else P, r_, mat, **kw)
    try:
        baue_pflanze(z, m, t, 'ficus')
    finally:
        Teil.rohr = rohr
    k = Teil('ficus_laub', ursprung=(m['x'], m['h'] * 0.5, m['z']), leben=[pendel((0.6, 0, 0.8), 0.9, 5.0), nah('wackel', 40, achse=[1, 0, 0], winkel=2.5, takt=1.8, dauer=2)])
    baue_pflanze(z, m, k, 'ficus')
    for teil, weg in ((t, lambda n: n in laub), (k, lambda n: n not in laub)):
        raus = [f for f in teil.bm.faces if weg(teil.mats[f.material_index])]
        bmesh.ops.delete(teil.bm, geom=raus, context='FACES')
    k.bm.faces.ensure_lookup_table()        # jedes vierte Blatt weglassen (8 Flächen je Blatt), die Krone bleibt dicht genug
    bmesh.ops.delete(k.bm, geom=[f for i, f in enumerate(k.bm.faces) if (i // 8) % 4 == 3], context='FACES')


# ================================================================== Möbel mit Leben
def baue_fernseher_lebendig(z, m, t):
    """Fernseher mit Abendfilm: Meer, Insel, Segelboot. Das Bild flackert, Boot und Wolken ziehen."""
    baue_fernseher(z, m, t)
    alt = [f for f in t.bm.faces if t.mats[f.material_index] == 'Bildschirm']
    bmesh.ops.delete(t.bm, geom=alt, context='FACES')
    R = Rahmen(m, wand_richtung(z, m))
    hb, top = R.breite / 2 - 0.7, m['h'] - 0.7
    unten = m['h'] - R.breite * 9 / 16 + 0.7
    H = top - unten
    raus = V((-R.d[0], 0, -R.d[1]))
    flaeche(t, [R.p(-hb, unten, -0.2), R.p(hb, unten, -0.2), R.p(hb, top, -0.2), R.p(-hb, top, -0.2)], 'TVDunkel', raus)

    def feld(teil, pts, w, mat):
        flaeche(teil, [R.p(-hb + 2 * hb * a, unten + H * b, w) for a, b in pts], mat, raus)
    b = Teil('tv_bild', ursprung=R.p(0, unten + H / 2, -0.3), leben=[licht('fernseher', 0.62, 1.0), schein('#8fb4ff', 95, 0.2)])
    r_ = 0.012
    stufen = [('TVMeer2', r_, 0.2), ('TVMeer1', 0.2, 0.42), ('TVHimmel4', 0.42, 0.54), ('TVHimmel3', 0.54, 0.68), ('TVHimmel2', 0.68, 0.84), ('TVHimmel1', 0.84, 1 - r_)]
    for mt, y0, y1 in stufen:
        feld(b, [(r_, y0), (1 - r_, y0), (1 - r_, y1), (r_, y1)], -0.28, mt)
    feld(b, [(0.66 + 0.065 * math.cos(k * PI / 10), 0.5 + 0.065 * 16 / 9 * math.sin(k * PI / 10)) for k in range(20) if math.sin(k * PI / 10) > -0.75], -0.34, 'TVSonne')
    feld(b, [(0.05, 0.42), (0.4, 0.42), (0.34, 0.5), (0.27, 0.62), (0.21, 0.55), (0.15, 0.6), (0.1, 0.5)], -0.4, 'TVInsel')
    for k in range(4):
        feld(b, [(0.6 + k * 0.012, 0.37 - k * 0.075), (0.72 - k * 0.012, 0.37 - k * 0.075), (0.71 - k * 0.012, 0.352 - k * 0.075), (0.61 + k * 0.012, 0.352 - k * 0.075)], -0.34, 'TVHimmel4')
    q = R.p(0, unten - 260, -0.5)
    boot = Teil('tv_boot', ursprung=q, leben=[pendel((R.d[0], 0, R.d[1]), 4.6, 34)])
    feld(boot, [(0.46, 0.27), (0.56, 0.27), (0.58, 0.32), (0.44, 0.32)], -0.46, 'TVBoot')
    feld(boot, [(0.512, 0.335), (0.575, 0.335), (0.512, 0.56)], -0.46, 'TVSegel')
    feld(boot, [(0.5, 0.335), (0.45, 0.335), (0.5, 0.51)], -0.46, 'TVSegel')


def baue_kommode_lebendig(z, m, t):
    """Kommode ohne festen Plattenspieler, der steht unten in deko_kommode mit drehendem Teller."""
    baue_schrank(z, m, t, stil='kommode')


NISCHEN = [(3.5, -12, 16), (15, -40, -20), (30, 8, 30), (45, -20, 0), (60, 12, 40), (80, -38, -8)]   # (Fachboden, u von, u bis): hier stehen Schätze statt Bücher


def baue_regal_lebendig(z, m, t):
    """Bücherregal aus raum.py mit Nischen für die Deko."""
    frei_alt = z.frei
    R = Rahmen(m, wand_richtung(z, m))

    def frei_nische(x, zz, y0, y1, r=1.0):
        u = (x - R.cx) * R.a[0] + (zz - R.cz) * R.a[1]
        return not any(abs(y0 - b) < 0.6 and a - 6 < u < e for b, a, e in NISCHEN) and frei_alt(x, zz, y0, y1, r)
    z.frei = frei_nische
    try:
        baue_regal(z, m, t)
    finally:
        del z.frei


kruemel_fein, teetasse_fein = kruemel, teetasse


def kruemel(*a, **kw):
    with sparsam():
        return kruemel_fein(*a, **kw)


def teetasse(t, *a):
    dreh = Teil.dreh
    Teil.dreh = lambda t_, *b, segs=16, **kw: dreh(t_, *b, segs=min(segs, 22), **kw)
    try:
        teetasse_fein(t, *a)
    finally:
        Teil.dreh = dreh


def sparsam_gebaut(f):
    def g(z, m, t):
        with sparsam():
            f(z, m, t)
    return g


BAUPLAN[:0] = [(r'^korb', sparsam_gebaut(baue_korb)), (r'^esstisch', baue_esstisch), (r'^fensterbank', sparsam_gebaut(baue_fensterbank)), (r'^vase', sparsam_gebaut(baue_vase)), (r'^stehlampe', baue_stehlampe),
               (r'^lowboard', sparsam_gebaut(baue_lowboard)), (r'^stuhl', sparsam_gebaut(baue_stuhl)),
               (r'^monstera', baue_monstera_lebendig), (r'^ficus', baue_ficus_lebendig), (r'^fernseher', baue_fernseher_lebendig),
               (r'^kommode', sparsam_gebaut(baue_kommode_lebendig)), (r'^regal', sparsam_gebaut(baue_regal_lebendig))]


# ================================================================== Hülle: Vorhänge im Luftzug, Ausblick, Mauseloch
def ostwand_frei(z):
    """Längstes freies Stück der Ostwand (dort stehen Eisenbahn, Mauseloch und Schaukelstuhl)."""
    bel = sorted((m['z'] - m['t'] / 2, m['z'] + m['t'] / 2) for m in z.moebel if m['art'] != 'flach' and m['x'] + m['b'] / 2 > z.B - 26)
    lücken, a = [], 6
    for b0, b1 in bel + [(z.T - 6, z.T)]:
        lücken.append((a, b0))
        a = max(a, b1)
    return max(lücken, key=lambda l: l[1] - l[0])


def mausloch_z(z):
    a, b = ostwand_frei(z)
    return a + (b - a) * 0.36


MAUS_B, MAUS_H = 4.6, 7.6     # halbe Breite und Höhe des Durchbruchs
fussleiste_alt, fenster_alt, huelle_alt = fussleiste, fenster, huelle


def fussleiste(t, w, a, b, z):
    m = mausloch_z(z)
    if w == 'o' and a < m - 8 and b > m + 8:
        fussleiste_alt(t, w, a, m - MAUS_B, z)
        fussleiste_alt(t, w, m + MAUS_B, b, z)
    else:
        fussleiste_alt(t, w, a, b, z)


def fenster(t, z, x0, x1, y0, y1, d):
    fenster_alt(t, z, x0, x1, y0, y1, d)
    alt = [f for f in t.bm.faces if t.mats[f.material_index] in ('Vorhang', 'Kissen3')]
    bmesh.ops.delete(t.bm, geom=alt, context='FACES')
    ys, yu = y1 + 6, y0 + 1.5
    for k, (sx, xa, xb) in enumerate(((-1, x0 - 20, x0 + 5), (1, x1 - 5, x1 + 20))):
        v = Teil(f'vorhang_{"lr"[k]}', ursprung=((xa + xb) / 2, ys, 3.0), kante=80,
                 leben=[pendel((1, 0, 0), 0.8, 5.5 + k, k * 0.4), nah('wackel', 45, achse=[1, 0, 0], winkel=1.4, takt=0.9, dauer=3, hoehe=90)])
        n, zeilen = 40, 8
        gitter = []
        aussen, innen = (xa, xb) if sx < 0 else (xb, xa)
        for i in range(zeilen + 1):
            u = i / zeilen
            y = ys - 0.8 + (yu - ys + 0.8) * u
            raff = math.exp(-((u - 0.62) / 0.2) ** 2)             # am Raffhalter schmal, unten wieder weiter
            breit = 1 - 0.52 * raff - 0.1 * u
            zeile = []
            for j in range(n + 1):
                s = j / n
                x = aussen + (innen - aussen) * s * breit
                falte = math.sin(s * PI * 13 + 0.5 * math.sin(u * 5)) * (1.35 - 0.5 * raff) + 0.4 * math.sin(s * 9 + u * 6)
                zeile.append(v.bm.verts.new(V((x, y - (0.8 * abs(s - 0.5) if i == zeilen else 0), 4.6 + falte + 0.5 * u))))
            gitter.append(zeile)
        for i in range(zeilen):
            for j in range(n):
                v.face([gitter[i][j], gitter[i][j + 1], gitter[i + 1][j + 1], gitter[i + 1][j]], 'VorhangRand' if i == zeilen - 1 else 'Vorhang')
        v.weich([q for r in gitter for q in r])
        yr = ys - 0.8 + (yu - ys + 0.8) * 0.62
        xr = aussen + (innen - aussen) * 0.24
        v.kissen((xr, yr, 4.9), (abs(innen - aussen) * 0.25, 0.9, 2.3), 'Kissen3', e=0.7, segs=16, ringe=6)
        for j in range(7):       # Ringe an der Stange
            x = aussen + (innen - aussen) * (j + 0.5) / 7
            t.rohr([(x, ys + math.cos(a) * 0.95, 3.0 + math.sin(a) * 0.95) for a in [2 * PI * q / 7 for q in range(8)]], 0.16, 'Messing', n=3, deckel=False)
    with sparsam():
        ausblick(z, x0, x1, y0, y1)


def ausblick(z, x0, x1, y0, y1):
    """Kleines Schaubild hinter dem Fenster: Abendhimmel, Hügel, Dorf mit erleuchteten Fenstern, ziehende Wolken, Ballon, Ast mit Vogel."""
    t = Teil('ausblick', eltern='wand_n', kante=60)
    a, b, yu, yo = x0 - 9, x1 + 9, y0 - 12, min(z.H - 12.5, y1 + 2)
    tief = 17.0

    def tz(q):      # Tiefenplan, zusammengeschoben
        return -4.2 + (q + 4.2) * 0.49
    n = HIMMELSTREIFEN
    raus = V((0, 0, 1))
    hor = y0 + 12
    prof = [(hor + (yo - hor) * math.sin(PI / 2 * i / n), -4.1 - (tief - 4) * max(0.0, 1 - (i / n) ** 5) ** 0.5) for i in range(n + 1)]
    for i in range(n):      # Himmelsbogen, oben an die Wand herangezogen, damit man nie darüber hinaussieht
        (ya, za), (yb, zb) = prof[i], prof[i + 1]
        flaeche(t, [(a, ya, za), (b, ya, za), (b, yb, zb), (a, yb, zb)], 'Abend%d' % i, raus)
        for x, r in ((a, (1, 0, 0)), (b, (-1, 0, 0))):
            flaeche(t, [(x, ya, za), (x, ya, -4.1), (x, yb, -4.1), (x, yb, zb)], 'Abend%d' % i, r)
    for x, r in ((a, (1, 0, 0)), (b, (-1, 0, 0))):
        flaeche(t, [(x, yu, -tief), (x, yu, -4.1), (x, hor, -4.1), (x, hor, -tief)], 'AussenHuegel3', r)
    xm = (x0 + x1) / 2
    flaeche(t, [(xm + 30 + 7 * math.cos(k * PI / 12), hor + 15 + 7 * math.sin(k * PI / 12), -tief + 0.8) for k in range(24)], 'AussenSonne', raus)
    knoten('abendsonne', (xm + 30, hor + 15, -tief + 3), schein('#ffc070', 46, 0.45))
    rnd = random.Random(4)
    for mt, zz, y, h, p in ((m_, tz(q_), *rest) for m_, q_, *rest in (('AussenHuegel1', -27, hor + 5, 5, 0.4), ('AussenHuegel2', -24, hor + 1, 4, 2.1), ('AussenHuegel3', -19, hor - 5, 3, 4.0))):
        m = 26
        P = [(a + (b - a) * i / m, y + h * math.sin(i * 0.38 + p) + h * 0.4 * math.sin(i * 0.9 + p * 2)) for i in range(m + 1)]
        for (xa, ya), (xb, yb) in zip(P, P[1:]):
            flaeche(t, [(xa, yu, zz), (xb, yu, zz), (xb, yb, zz), (xa, ya, zz)], mt, raus)
    flaeche(t, [(a, yu, tz(-19)), (b, yu, tz(-19)), (b, yu, -4), (a, yu, -4)], 'AussenHuegel3', (0, 1, 0))
    for k in range(9):      # Dorf
        x = xm - 34 + k * 5.2 + rnd.uniform(-1, 1)
        y, hh, w = hor - 4 + rnd.uniform(-1.5, 1), rnd.uniform(2.4, 3.6), rnd.uniform(1.5, 2.2)
        t.quader(x - w, x + w, y - 3, y + hh, tz(-20.6), tz(-18.4), 'AussenHaus')
        for sg in (-1, 1):
            flaeche(t, [(x - w - 0.4, y + hh, tz(-18.2)), (x + w + 0.4, y + hh, tz(-18.2)), (x, y + hh + 2.2, tz(-18.2))], 'AussenDach', raus) if sg > 0 else None
        for dx in (-0.6, 0.6):
            t.quader(x + dx - 0.3, x + dx + 0.3, y + hh * 0.45, y + hh * 0.75, tz(-18.4), tz(-18.4) + 0.08, 'HausFenster')
    t.quader(xm - 13.4, xm - 11.8, hor - 6, hor + 6, tz(-21.6), tz(-20.4), 'AussenHaus')      # Kirchturm
    flaeche(t, [(xm - 13.9, hor + 6, tz(-20.2)), (xm - 11.3, hor + 6, tz(-20.2)), (xm - 12.6, hor + 11, tz(-20.2))], 'AussenDach', raus)
    for k in range(11):     # Bäume
        x, r = a + (b - a) * rnd.random(), rnd.uniform(2.0, 4.2)
        t.kugel((x, hor - 7 + r * 0.6, tz(-14.5 - rnd.random() * 2.5)), r, 'AussenBaum', segs=11, ringe=6, skala=(1, 1.15, 0.5))
    for k, (dx, y, gr, dauer) in enumerate(((-18, yo - 16, 1.0, 90),)):
        w = Teil(f'wolke_{k}', ursprung=(xm + dx, y - 420, tz(-25 + k)), eltern='wand_n', kante=80, leben=[pendel((0, 0, 1), 4.2, dauer, k * 0.4)])
        for px, py, r in ((-7, 0, 3), (-2.5, 1.3, 4), (3, 0.9, 3.6), (7.5, -0.2, 2.6), (0, -0.8, 3.4)):
            w.kugel((xm + dx + px * gr, y + py * gr, tz(-25 + k)), r * gr, 'AussenWolke', segs=10, ringe=6, skala=(1.25, 0.72, 0.16))
    bx, by = xm - 26, hor + 34
    ba = Teil('ballon', ursprung=(bx, by, tz(-14)), eltern='wand_n', leben=[dict(art='schweb', hub=2.2, periode=11), pendel((0, 0, 1), 3, 7)])
    ba.dreh(bx, tz(-14), [(0.7, by - 4.6), (2.4, by - 2.2), (3.6, by + 0.6), (3.2, by + 2.8), (1.6, by + 4.2), (0, by + 4.5)], 'Kissen3', segs=16,
            mats=['BlueteGelb', 'BlueteRot', 'BlueteGelb', 'BlueteRot', 'BlueteGelb'])
    ba.klotz(bx, tz(-14), 0.75, 0.75, by - 7.2, by - 6.1, 'Weide', r=0.2, n=1)
    for sx in (-1, 1):
        ba.zylinder((bx + sx * 0.6, by - 6.2, tz(-14)), (bx + sx * 0.7, by - 4.5, tz(-14)), 0.07, 'Tinte', segs=3)
    # Ast vor dem Fenster, das Laub bewegt sich im Abendwind, ein kleiner Vogel wippt
    ax, ay = x1 + 4, y0 + 50
    P = [V((ax - 34 * u, ay - 10 * u + 5 * math.sin(u * 4), tz(-8.5 - 2 * u))) for u in [i / 8 for i in range(9)]]
    ast = Teil('ast', ursprung=P[0], eltern='wand_n', leben=[pendel((0, 0, 1), 1.6, 4.6)])
    ast.rohr(P, [1.0, 0.9, 0.8, 0.68, 0.56, 0.45, 0.35, 0.25, 0.15], 'AussenAst', n=6)
    for k in range(26):
        q = P[1 + k % 8] + V((rnd.uniform(-1.5, 1.5), 0, 0))
        w = rnd.uniform(0, 2 * PI)
        blatt(ast, q, (math.cos(w), 0.6 * math.sin(w) - 0.2, 0.35 * math.sin(w * 2)), rnd.uniform(3, 4.4), 0.95, 'AussenBlatt' if k % 3 else 'BlattHell', haengen=0.25, n=3, fein=False)
    v = P[3] + OBEN * 0.5
    vo = Teil('vogel', ursprung=v, eltern='ast', leben=[pendel((0, 0, 1), 7, 1.7), nah('huepf', 90, hub=1.2, dauer=1.2, hoehe=70)])
    vo.kugel(v + OBEN * 1.25, 1.25, 'Kissen1', segs=12, ringe=8, skala=(1.3, 0.95, 0.9))
    vo.kugel(v + V((-1.25, 2.35, 0)), 0.8, 'MantelBlau', segs=10, ringe=7)
    vo.zylinder(v + V((-1.9, 2.3, 0)), v + V((-2.7, 2.2, 0)), 0.2, 'BlueteGelb', segs=5, r2=0.03)
    blatt(vo, v + V((1.1, 1.5, 0)), (1, 0.25, 0), 2.4, 0.45, 'MantelBlau', haengen=0, n=3, fein=False)
    vo.kugel(v + V((0.35, 1.5, 0.85)), 0.85, 'MantelBlau', segs=9, ringe=6, skala=(1.4, 0.7, 0.35))


def huelle(z):
    info = huelle_alt(z)
    with sparsam():
        mauseloch(z, info['waende']['o'])
    return info


def mauseloch(z, wand):
    """Durchbruch in der Ostwand mit warmem Mini-Zimmer dahinter: Streichholzschachtel-Bett, Garnrollen-Tisch, Fingerhut-Lampe, Käse."""
    m, B = mausloch_z(z), z.B
    for f in [f for f in wand.bm.faces if wand.mats[f.material_index] == 'Wand' and abs(f.calc_area()) > 1000]:
        f.normal_update()
        if abs(f.normal.x) < 0.9:
            continue
        xs = f.verts[0].co.x
        z0, z1 = min(v.co.z for v in f.verts), max(v.co.z for v in f.verts)
        y0, y1 = min(v.co.y for v in f.verts), max(v.co.y for v in f.verts)
        r = f.normal.copy()
        wand.bm.faces.remove(f)
        for a, b, c, d in ((z0, m - MAUS_B, y0, y1), (m + MAUS_B, z1, y0, y1), (m - MAUS_B, m + MAUS_B, MAUS_H, y1)):
            flaeche(wand, [(xs, c, a), (xs, c, b), (xs, d, b), (xs, d, a)], 'Wand', r)
    t = Teil('mauseloch', eltern='wand_o')
    bogen_p = [(m + MAUS_B * 0.92 * math.cos(PI * k / 14), 3.2 + (MAUS_H - 3.6) * math.sin(PI * k / 14)) for k in range(15)]
    # Blende: Rechteck bis zum Rundbogen
    for (za, ya), (zb, yb) in zip(bogen_p, bogen_p[1:]):
        flaeche(t, [(B - 0.02, ya, za), (B - 0.02, yb, zb), (B - 0.02, MAUS_H, zb), (B - 0.02, MAUS_H, za)], 'Wand', (-1, 0, 0))
        flaeche(t, [(B - 0.02, ya, za), (B - 0.02, yb, zb), (B + 4.2, yb, zb), (B + 4.2, ya, za)], 'Schwelle', (0, 3 - ya, m - za))
    for s in (-1, 1):
        zi, za = m + s * MAUS_B * 0.92, m + s * MAUS_B
        flaeche(t, [(B - 0.02, 0, zi), (B - 0.02, 0, za), (B - 0.02, MAUS_H, za), (B - 0.02, MAUS_H, zi)], 'Wand', (-1, 0, 0))
        flaeche(t, [(B - 0.02, 0, zi), (B - 0.02, 3.2, zi), (B + 4.2, 3.2, zi), (B + 4.2, 0, zi)], 'Schwelle', (0, 0, -s))
    t.rohr([(B - 0.3, 0, m + MAUS_B * 0.95)] + [(B - 0.3, y, zz) for zz, y in bogen_p] + [(B - 0.3, 0, m - MAUS_B * 0.95)], 0.5, 'EicheHell', n=6)
    # Zimmer
    x0, x1, w, h = B + 4.0, B + 17, 9.5, 9.5
    box = [((x0, 0, m - w), (x1, 0, m - w), (x1, 0, m + w), (x0, 0, m + w), 'MausBoden', (0, 1, 0)), ((x1, 0, m - w), (x1, 0, m + w), (x1, h, m + w), (x1, h, m - w), 'MausTapete', (-1, 0, 0)),
           ((x0, 0, m - w), (x1, 0, m - w), (x1, h, m - w), (x0, h, m - w), 'MausTapete', (0, 0, 1)), ((x0, 0, m + w), (x1, 0, m + w), (x1, h, m + w), (x0, h, m + w), 'MausTapete', (0, 0, -1)),
           ((x0, h, m - w), (x1, h, m - w), (x1, h, m + w), (x0, h, m + w), 'MausTapete', (0, -1, 0))]
    for *p, mt, r in box:
        flaeche(t, p, mt, r)
    t.quader(B - 0.2, x0, 0.0, 0.06, m - MAUS_B * 0.9, m + MAUS_B * 0.9, 'MausBoden')
    t.dreh(B + 8, m, [(0, 0.1), (3.0, 0.1), (3.0, 0.22), (2.2, 0.22), (2.1, 0.14), (0, 0.14)], 'Kissen4', segs=20, mats=['Kissen3', 'Kissen3', 'Kissen3', 'Creme', 'BlueteRosa'])
    # Bett aus einer Streichholzschachtel
    t.klotz(x1 - 3.6, m + 5.0, 3.0, 2.0, 0, 1.6, 'ZugBlau', r=0.1, n=0)
    t.klotz(x1 - 3.6, m + 5.0, 2.8, 1.8, 1.5, 2.2, 'Creme', r=0.5, fo=0.3, n=2)
    t.klotz(x1 - 4.4, m + 5.0, 2.0, 1.95, 1.7, 2.45, 'Patchwork1', r=0.5, fo=0.35, n=2)
    t.kissen((x1 - 1.4, 2.6, m + 5.0), (0.7, 0.4, 1.2), 'KatzeHell', segs=10, ringe=6)
    # Garnrolle als Tisch, Käse darauf; Knopf an der Wand als Bild
    t.dreh(B + 9.5, m - 3.2, [(0, 0), (1.5, 0), (1.5, 0.4), (0.9, 0.45), (0.9, 2.0), (1.5, 2.05), (1.5, 2.45), (0, 2.45)], 'EicheHell', segs=12, mats=['EicheHell', 'EicheHell', 'EicheHell', 'Wolle', 'EicheHell', 'EicheHell', 'EicheHell'])
    c = V((B + 9.5, 2.46, m - 3.2))
    for mt, pts, r in (('Kaese', ((-0.9, 1.0, -0.5), (0.9, 1.0, -0.5), (0.0, 1.0, 0.9)), (0, 1, 0)), ('Kaese', ((-0.9, 0, -0.5), (0.0, 0, 0.9), (0.0, 1.0, 0.9), (-0.9, 1.0, -0.5)), (-1, 0, 0.4)),
                       ('Kaese', ((0.9, 0, -0.5), (0.0, 0, 0.9), (0.0, 1.0, 0.9), (0.9, 1.0, -0.5)), (1, 0, 0.4)), ('Kaese', ((-0.9, 0, -0.5), (0.9, 0, -0.5), (0.9, 1.0, -0.5), (-0.9, 1.0, -0.5)), (0, 0, -1))):
        flaeche(t, [c + V(p) for p in pts], mt, r)
    t.dreh(0, 0, [(0, 0), (1.3, 0), (1.4, 0.2), (1.1, 0.35), (0, 0.25)], 'Bild2', segs=16, achse=((x1, 6.2, m - 1.0), (-1, 0, 0)))
    for dy, dz in ((0.35, 0.35), (-0.35, 0.35), (0.35, -0.35), (-0.35, -0.35)):
        t.kugel((x1 - 0.3, 6.2 + dy, m - 1.0 + dz), 0.17, 'Tinte', segs=5, ringe=3)
    t.klotz(x1 - 1.0, m - 6.6, 0.9, 2.4, 0, 5.4, 'Mahagoni', r=0.1, n=0)     # Bücherschrank
    for k in range(7):
        t.klotz(x1 - 2.0, m - 8.4 + k * 0.6, 0.3, 0.24, 3.0, 4.2 + 0.3 * (k % 3), 'Buch%d' % (k + 1), n=0)
        t.klotz(x1 - 2.0, m - 8.4 + k * 0.6, 0.3, 0.24, 0.6, 1.9 + 0.3 * (k % 2), 'Buch%d' % (8 - k), n=0)
    # Fingerhut-Lampe hängt von der Decke und schwingt
    la = Teil('mauselampe', ursprung=(B + 9.5, h, m - 1.2), eltern='wand_o', leben=[pendel((0, 0, 1), 5, 2.6), licht('flacker', 0.75, 1.0), schein('#ffb860', 19, 0.5, wie='flacker')])
    la.zylinder((B + 9.5, h, m - 1.2), (B + 9.5, h - 1.8, m - 1.2), 0.07, 'Tinte', segs=4)
    la.dreh(B + 9.5, m - 1.2, [(1.1, h - 3.3), (0.8, h - 1.9), (0.0, h - 1.7)], 'Stahl', segs=12)
    la.kugel((B + 9.5, h - 3.1, m - 1.2), 0.6, 'Birne', segs=8, ringe=5)


sichtbar_alt = sichtbar


def sichtbar(objs, namen_aus):
    """Blender-Bilder: was an einer Wand hängt, verschwindet mit ihr (im Spiel macht das zimmer.js)."""
    weg = set(namen_aus) | {n for n, o in objs.items() if o.parent and o.parent.name in namen_aus}
    sichtbar_alt(objs, weg)


erzeuge_alt = erzeuge


def erzeuge(z):
    wurzel, objs, samml = erzeuge_alt(z)
    for o in objs.values():       # der Ausblick darf im Blender-Bild die Abendsonne nicht aufhalten
        if o.name in ('ausblick', 'ast', 'ballon', 'vogel') or o.name.startswith('wolke_'):
            o.visible_shadow = o.visible_diffuse = False
    return wurzel, objs, samml


# ================================================================== Deko und Leben
def nordwand_plaetze(z):
    """Standuhr, Kamin und Hängepflanze teilen sich die freie Nordwand zwischen Tür und Fenster."""
    a = 12 + 46 + 10
    fb = z.finde('fensterbank')
    b = (fb['x'] - fb['b'] / 2 - 18) if fb else z.B * 0.6
    return a, b


def deko_kamin(z, x):
    """Offener Kamin aus hellem Stein: Glut, züngelnde Flammen, Funken; auf dem Sims Kerzen, Bilder und das Buddelschiff."""
    t = Teil('kamin', ursprung=(x, 0, 0))
    t.klotz(x, 7.4, 27, 7.2, 0, 1.3, 'Marmor', r=0.6, fo=0.4, n=2)
    for s in (-1, 1):
        t.klotz(x + s * 18, 6, 5, 6, 1.3, 28, 'Kaminstein', r=0.7, n=2)
        t.klotz(x + s * 18, 6.3, 5.6, 6.5, 1.3, 4.4, 'Kaminstein', r=0.7, fo=0.5, n=2)
        t.klotz(x + s * 18, 6.3, 5.5, 6.4, 25.4, 28, 'Kaminstein', r=0.7, fo=0.4, fu=0.6, n=2)
        t.klotz(x + s * 18, 12.1, 2.8, 0.35, 7, 23, 'Marmor', r=0.5, fo=0.2, n=2)
    t.klotz(x, 5.8, 24, 5.8, 27.5, 37, 'Kaminstein', r=0.6, n=2)
    t.klotz(x, 11.7, 12, 0.45, 29.5, 35, 'Marmor', r=0.6, fo=0.25, n=2)
    for k in range(5):      # Ährenkranz im Mittelfeld
        for s in (-1, 1):
            blatt(t, (x + s * (1.5 + k * 1.8), 31.4 + 0.25 * k, 12.5), (s, 0.5, 0.15), 2.6, 0.6, 'Gold', haengen=0.1, n=3, fein=False)
    t.kugel((x, 32.2, 12.2), 1.1, 'Gold', segs=12, ringe=6, skala=(1, 1, 0.5))
    t.klotz(x, 7.2, 27, 7.2, 37, 39.6, 'Kaminsims', r=0.8, fo=0.6, fu=0.8, n=3)
    # Feuerraum: Rückwand, Rundbogen, Rost
    t.quader(x - 13, x + 13, 1.3, 27.5, 0.05, 0.9, 'Russ')
    for s in (-1, 1):
        flaeche(t, [(x + s * 12.95, 1.3, 0.9), (x + s * 12.95, 1.3, 11.6), (x + s * 12.95, 27.5, 11.6), (x + s * 12.95, 27.5, 0.9)], 'Russ', (-s, 0, 0))
    flaeche(t, [(x - 13, 1.36, 0.9), (x + 13, 1.36, 0.9), (x + 13, 1.36, 11.8), (x - 13, 1.36, 11.8)], 'Russ', (0, 1, 0))
    B = [(x + 13 * math.cos(PI * k / 16), 20.5 + 7 * math.sin(PI * k / 16)) for k in range(17)]
    for (xa, ya), (xb, yb) in zip(B, B[1:]):
        flaeche(t, [(xa, ya, 11.7), (xb, yb, 11.7), (xb, 27.6, 11.7), (xa, 27.6, 11.7)], 'Kaminstein', (0, 0, 1))
        flaeche(t, [(xa, ya, 11.7), (xb, yb, 11.7), (xb, yb, 1), (xa, ya, 1)], 'Russ', (0, -1, 0))
    for k in range(8):
        a = -7.7 + k * 2.2
        t.rohr([(x + a, 1.4, 9.6), (x + a, 3.4, 9.6), (x + a, 3.6, 3)], 0.22, 'Kunststoff', n=5)
    t.rohr([(x - 9.5, 3.5, 9.6), (x + 9.5, 3.5, 9.6)], 0.32, 'Kunststoff', n=6)
    for (xa, za, xb, zb, y, r) in ((-8, 4.4, 8, 5.4, 4.9, 1.35), (-7, 7.8, 8.4, 7.2, 4.9, 1.25), (-6.4, 5.0, 5.6, 7.6, 7.3, 1.2)):
        a, b = V((x + xa, y, za)), V((x + xb, y + (0.8 if r == 1.2 else 0), zb))
        t.zylinder(a, b, r, 'Scheit', segs=9, r2=r * 0.92)
        t.zylinder(a - (b - a).normalized() * 0.05, a, r * 0.86, 'ScheitHell', segs=9)
        t.zylinder(b, b + (b - a).normalized() * 0.05, r * 0.8, 'ScheitHell', segs=9)
    rnd = random.Random(8)
    for k in range(9):
        t.kugel((x + rnd.uniform(-9, 9), 1.6, rnd.uniform(3, 9)), rnd.uniform(0.5, 1.1), 'Asche', segs=6, ringe=4, skala=(1, 0.5, 1))
    g = Teil('kamin_glut', ursprung=(x, 2, 6), leben=[licht('flacker', 0.35, 0.9), schein('#ff8436', 52, 0.4, wie='flacker'),
                                                        dict(art='teilchen', sorte='funken', weit=6, menge=1.2, dauer=1.6)])
    for k in range(15):
        g.kugel((x + rnd.uniform(-8.5, 8.5), rnd.uniform(1.9, 4.6), rnd.uniform(3.6, 8.8)), rnd.uniform(0.4, 0.95), 'Glut', segs=6, ringe=4)
    for j, (zz, ph) in enumerate(((5.0, 0.0), (6.6, 0.37))):
        f = Teil(f'kamin_flamme{j}', ursprung=(x, 4, zz), leben=[pendel((0, 0, 1), 5, 0.75 + 0.21 * j, ph), dict(art='puls', von=0.86, bis=1.12, periode=0.5 + 0.17 * j, phase=ph), licht('flacker', 0.6, 1.0, phase=ph)])
        for k in range(4):
            fx, H = x + (k - 1.5) * 4.0 + (j - 1) * 1.4, (8, 12.5, 11, 7)[k] * (1.0, 0.8, 1.12)[j]
            pts = [(fx + 0.8 * math.sin(u * 5 + k + j) * u, 4.6 + H * u, zz) for u in [i / 7 for i in range(8)]]
            rad = [1.5 * r for r in (0.45, 0.95, 1.05, 0.9, 0.68, 0.45, 0.22, 0.02)]
            schlauch(f, pts, rad, 'Flamme', n=6)
            schlauch(f, [(p[0], 4.7 + (p[1] - 4.6) * 0.62, zz + 0.95) for p in pts], [r * 0.55 for r in rad], 'FlammeKern', n=5)
    # Sims
    y = 39.6
    orte = [kerze(t, x - 21 + dx, y, 7 + dz, h, 1.0, m) for dx, dz, h, m in ((0, 0, 7.5, 'Wachs'), (2.8, 1.6, 5, 'WachsRot'), (2.4, -2, 9.5, 'Wachs'))]
    t.dreh(x - 19.4, 7.1, [(0, y), (3.8, y), (4.1, y + 0.4), (3.8, y + 0.3), (0, y + 0.15)], 'Messing', segs=22)
    flammen('kerzen_kamin', orte, 1.0, 0.2, 20, 0.35)
    buddelschiff(t, x + 0.5, y, 7.0)
    for dx, bb, hh, mt, dr in ((13, 6, 8, 'Bild1', 0.12), (19.5, 5, 6.5, 'Bild3', -0.15)):
        tischbild(t, x + dx, y, 6.4, bb, hh, mt, dr)
    for k in range(7):
        t.kugel((x + 10 + 0.62 * k - 2.2, y + 0.42, 11.2 + 0.25 * math.sin(k * 2)), 0.42, 'Bernstein' if k == 3 else ('Stein' if k % 2 else 'Porzellan'), segs=7, ringe=5, skala=(1, 0.8, 0.9))
    # Bild und Girlande darüber, Kaminbesteck, Holzkorb
    return t


def tischbild(t, x, y, zz, b, h, mat, dreh, rahmen='Gold'):
    """Kleiner Bilderrahmen mit Stütze, zwei Hügel und Sonne als Motiv; schaut nach +z."""
    def bau():
        for a in ((-b / 2, -b / 2 + 0.6, 0, h), (b / 2 - 0.6, b / 2, 0, h), (-b / 2, b / 2, 0, 0.6), (-b / 2, b / 2, h - 0.6, h)):
            t.klotz((a[0] + a[1]) / 2, 0, (a[1] - a[0]) / 2, 0.3, a[2], a[3], rahmen, r=0.12, fo=0.12, n=1, m=1)
        i, j = b / 2 - 0.6, h - 0.6
        flaeche(t, [(-i, 0.6, 0.1), (i, 0.6, 0.1), (i, j, 0.1), (-i, j, 0.1)], mat, (0, 0, 1))
        flaeche(t, [(-i, 0.6, 0.15), (i, 0.6, 0.15), (i, h * 0.35, 0.15), (0, h * 0.5, 0.15), (-i, h * 0.3, 0.15)], 'Bild4' if mat != 'Bild4' else 'Bild2', (0, 0, 1))
        flaeche(t, [(i * 0.4 + 0.12 * b * math.cos(k * PI / 6), h * 0.7 + 0.12 * b * math.sin(k * PI / 6), 0.18) for k in range(12)], 'Creme', (0, 0, 1))
        flaeche(t, [(-i, 0.6, -0.2), (i, 0.6, -0.2), (i, j, -0.2), (-i, j, -0.2)], 'Pappe', (0, 0, -1))
    vs = neue(t, bau)
    t.drehe(vs, (0, 0, 0), (1, 0, 0), -0.16)
    t.drehe(vs, (0, 0, 0), (0, 1, 0), dreh)
    verschiebe(vs, (x, y + 0.05, zz))
    t.zylinder((x, y, zz - h * 0.45), (x, y + h * 0.6, zz - 0.5 - h * 0.09), 0.18, 'Pappe', segs=4)


def buddelschiff(t, x, y, zz, L=13):
    """Flasche auf Holzgestell, darin ein kleines Segelschiff auf blauem Kitt."""
    r = 2.5
    for dx in (-3.4, 3.0):
        t.klotz(x + dx, zz, 0.45, 2.2, y, y + 1.5, 'Nuss', r=0.3, fo=0.2, n=2, m=1)
    ax = V((x - 6.3, y + 1.0 + r, zz))
    t.dreh(0, 0, [(0, 0), (r * 0.9, 0), (r, 0.5), (r, 7.6), (r * 0.7, 9.0), (0.85, 10.0), (0.8, 12.2), (1.0, 12.3), (1.0, 12.8), (0.0, 12.8)], 'Klarglas', segs=22, achse=(ax, (1, 0, 0)))
    t.zylinder(ax + V((12.1, 0, 0)), ax + V((13.6, 0, 0)), 0.72, 'Pappe', segs=10)
    t.kugel(ax + V((4.0, -1.45, 0)), 1.0, 'Ozean', segs=14, ringe=6, skala=(3.4, 0.75, 1.6))
    s = ax + V((3.9, -0.95, 0))
    schlauch(t, [s + V((-1.9, 0.5, 0)), s + V((-1.2, 0.25, 0)), s + V((0.6, 0.25, 0)), s + V((1.7, 0.55, 0))], [0.12, 0.5, 0.55, 0.05], 'Mahagoni', n=8)
    for dx, h in ((-0.7, 2.0), (0.4, 2.5)):
        t.zylinder(s + V((dx, 0.3, 0)), s + V((dx, 0.3 + h, 0)), 0.07, 'Nuss', segs=4)
        for k in range(2):
            y0 = 0.75 + k * h * 0.42
            blatt(t, s + V((dx + 0.05, y0 + h * 0.36, -0.6)), (0.15, -0.05, 1), 1.2, h * 0.17, 'Creme', haengen=0, n=3, fein=False)
            flaeche(t, [s + V((dx + 0.12, y0, -0.65)), s + V((dx + 0.12, y0, 0.65)), s + V((dx + 0.05, y0 + h * 0.34, 0.5)), s + V((dx + 0.05, y0 + h * 0.34, -0.5))], 'Creme', (1, 0, 0))
            flaeche(t, [s + V((dx + 0.1, y0, -0.65)), s + V((dx + 0.1, y0, 0.65)), s + V((dx + 0.03, y0 + h * 0.34, 0.5)), s + V((dx + 0.03, y0 + h * 0.34, -0.5))], 'Creme', (-1, 0, 0))


def deko_standuhr(z, x):
    """Standuhr mit schwingendem Pendel und wandernden Zeigern."""
    zz, w, d, H = 6.4, 10.0, 5.8, 97
    t = Teil('standuhr', ursprung=(x, 0, zz))
    t.klotz(x, zz, w + 1, d + 0.4, 0, 3.4, 'Mahagoni', r=0.5, fo=0.6, n=2)
    t.klotz(x, zz, w, d, 3.4, 23, 'Mahagoni', r=0.4, n=2)
    t.klotz(x, zz + d, w - 3, 0.3, 7, 19.5, 'Mahagoni', r=0.8, fo=0.25, n=3)
    t.klotz(x, zz, w + 0.7, d + 0.5, 23, 25.2, 'Mahagoni', r=0.5, fo=0.6, fu=0.6, n=2)
    w2, d2 = w - 1.6, d - 0.8
    t.quader(x - w2, x + w2, 25.2, 68, 0.6, 1.4, 'MahagoniTief')     # Kasten offen, dahinter dunkel
    for s in (-1, 1):
        t.klotz(x + s * (w2 - 1.0), zz, 1.0, d2, 25.2, 68, 'Mahagoni', r=0.3, n=2)
        t.zylinder((x + s * (w2 - 0.2), 27, zz + d2 - 0.2), (x + s * (w2 - 0.2), 66, zz + d2 - 0.2), 0.55, 'Mahagoni', segs=8)
    for y0, y1 in ((25.2, 27.6), (65.4, 68)):
        t.klotz(x, zz + d2 - 0.8, w2 - 1.0, 0.7, y0, y1, 'Mahagoni', r=0.2, n=1)
    t.klotz(x, zz, w + 0.7, d + 0.5, 68, 70, 'Mahagoni', r=0.5, fo=0.6, fu=0.6, n=2)
    t.klotz(x, zz, w - 0.4, d - 0.3, 70, 88, 'Mahagoni', r=0.4, n=2)
    for s in (-1, 1):
        t.zylinder((x + s * (w - 0.6), 70, zz + d - 0.5), (x + s * (w - 0.6), 88, zz + d - 0.5), 0.65, 'Mahagoni', segs=8)
    # Giebel mit Rundbogen und Kugel
    P = [(x - w - 0.4, 88), (x + w + 0.4, 88)] + [(x + (w + 0.4) * math.cos(PI * k / 16), 89.6 + 5.4 * math.sin(PI * k / 16)) for k in range(17)]
    t.loft([[V((a, b, 0.6)) for a, b in P], [V((a, b, zz + d + 0.3)) for a, b in P]], 'Mahagoni')
    t.kugel((x, H - 0.6, zz + d - 1), 1.1, 'Gold', segs=12, ringe=8, skala=(1, 1.3, 1))
    # Zifferblatt
    vz, my = zz + d - 0.3, 79
    t.dreh(0, 0, [(0, 0), (7.5, 0), (7.7, 0.4), (7.0, 0.7), (0, 0.35)], 'Messing', segs=32, achse=((x, my, vz), (0, 0, 1)))
    t.dreh(0, 0, [(0, 0), (6.6, 0), (0, 0.02)], 'Creme', segs=32, achse=((x, my, vz + 0.75), (0, 0, 1)))
    for k in range(12):
        a = PI / 6 * k
        for r0, r1, br in ((5.0, 6.1, 0.3 if k % 3 == 0 else 0.16),):
            c, s = math.cos(a), math.sin(a)
            flaeche(t, [(x + s * r0 - c * br, my + c * r0 + s * br, vz + 0.85), (x + s * r0 + c * br, my + c * r0 - s * br, vz + 0.85),
                        (x + s * r1 + c * br, my + c * r1 - s * br, vz + 0.85), (x + s * r1 - c * br, my + c * r1 + s * br, vz + 0.85)], 'Tinte', (0, 0, 1))
    t.dreh(0, 0, [(0, 0), (1.5, 0), (0, 0.02)], 'Bild1', segs=14, achse=((x, my - 3.1, vz + 0.8), (0, 0, 1)))
    # Zeiger auf zehn nach vier; der große läuft in zwei Minuten herum
    for name, l, br, a, tempo, off in (('uhr_stunde', 3.6, 0.42, math.radians(125), 2 * PI / 1440, 1.0), ('uhr_minute', 5.6, 0.3, math.radians(60), 2 * PI / 120, 1.15)):
        zt = Teil(name, ursprung=(x, my, vz + off), leben=[dict(art='dreh', achse=[0, 0, -1], tempo=tempo)] if tempo > 0.01 else [])
        c, s = math.cos(a), math.sin(a)
        def q(r, b):
            return (x + s * r - c * b, my + c * r + s * b, vz + off)
        flaeche(zt, [q(-1.0, -0.15), q(-1.0, 0.15), q(l * 0.6, br), q(l, 0), q(l * 0.6, -br)], 'Tinte', (0, 0, 1))
        zt.dreh(0, 0, [(0, 0), (0.42, 0), (0.3, 0.1), (0, 0.12)], 'Gold', segs=10, achse=((x, my, vz + off), (0, 0, 1)))
    p = Teil('uhr_pendel', ursprung=(x, 66, zz + 1.5), leben=[pendel((0, 0, 1), 5.5, 2.0)])
    p.zylinder((x, 66, zz + 1.5), (x, 36, zz + 1.5), 0.24, 'Messing', segs=6)
    p.dreh(0, 0, [(0, -0.6), (2.6, -0.45), (3.3, 0), (2.6, 0.45), (2.0, 0.5), (1.6, 0.75), (0, 0.8)], 'Gold', segs=24, achse=((x, 34.5, zz + 1.5), (0, 0, 1)))
    for dx in (-4.3, 4.3):      # Gewichte an Ketten
        t.zylinder((x + dx, 65.5, zz - 1.4), (x + dx, 52 + dx, zz - 1.4), 0.12, 'Messing', segs=4)
        t.zylinder((x + dx, 44 + dx, zz - 1.4), (x + dx, 52 + dx, zz - 1.4), 1.1, 'Messing', segs=12, rund=0.3)


def deko_nordwand(z, t):
    a, b = nordwand_plaetze(z)
    kx = a + (b - a) * 0.68
    deko_standuhr(z, a + 24)
    deko_kamin(z, kx)
    wn = Teil('deko_wand_n', eltern='wand_n')
    bild(wn, z, 'n', kx, 66, 40, 28, 'berge', 'Gold')
    bild(wn, z, 'n', a + 47, 62, 13, 17, 'blatt', 'EicheHell')
    bild(wn, z, 'n', a + 47, 84, 13, 13, 'boegen', 'Weiss')
    # Kaminbesteck und Holzkorb links und rechts
    sx = kx - 32
    t.dreh(sx, 6, [(0, 0), (2.6, 0), (2.8, 0.5), (1.2, 1.0), (0, 1.1)], 'Kunststoff', segs=16)
    t.zylinder((sx, 1, 6), (sx, 25, 6), 0.4, 'Kunststoff', segs=6)
    t.kugel((sx, 25.8, 6), 0.9, 'Messing', segs=10, ringe=6)
    t.rohr([(sx - 2.4, 21, 6), (sx, 22, 6), (sx + 2.4, 21, 6)], 0.3, 'Kunststoff', n=5)
    t.zylinder((sx - 2.3, 21, 6.4), (sx - 2.0, 4, 6.4), 0.24, 'Kunststoff', segs=5)
    t.klotz(sx - 2.0, 6.4, 1.3, 0.25, 2.2, 5.6, 'Kunststoff', r=0.5, n=2)
    t.zylinder((sx + 2.3, 21, 6.4), (sx + 2.0, 3, 6.4), 0.24, 'Kunststoff', segs=5)
    t.rohr([(sx + 2.0, 3, 6.4), (sx + 2.2, 2.4, 7.2), (sx + 2.2, 3.4, 7.8)], 0.22, 'Kunststoff', n=5)
    hx = kx + 36
    t.dreh(hx, 7.6, [(0, 0), (5.2, 0), (6.0, 2), (6.4, 8.6), (6.0, 9.0), (5.8, 8.2), (5.0, 1), (0, 1)], 'Weide', segs=30, welle=(0.03, 15))
    rnd = random.Random(6)
    for k, (dx, dz, y) in enumerate(((-2.6, 0, 3), (0.2, -2, 3.2), (2.8, 0.2, 3), (0, 2.2, 3.4), (-1.6, -1, 6), (1.4, 0.4, 6.2))):
        aa = V((hx + dx, y, 7.6 + dz))
        r = V((rnd.uniform(-0.25, 0.25), 1, rnd.uniform(-0.2, 0.2)))
        e = aa + r * (11 + rnd.uniform(-2, 2))
        t.zylinder(aa, e, 1.45, 'Scheit', segs=8)
        t.zylinder(e, e + r * 0.06, 1.25, 'ScheitHell', segs=8)
        t.zylinder(e + r * 0.06, e + r * 0.1, 0.6, 'Scheit', segs=6)
    # Wimpelkette quer über die Wand, weht leicht
    wk = None
    for s, (xa, xb) in enumerate(((a - 4, (a + b) / 2), ((a + b) / 2, b - 2))):
        w = wk = wk or Teil('wimpelkette', ursprung=(xb, z.H - 10, 0.6), leben=[pendel((1, 0, 0), 2.2, 4.3)])
        P = bogen((xa, z.H - 10, 0.9), (xb, z.H - 10, 0.9), 9, 24)
        w.rohr(P, 0.14, 'Schnur', n=4)
        for k in range(1, 23, 2):
            q0, q1, m = P[k], P[k + 1], (P[k] + P[k + 1]) / 2 - OBEN * 6.2
            f = ('Kissen1', 'Patchwork2', 'Kissen2', 'Patchwork4', 'TopfBlau', 'Kissen3')[(k // 2 + s) % 6]
            q0, q1 = q0 - (q1 - q0) * 0.3, q1 + (q1 - q0) * 0.3
            for dz, r in ((0.06, 1), (-0.06, -1)):
                flaeche(w, [q0 + V((0, 0, dz)), m + V((0, 0, dz + 0.6)), q1 + V((0, 0, dz))], f, (0, 0, r))
    # Hängeampel mit Efeutute am Haken
    ex, ez, ey = b - 10, 10.5, 82
    wn.rohr([(ex, ey + 27, 0), (ex, ey + 27.5, ez * 0.6), (ex, ey + 27, ez), (ex, ey + 25.6, ez + 0.4)], 0.35, 'Messing', n=6)
    h = Teil('haengeampel', ursprung=(ex, ey + 26, ez), leben=[pendel((0.5, 0, 0.86), 2.2, 4.8), nah('wackel', 34, achse=[1, 0, 0], winkel=4, takt=1.0, dauer=3, hoehe=90)])
    topf(h, ex, ey, ez, 4.6, 6.2, 'TopfWeiss', untersetzer=False, segs=22)
    h.dreh(ex, ez, [(4.05, ey + 2.6), (4.4, ey + 2.7), (4.62, ey + 3.9), (4.3, ey + 4.0)], 'TopfPetrol', segs=22)
    for k in range(4):
        w = k * PI / 2 + 0.5
        c, s = math.cos(w), math.sin(w)
        h.rohr([(ex, ey + 26, ez), (ex + c * 2.4, ey + 16, ez + s * 2.4), (ex + c * 4.9, ey + 6, ez + s * 4.9), (ex + c * 3.6, ey - 0.2, ez + s * 3.6), (ex, ey - 1.6, ez)], 0.17, 'Schnur', n=4)
    h.kugel((ex, ey - 2.0, ez), 0.7, 'Schnur', segs=8, ringe=5)
    for k in range(7):
        h.zylinder((ex + math.cos(k) * 0.3, ey - 2.2, ez + math.sin(k) * 0.3), (ex + math.cos(k) * 0.9, ey - 7, ez + math.sin(k) * 0.9), 0.13, 'Schnur', segs=4)
    rnd = random.Random(12)
    rankpflanze(h, ex, ey, ez, rnd, z, [k * 0.785 for k in range(8)], 26, lambda w, s: (ex + math.cos(w) * min(5.6, 1 + s), ey + 6 + 1.8 * math.sin(min(1, s / 5) * PI) - max(0, s - 5), ez + math.sin(w) * min(5.6, 1 + s)), gr=3.1)
    # Tür: Kranz und Fußmatte, Hausschuhe
    tx = 12 + 23
    kr = [(tx + 6 * math.cos(w), 74 + 6 * math.sin(w), 0.4) for w in [2 * PI * k / 24 for k in range(25)]]
    wn.rohr(kr, 0.55, 'Rinde', n=6, deckel=False)
    for k in range(38):
        w = 2 * PI * k / 38
        blatt(wn, (tx + 6 * math.cos(w), 74 + 6 * math.sin(w), 0.8), (-math.sin(w) + 0.7 * math.cos(w) * (-1) ** k, math.cos(w) + 0.7 * math.sin(w) * (-1) ** k, 0.45), 3.2, 0.75, 'BlattBlau' if k % 3 else 'BlattTief', haengen=0.05, n=3, fein=False)
    for w in (3.6, 4.3, 5.0, 5.5):
        for j in range(6):
            q = V((tx + 6 * math.cos(w), 74 + 6 * math.sin(w), 1.6))
            blatt(wn, q, (math.cos(j * 1.05), math.sin(j * 1.05), 0.35), 1.4, 0.6, 'BlueteOrange' if w < 5 else 'BlueteGelb', haengen=0, n=3, fein=False)
        wn.kugel(q + V((0, 0, 0.4)), 0.45, 'Schoko', segs=7, ringe=5)
    return kx


def deko_garderobe(z, t):
    """Westwand hinter der Tür: Haken mit Mantel, Schal und Hut; darunter Schirmständer und Gummistiefel."""
    lb = z.finde('lowboard')
    ende = lb['z'] - lb['t'] / 2 - 4
    zc = min(26, ende * 0.45)
    ww = Teil('deko_wand_w', eltern='wand_w')
    wandklotz(ww, z, 'w', zc - 15, zc + 15, 70, 74, 0, 1.0, 'EicheHell', r=0.4, fo=0.4, fu=0.4, n=2, m=1)
    haken = [zc - 11, zc - 1, zc + 9]
    for h in haken:
        ww.rohr([(1.0, 72, h), (2.6, 71.4, h), (3.2, 72.2, h), (3.1, 73.2, h)], 0.35, 'Messing', n=6)
        ww.kugel((3.1, 73.4, h), 0.5, 'Messing', segs=8, ringe=5)
    # Mantel: Loft mit Falten
    m = ww
    ringe = []
    for y, bz, bx in ((72.4, 1.2, 0.5), (71, 2.6, 0.9), (68, 5.2, 1.3), (62, 5.6, 1.6), (54, 5.9, 1.7), (45, 6.6, 1.9), (38, 7.2, 2.1)):
        f = (72 - y) / 34
        ringe.append([V((2.5 + bx * math.cos(w) * (1 + 0.2 * f * math.sin(w * 6)), y, haken[0] + bz * math.sin(w) * (1 + 0.05 * f * math.cos(w * 7)))) for w in [2 * PI * k / 28 for k in range(28)]])
    m.weich(m.loft(ringe[::-1], 'MantelBlau'))
    for s in (-1, 1):
        m.weich(schlauch(m, [(2.6, 69.5, haken[0] + s * 4), (3.0, 63, haken[0] + s * 6.6), (3.1, 55, haken[0] + s * 7.3), (3.3, 47, haken[0] + s * 7.4)], [1.6, 1.7, 1.55, 1.5], 'MantelBlau', n=10))
        schlauch(m, [(3.3, 48.2, haken[0] + s * 7.4), (3.3, 46.8, haken[0] + s * 7.4)], 1.75, 'Mantel', n=10)
    for k in range(4):
        m.kugel((4.35, 64 - k * 6, haken[0] + 0.4), 0.55, 'Gold', segs=8, ringe=5, skala=(0.5, 1, 1))
    s = Teil('schal', ursprung=(3.0, 73, haken[1]), leben=[pendel((1, 0, 0), 2.6, 3.4, 0.3), nah('wackel', 40, achse=[1, 0, 0], winkel=7, takt=1.1, dauer=2.4, hoehe=70)])
    for q, L in ((-1.4, 30), (1.3, 24)):
        s.klotz(3.1 + 0.2 * q, haken[1] + q, 0.45, 1.7, 73 - L, 73.2, 'Schal', r=0.4, n=2)
        for k in range(6):
            s.zylinder((3.1 + 0.2 * q, 73 - L, haken[1] + q - 1.4 + k * 0.55), (3.1 + 0.2 * q, 70.6 - L, haken[1] + q - 1.5 + k * 0.6), 0.14, 'Schal', segs=4)
    ww.dreh(0, 0, [(0, 0), (6.4, 0.2), (6.6, 0.5), (3.6, 0.8), (3.3, 1.4), (3.2, 4.2), (2.4, 5.0), (0, 4.8)], 'Pappe', segs=26, achse=((2.2, 69.6, haken[2]), (1, 0.12, 0)),
            mats=['Pappe', 'Pappe', 'Pappe', 'Kissen3', 'Pappe', 'Pappe', 'Pappe'])
    p = frei_stelle(z, 6, zc - 14, 3.6, y1=34, weit=14)
    if p:   # Schirmständer
        x, zz = p
        t.dreh(x, zz, [(0, 0), (2.8, 0), (3.2, 0.6), (2.9, 7), (3.3, 14.6), (3.0, 14.8), (2.7, 7), (2.7, 1), (0, 1)], 'TopfPetrol', segs=20)
        for k, (mt, w) in enumerate((('Kissen3', 0.4), ('ZugBlau', 2.6))):
            a = V((x + 0.7 * math.cos(w), 1.2, zz + 0.7 * math.sin(w)))
            r = V((0.09 * math.cos(w), 1, 0.09 * math.sin(w)))
            t.dreh(0, 0, [(0.1, 0), (0.7, 6), (1.25, 17), (0.35, 23), (0.2, 23.3)], mt, segs=14, welle=(0.14, 7), achse=(a, r))
            e = a + r * 23
            t.rohr([e, e + r * 5, e + r * 6.6 + V((0, 0, 0.8)), e + r * 6.7 + V((0, 0, 2.2)), e + r * 5.2 + V((0, 0, 2.8))], 0.42, 'Mahagoni', n=6)
    p = frei_stelle(z, 7, zc + 5, 5, y1=15, weit=16)
    if p:   # Gummistiefel, einer ist umgefallen
        for k, dz in enumerate((-2.6, 2.6)):
            def stiefel():
                schlauch(t, [(0, 12.5, 0), (0, 8, 0), (0.1, 4, 0), (0.9, 1.9, 0), (3.2, 1.5, 0), (5.4, 1.3, 0)], [1.75, 1.65, 1.6, 1.75, 1.6, 0.9], 'Gummi', n=12)
                schlauch(t, [(0, 12.2, 0), (0, 13, 0)], 1.95, 'Creme', n=12)
                t.klotz(2.0, 0, 3.6, 1.6, 0, 0.6, 'GummiSohle', r=1.5, n=4)
            vs = neue(t, stiefel)
            if k:
                t.drehe(vs, (0, 0, 0), (1, 0, 0), PI / 2)
                verschiebe(vs, (0, 1.75, -7))
            t.drehe(vs, (0, 0, 0), (0, 1, 0), -0.3 if k else 0.15)
            verschiebe(vs, (p[0] - 2, 0.02, p[1] + dz))
    # Wandbord über dem Fernseher mit Pflanzen, Büchern und Lichterkette
    tv = z.finde('fernseher')
    c, y = tv['z'], tv['h'] + 19
    wandklotz(ww, z, 'w', c - 44, c + 44, y, y + 1.6, 0, 10, 'Nuss', r=0.6, fo=0.4, fu=0.3, n=2, m=1)
    for dz in (-36, -12, 12, 36):
        ww.rohr([(0.4, y - 7, c + dz), (4, y - 5.5, c + dz), (7.6, y - 0.2, c + dz)], 0.45, 'Messing', n=5)
    y += 1.6
    rnd, bp = random.Random(31), None
    for k, (dz, r, h, mt) in enumerate(((-38, 4, 5.6, 'TopfRosa'), (38, 3.6, 5.4, 'TopfBlau'))):
        yy = topf(ww, 5, y, c + dz, r, h, mt)
        g = bp = bp or Teil('bord_pflanzen', ursprung=(5, yy, c), leben=[pendel((0, 0, 1), 1.8, 4.4)])
        s_ = -1 if dz < 0 else 1
        rankpflanze(g, 5, yy, c + dz, rnd, z, [s_ * v for v in (0.2, 0.9, 1.4)] + [s_ * -0.6], 24,
                    lambda w, s, cz=c + dz, yy=yy: (5 + math.cos(w) * min(6.2, s), yy + 1.6 * math.sin(min(1, s / 6) * PI) - max(0, s - 5.5), cz + math.sin(w) * min(6.6, s)), gr=2.8,
                    blattmat=('Blatt', 'BlattMuster') if k else ('BlattTief', 'BlattHell'))
        pflanze_strauss(g, 5, yy, c + dz, rnd, 7, 6.5, 1.7, 'herz', ('Blatt', 'BlattHell'), 'BlattAder')
    u = c - 26
    for k in range(9):      # Bücher, eines lehnt
        b, h = rnd.uniform(1.0, 1.9), rnd.uniform(8, 11.5)
        vs = wandklotz(ww, z, 'w', u, u + b, y, y + h, 1.5, 8.5, 'Buch%d' % (1 + (k * 3) % 8), r=0.12, n=1)
        for v0 in (0.2, 0.75):
            wandklotz(ww, z, 'w', u - 0.02, u + b + 0.02, y + h * v0, y + h * v0 + 0.35, 1.6, 8.56, 'Gold' if k % 2 else 'Creme', n=0)
        u += b + 0.06
    vs = wandklotz(ww, z, 'w', u + 0.6, u + 1.9, y, y + 10, 1.5, 8, 'Buch5', r=0.12, n=1)
    ww.drehe(vs, (0, y, u + 0.6), (1, 0, 0), -0.2)
    segelboot(ww, 5, y, c + 3)
    stundenglas(ww, 5, y, c + 14)
    globus(ww, 5, y, c + 24, 3.6, 'kleiner_globus')
    fest = Teil('deko_kabel')
    lichterkette(z, fest, 'kette_bord', bogen((9.6, y - 1.8, c - 43), (9.6, y - 1.8, c), 5, 10) + bogen((9.6, y - 1.8, c), (9.6, y - 1.8, c + 43), 5, 10)[1:], 7.2, 1)
    # Bildergalerie neben dem Fernsehboard
    e = lb['z'] + lb['t'] / 2
    for dz, yy, bb, hh, mo, ra in ((16, 66, 17, 22, 'blatt', 'Nuss'), (36, 72, 16, 16, 'ballon', 'Weiss'), (36, 51, 14, 18, 'mond', 'Gold'), (16, 43, 16, 14, 'blumen', 'EicheHell'), (54, 62, 14, 20, 'boegen', 'Nuss')):
        if e + dz + bb / 2 < z.T - 28:
            bild(ww, z, 'w', e + dz, yy, bb, hh, mo, ra)
    return fest


def segelboot(t, x, y, zz):
    t.klotz(x, zz, 0.7, 2.0, y, y + 0.8, 'Nuss', r=0.2, n=1)
    schlauch(t, [(x, y + 2.3, zz - 4.2), (x, y + 1.7, zz - 2), (x, y + 1.6, zz + 1.4), (x, y + 2.1, zz + 3.6)], [0.15, 1.0, 1.15, 0.5], 'Kissen3', n=10)
    t.zylinder((x, y + 1.5, zz), (x, y + 13, zz), 0.16, 'EicheHell', segs=5)
    for a, b, h in ((0.3, 3.6, 12.3), (-0.3, -3.8, 10.5)):
        for s in (-1, 1):
            flaeche(t, [(x + s * 0.03, y + 3.2, zz + a), (x + s * 0.03 + 0.7, y + 3.4, zz + b), (x + s * 0.03, y + h, zz + a)], 'Creme', (s, 0, 0))


def stundenglas(t, x, y, zz):
    for yy in (y, y + 6.6):
        t.dreh(x, zz, [(0, yy), (1.9, yy), (1.9, yy + 0.6), (0, yy + 0.6)], 'Mahagoni', segs=14)
    for k in range(3):
        a = k * 2 * PI / 3 + 0.4
        t.zylinder((x + 1.55 * math.cos(a), y + 0.5, zz + 1.55 * math.sin(a)), (x + 1.55 * math.cos(a), y + 6.7, zz + 1.55 * math.sin(a)), 0.16, 'Mahagoni', segs=5)
    t.dreh(x, zz, [(1.0, y + 0.6), (1.3, y + 1.5), (0.9, y + 2.7), (0.16, y + 3.6), (0.9, y + 4.5), (1.3, y + 5.7), (1.0, y + 6.6)], 'Klarglas', segs=14)
    t.dreh(x, zz, [(0, y + 0.65), (0.95, y + 0.65), (1.1, y + 1.2), (0, y + 2.1)], 'Sand', segs=10)
    t.dreh(x, zz, [(0, y + 3.7), (0.6, y + 4.3), (0.95, y + 4.9), (0, y + 4.7)], 'Sand', segs=10)


def globus(t, x, y, zz, r, name):
    """Globus im Messingbügel, dreht sich langsam."""
    t.dreh(x, zz, [(0, y), (r * 0.75, y), (r * 0.7, y + 0.4), (r * 0.2, y + 0.8), (r * 0.15, y + r * 0.45), (0, y + r * 0.45)], 'Mahagoni', segs=16)
    m = V((x, y + r * 1.5 + 0.3, zz))
    ach = V((0.0, math.cos(0.41), math.sin(0.41)))
    quer = V((0, -math.sin(0.41), math.cos(0.41)))
    t.rohr([m + (ach * math.cos(w) + quer * math.sin(w)) * r * 1.13 for w in [PI * k / 14 for k in range(15)]], 0.05 * r + 0.06, 'Messing', n=5)
    for s in (-1, 1):
        t.zylinder(m + ach * s * r * 0.95, m + ach * s * r * 1.2, 0.05 * r, 'Messing', segs=5)
    g = Teil(name, ursprung=m, leben=[dict(art='dreh', achse=list(ach), tempo=0.35)] if r > 4 else [])
    seg, ri = 22, 13
    prof = [(r * math.sin(PI * i / ri), -r * math.cos(PI * i / ri)) for i in range(ri + 1)]
    vs = g.dreh(0, 0, prof, 'Ozean', segs=seg, achse=(m, ach))
    g.weich(vs)

    def land(a, b):   # frei erfundene Kontinente
        f = math.sin(a * 2 + 0.6) * math.cos(b * 1.7) + 0.7 * math.sin(a * 3.1 + b * 2.4 + 1) + 0.35 * math.cos(a * 5 - b * 3)
        return f > 0.42
    for f in g.bm.faces:
        c = f.calc_center_median() - m
        b = math.asin(max(-1, min(1, c.normalized().dot(ach))))
        e = c - ach * c.dot(ach)
        a = math.atan2(e.dot(quer), e.x)
        f.material_index = g.mi('Schnee' if abs(b) > 1.32 else 'Land' if land(a, b) else 'Ozean')


def deko_fensterbank(z, t):
    m = z.finde('fensterbank')
    x0, x1, h = m['x'] - m['b'] / 2, m['x'] + m['b'] / 2, m['h']
    rand = m['z'] - m['t'] / 2 + 5.0
    dinge = ['kaktus0', 'windlicht', 'kaktus1', 'steine', 'kaktus2', 'orchidee', 'giess']
    n = len(dinge)
    for k, d in enumerate(dinge):
        x = x0 + 14 + (x1 - x0 - 44) * k / (n - 1)
        if not z.frei(x, rand, h, h + 14, r=3.2):
            print('    Deko: Fensterbank kein Platz für', d)
            continue
        if d.startswith('kaktus'):
            a = int(d[-1])
            g = t if a else Teil(d, ursprung=(x, h, rand), leben=[nah('wackel', 17, achse=[0.4, 0, 0.9], winkel=7, takt=3.4, dauer=1.3)])
            y = topf(g, x, h, rand, 2.5, 3.8, ('TopfGelb', 'TopfPetrol', 'TopfRosa')[a], segs=16)
            kaktus(g, x, y - 0.1, rand, a, (1.0, 1.05, 0.95)[a])
        elif d == 'windlicht':
            orte = [kerze(t, x, h + 0.3, rand, 3.0, 1.1, 'Wachs')]
            t.dreh(x, rand, [(0, h), (2.1, h), (2.3, h + 0.4), (2.3, h + 6.2), (2.15, h + 6.2), (2.1, h + 0.5), (0, h + 0.3)], 'Klarglas', segs=18)
            flammen('kerze_fenster', orte, 0.9, 0.5, 15, 0.4)
        elif d == 'steine':
            for j, (r, dx) in enumerate(((1.9, 0), (1.5, 0.15), (1.05, -0.1), (0.65, 0.05))):
                t.kugel((x + dx, h + (0.8, 2.15, 3.25, 4.05)[j], rand), r, ('Stein', 'Marmor', 'Zink', 'Terrakotta')[j], segs=12, ringe=6, skala=(1, 0.45, 0.8))
        elif d == 'orchidee':
            g = Teil('orchidee', ursprung=(x, h, rand), leben=[pendel((0, 0, 1), 1.6, 3.7), nah('wackel', 17, achse=[0, 0, 1], winkel=6, takt=2.2, dauer=1.8)])
            y = topf(g, x, h, rand, 2.6, 4.2, 'TopfWeiss', segs=18)
            orchidee(g, x, y, rand, random.Random(3), -1)
        else:
            schlauch(t, [(x - 0.2, h, rand), (x - 0.2, h + 3.6, rand)], [2.3, 1.9], 'TopfBlau', n=16)
            t.rohr([(x + 1.6, h + 0.9, rand), (x + 3.0, h + 2.4, rand), (x + 4.2, h + 4.8, rand)], [0.5, 0.38, 0.3], 'TopfBlau', n=7)
            t.rohr([(x - 1.6, h + 3.4, rand), (x - 3.2, h + 4.2, rand), (x - 3.6, h + 2.4, rand), (x - 2.2, h + 0.9, rand)], 0.28, 'TopfBlau', n=6)
    # Lichterkette im Fensterrahmen
    fest = Teil('deko_fensterkabel', eltern='wand_n')
    oy = min(z.H - 14, h + 75.5)
    ket = bogen((x0 + 5, oy - 3, 0.9), (m['x'] - 17, oy - 3, 0.9), 5, 8) + bogen((m['x'] - 17, oy - 3, 0.9), (m['x'] + 17, oy - 3, 0.9), 5, 8)[1:] + bogen((m['x'] + 17, oy - 3, 0.9), (x1 - 5, oy - 3, 0.9), 5, 8)[1:]
    lichterkette(z, fest, 'kette_fenster', ket, 6.6, 1, ('Birne', 'BirneRosa', 'Birne', 'BirneGruen'), r=0.62)
    knoten('sonnenstaub_1', (m['x'] - 25, 28, 75), dict(art='teilchen', sorte='staub', weit=44, menge=2.2, auf=1.3))


def fisch(name, bahn, tempo, phase, farbe, gr):
    P = [V(p) for p in bahn]
    n = 1 + int(phase * len(P)) % len(P)
    P = P[n:] + P[:n]
    o = P[0]
    f = Teil(name, ursprung=o, kante=70, leben=[dict(art='bahn', punkte=[[round(c, 2) for c in p] for p in P], tempo=tempo)])
    f.kugel(o, gr, farbe, segs=12, ringe=8, skala=(1.35, 0.85, 0.45))
    f.kugel(o + V((0.55 * gr, 0, 0)), gr * 0.72, 'Creme' if farbe != 'FischGelb' else 'FischOrange', segs=10, ringe=6, skala=(0.35, 1.02, 0.62))
    for s in (-1, 1):
        blatt(f, o + V((-1.1 * gr, 0, 0)), (-1, s * 0.6, 0), gr * 1.4, gr * 0.42, farbe, haengen=0, falt=0, n=3, fein=False)
        blatt(f, o + V((0.1, -0.2 * gr, s * 0.4 * gr)), (-0.7, -0.5, s), gr * 0.8, gr * 0.25, farbe, haengen=0, n=3, fein=False)
    blatt(f, o + V((0.3 * gr, 0.7 * gr, 0)), (-1, 0.45, 0), gr * 1.1, gr * 0.3, farbe, haengen=0, falt=0, n=3, fein=False)


def deko_kommode(z):
    m = z.finde('kommode')
    if not m:
        return
    t = Teil('deko_kommode', ursprung=(m['x'], m['h'], m['z']))
    h, cx, cz = m['h'], m['x'], m['z']
    # Plattenspieler mit drehendem Teller, Musiknoten steigen auf
    px = cx + 24
    t.klotz(px, cz, 10.5, 8.5, h, h + 2.4, 'Nuss', r=1.2, fo=0.5, fu=0.3, n=3)
    t.klotz(px, cz, 9.8, 7.8, h + 2.4, h + 2.5, 'Creme', r=0.9, n=3)
    tx = px - 2
    sch = Teil('plattenteller', ursprung=(tx, h + 2.5, cz), leben=[dict(art='dreh', achse=[0, 1, 0], tempo=-3.49)])
    sch.dreh(tx, cz, [(0, h + 2.5), (6.9, h + 2.5), (6.9, h + 2.8), (6.4, h + 3.0), (2.4, h + 3.0), (0, h + 3.0)], 'Vinyl', segs=32)
    for r in (3.4, 4.4, 5.4):
        sch.dreh(tx, cz, [(r, h + 3.0), (r + 0.1, h + 3.06), (r + 0.2, h + 3.0)], 'Kunststoff', segs=32)
    for w0 in (0.4, 0.4 + PI):     # Glanzstreifen, damit man die Drehung sieht
        flaeche(sch, [(tx + r * math.cos(w0 + s), h + 3.09, cz + r * math.sin(w0 + s)) for r, s in ((2.6, 0.0), (6.3, -0.07), (6.3, 0.12), (2.6, 0.12))], 'TVRahmen', OBEN)
    for k in range(6):
        w0 = k * PI / 3
        flaeche(sch, [(tx, h + 3.1, cz)] + [(tx + 2.2 * math.cos(w0 + PI / 3 * j / 3), h + 3.1, cz + 2.2 * math.sin(w0 + PI / 3 * j / 3)) for j in range(4)], ('Etikett', 'Kissen3')[k % 2], OBEN)
    sch.kugel((tx, h + 3.2, cz), 0.25, 'Messing', segs=6, ringe=4)
    a = V((px + 7.6, h + 2.5, cz + 5.0))
    t.zylinder(a, a + OBEN * 1.6, 0.9, 'Messing', segs=12)
    t.rohr([a + V((0.2, 1.7, 1.2)), a + OBEN * 1.7, (px + 6.4, h + 4.1, cz - 2.2), (px + 2.6, h + 3.6, cz - 3.8)], 0.22, 'Stahl', n=6)
    t.klotz(px + 2.4, cz - 3.9, 0.7, 0.4, h + 3.1, h + 3.8, 'Kunststoff', r=0.15, n=1, dreh=0.35)
    for dz in (-5.6, -3.8):
        t.dreh(px + 7.8, cz + dz, [(0, h + 2.5), (0.6, h + 2.5), (0.5, h + 3.1), (0, h + 3.1)], 'Messing', segs=10)
    knoten('musiknoten', (tx, h + 5, cz - 1), dict(art='teilchen', sorte='noten', weit=5, menge=1.3, auf=0.8))
    for k, mt in enumerate(('Zeitung1', 'Zeitung3', 'Buch5', 'TopfPetrol', 'Creme')):     # Platten lehnen an der Wand
        x = px + 14 + k * 0.9
        if x < cx + m['b'] / 2 - 2:
            vs = t.klotz(x, cz + 1, 0.28, 6.4, h, h + 13, mt, r=0.15, n=1)
            t.drehe(vs, (x, h, cz), (0, 0, 1), 0.12)
    # Aquarium
    ax, b, d, H = cx - 22, 13.0, 6.6, 15.5
    t.klotz(ax, cz, b + 0.6, d + 0.6, h, h + 1.0, 'Kunststoff', r=0.5, n=2)
    t.klotz(ax, cz, b - 0.2, d - 0.2, h + 1.0, h + 2.6, 'Sand', r=0.2, n=1)
    y0, y1 = h + 1.0, h + H
    for s in (-1, 1):
        flaeche(t, [(ax - b, y0, cz + s * d), (ax + b, y0, cz + s * d), (ax + b, y1, cz + s * d), (ax - b, y1, cz + s * d)], 'Klarglas', (0, 0, s))
        flaeche(t, [(ax + s * b, y0, cz - d), (ax + s * b, y0, cz + d), (ax + s * b, y1, cz + d), (ax + s * b, y1, cz - d)], 'Klarglas', (s, 0, 0))
        for sz in (-1, 1):
            t.zylinder((ax + s * b, y0, cz + sz * d), (ax + s * b, y1, cz + sz * d), 0.22, 'Kunststoff', segs=5)
    flaeche(t, [(ax - b, y1 - 1.6, cz - d), (ax + b, y1 - 1.6, cz - d), (ax + b, y1 - 1.6, cz + d), (ax - b, y1 - 1.6, cz + d)], 'Wasser', OBEN)
    flaeche(t, [(ax - b + 0.1, y0 + 1.6, cz + d - 0.2), (ax + b - 0.1, y0 + 1.6, cz + d - 0.2), (ax + b - 0.1, y1 - 1.7, cz + d - 0.2), (ax - b + 0.1, y1 - 1.7, cz + d - 0.2)], 'Ozean', (0, 0, -1))
    t.klotz(ax, cz + 1.5, b + 0.5, 4.0, y1, y1 + 1.8, 'Kunststoff', r=0.6, fo=0.5, n=2)
    li = Teil('aquarium_licht', ursprung=(ax, y1 - 4, cz - 1), leben=[licht('puls', 0.75, 1.0, 5), schein('#9fe8ff', 40, 0.22), nah('leucht', 40, von=0.8, bis=1.0, hoehe=60)])
    li.klotz(ax, cz + 1.5, b - 1.5, 3.0, y1 - 0.25, y1 - 0.05, 'Birne', r=0.3, n=1)
    rnd = random.Random(17)
    for k in range(12):
        t.kugel((ax + rnd.uniform(-b + 1.5, b - 1.5), h + 2.6, cz + rnd.uniform(-d + 1, d - 1)), rnd.uniform(0.4, 0.9), ('Stein', 'Marmor', 'TopfRosa')[k % 3], segs=7, ringe=4, skala=(1, 0.6, 1))
    for k, w in enumerate((0.2, 0.9, 1.5, 2.2, 2.9)):     # Koralle und kleine Burgruine
        t.rohr([(ax + 7.5, h + 2.4, cz + 2), (ax + 7.5 + 1.4 * math.cos(w), h + 4.6, cz + 2 - 0.4 * k % 1), (ax + 7.5 + 2.3 * math.cos(w), h + 5.4 + 1.8 * math.sin(w), cz + 2.2)], [0.5, 0.4, 0.28], 'Koralle', n=6)
    for dx, hh in ((-7.6, 4.8), (-4.2, 3.4)):
        t.dreh(ax + dx, cz + 1.8, [(0, h + 2.4), (1.3, h + 2.4), (1.15, h + 2.4 + hh), (1.45, h + 2.5 + hh), (1.45, h + 3.3 + hh), (0, h + 3.1 + hh)], 'Kaminstein', segs=10)
    t.klotz(ax - 5.9, cz + 1.8, 1.5, 0.7, h + 2.4, h + 4.6, 'Kaminstein', r=0.2, n=1)
    pf = Teil('wasserpflanzen', ursprung=(ax, h + 2.5, cz + 2), leben=[pendel((0, 0, 1), 6, 4.4)])
    for k in range(9):
        x = ax + (-10.8, -9.9, -10.3, 1.0, 2.0, 2.8, 10.4, 11.0, 0.2)[k]
        L = rnd.uniform(5.5, 10.0)
        P = [(x + 0.5 * math.sin(u * 6 + k), h + 2.4 + L * u, cz + 2.5 - (k % 3) + 0.3 * math.cos(u * 5)) for u in [i / 7 for i in range(8)]]
        pf.rohr(P, 0.1, 'Stiel', n=3)
        for i in range(1, 8):
            blatt(pf, P[i], (1 if i % 2 else -1, 0.7, 0.4 * (-1) ** (i // 2)), 1.5, 0.34, 'BlattHell' if k % 2 else 'Blatt', haengen=0.2, n=3, fein=False)
    for k, (fa, gr, rx, rz, y, tempo) in enumerate((('FischOrange', 1.15, 8.5, 2.6, 9.6, 5.0), ('FischGelb', 0.8, 7.0, 3.0, 6.4, 6.4), ('FischBlau', 0.7, 9.4, 1.8, 11.4, 8.0))):
        fisch(f'fisch_{k}', [(ax + rx * math.cos(w) + (0.8 if k == 2 else -0.5), h + y + 0.9 * math.sin(2 * w + k), cz - 1.2 + rz * math.sin(w)) for w in [2 * PI * i / 12 * (1 if k % 2 else -1) for i in range(12)]], tempo, k * 0.27, fa, gr)
    knoten('aquarium_blasen', (ax + 5.2, h + 3, cz + 0.6), dict(art='teilchen', sorte='blasen', weit=0.5, menge=1.0, groesse=0.42, dauer=0.42, auf=1.4))
    # Lavalampe zwischen beiden
    lx = cx + 1.5
    t.dreh(lx, cz + 1, [(0, h), (2.6, h), (2.7, h + 0.5), (1.6, h + 3.2), (2.1, h + 5.2), (0, h + 5.2)], 'Messing', segs=20)
    t.dreh(lx, cz + 1, [(2.0, h + 5.2), (2.5, h + 7.5), (1.35, h + 16.4)], 'LavaGlas', segs=20)
    t.dreh(lx, cz + 1, [(1.5, h + 16.2), (0.8, h + 18.6), (0, h + 18.8)], 'Messing', segs=20)
    knoten('lavalampe', (lx, h + 10, cz - 0.6), schein('#ff7a90', 26, 0.34))
    for k, (r, y, hub, per) in enumerate(((1.35, 8.8, 1.9, 9), (0.9, 12.2, 2.6, 13))):
        lv = Teil(f'lava_{k}', ursprung=(lx, h + y, cz + 1), leben=[dict(art='schweb', hub=hub, periode=per, phase=k * 0.31), dict(art='puls', von=0.85, bis=1.12, periode=per * 0.6, phase=k * 0.2)])
        lv.kugel((lx + (0.2, -0.3, 0.25)[k], h + y, cz + 1), r, 'Lava', segs=12, ringe=8, skala=(1, 1.2, 1))
    y = topf(t, cx - m['b'] / 2 + 7, h, cz + 1, 3.4, 5, 'TopfGelb')
    g = t
    pflanze_strauss(g, cx - m['b'] / 2 + 7, y, cz + 1, rnd, 15, 6.6, 1.55, 'rund', ('Blatt', 'BlattHell'), 'BlattAder', (0.35, 2.2), 0.35, 0.7)


def deko_wandteppich(z):
    """Über der Kommode: gewebter Wandbehang mit Sonnenbögen und Fransen, links und rechts kleine Bilder; Lichterkette über dem Sofa."""
    m, T = z.finde('kommode'), z.T
    ws = Teil('deko_wand_s', eltern='wand_s')
    x, yo, yu, hb = m['x'], 106, 74, 17
    P, raus = wandpunkt(z, 's')
    ws.zylinder((x - hb - 3, yo, T - 1.4), (x + hb + 3, yo, T - 1.4), 0.6, 'EicheHell', segs=8)
    ws.rohr([(x - hb, yo, T - 1.4), (x, yo + 8, T - 0.6), (x + hb, yo, T - 1.4)], 0.16, 'Schnur', n=4)
    flaeche(ws, [P(x - hb, yo, 1.2), P(x + hb, yo, 1.2), P(x + hb, yu, 1.2), P(x - hb, yu, 1.2)], 'Creme', raus)
    for k, (r, mt) in enumerate(((15.5, 'Patchwork1'), (12.6, 'Patchwork3'), (9.8, 'Patchwork2'), (7, 'Patchwork4'), (4.2, 'Kissen2'))):
        flaeche(ws, [P(x + r * math.cos(w), 82 + r * 1.25 * math.sin(w), 1.26 + 0.05 * k) for w in [PI * i / 24 for i in range(25)]], mt, raus)
    for k in range(3):
        flaeche(ws, [P(x - hb, 81.4 - k * 2.3, 1.3), P(x + hb, 81.4 - k * 2.3, 1.3), P(x + hb, 80.2 - k * 2.3, 1.3), P(x - hb, 80.2 - k * 2.3, 1.3)], ('Patchwork2', 'Patchwork1', 'Patchwork3')[k], raus)
    fr = ws
    for k in range(27):
        q = x - hb + 0.6 + k * (2 * hb - 1.2) / 26
        fr.zylinder((q, yu + 0.2, T - 1.25), (q + 0.1 * math.sin(k * 3), yu - 7 + 4 * abs(k - 13) / 13 * -1 + 3, T - 1.35), 0.24, 'Schnur', segs=4)
    for dx, mo, ra in ((-31, 'blumen', 'Nuss'), (31, 'blatt', 'Gold')):
        bild(ws, z, 's', x + dx, 86, 15, 19, mo, ra)
    le = z.finde('lehne')
    fest = Teil('deko_kabel_s', eltern='wand_s')
    xa, xb = le['x'] - le['b'] / 2 + 4, le['x'] + le['b'] / 2 + 6
    n = 4
    pts = [(xa, 108, T - 1.0)]
    for k in range(n):
        pts += bogen((xa + (xb - xa) * k / n, 108, T - 1.0), (xa + (xb - xa) * (k + 1) / n, 108, T - 1.0), 6, 8)[1:]
    lichterkette(z, fest, 'kette_sofa', pts, 7.6, 2, ('Birne', 'Birne', 'BirneRosa'), periode=5)
    # kleine Sofortbilder an Klammern
    for k in range(1, len(pts) - 1, 5):
        q = V(pts[k])
        fest.klotz(q.x, T - 1.0, 0.25, 0.35, q.y - 1.2, q.y + 0.4, 'EicheHell', r=0.1, n=1)
        flaeche(fest, [(q.x - 2.3, q.y - 6.2, T - 0.95), (q.x + 2.3, q.y - 6.2, T - 0.95), (q.x + 2.3, q.y - 0.8, T - 0.95), (q.x - 2.3, q.y - 0.8, T - 0.95)], 'Weiss', (0, 0, -1))
        flaeche(fest, [(q.x - 1.9, q.y - 4.8, T - 1.02), (q.x + 1.9, q.y - 4.8, T - 1.02), (q.x + 1.9, q.y - 1.2, T - 1.02), (q.x - 1.9, q.y - 1.2, T - 1.02)], ('Bild1', 'Bild2', 'Buch2', 'Bild3')[k % 4], (0, 0, -1))
        flaeche(fest, [(q.x - 1.9, q.y - 4.8, T - 1.08), (q.x + 1.9, q.y - 4.8, T - 1.08), (q.x + 1.9, q.y - 3.6, T - 1.08), (q.x - 0.4, q.y - 2.9, T - 1.08)], ('Bild3', 'Bild4', 'Bild1', 'Creme')[k % 4], (0, 0, -1))


def deko_regal(z):
    """Nischen und Oberseite des Bücherregals."""
    m = z.finde('regal')
    R = Rahmen(m, wand_richtung(z, m))
    t = Teil('deko_regal', ursprung=(m['x'], 0, m['z']))
    vorn = -R.tiefe / 2
    H = m['h']
    n = {b: (u0, u1) for b, u0, u1 in NISCHEN}
    rnd = random.Random(77)

    def ort(b, f, w=0.0):
        u0, u1 = n[b]
        return R.p(u0 + (u1 - u0) * f, b, w)
    # unten: Puppenstube mit Licht, direkt neben der Schnecke
    q = ort(3.5, 0.5)
    breit, tief, hh = 11.5, 6.8, 10.4
    b0 = 3.52
    R.klotz(t, sum(n[3.5]) / 2, 0, breit, tief, b0, b0 + 0.35, 'MausBoden', n=0)
    uu = sum(n[3.5]) / 2
    flaeche(t, [R.p(uu - breit, b0, tief), R.p(uu + breit, b0, tief), R.p(uu + breit, b0 + hh, tief), R.p(uu - breit, b0 + hh, tief)], 'MausTapete', (-R.d[0], 0, -R.d[1]))
    for s in (-1, 1):
        R.klotz(t, uu + s * breit, 0, 0.3, tief, b0, b0 + 1.6, 'Creme', n=0)
    R.klotz(t, uu + 1.5, 4.0, 0.25, tief - 4.0, b0, b0 + hh - 3, 'Creme', n=0)
    R.klotz(t, uu - 6, 3.5, 2.6, 2.0, b0 + 0.35, b0 + 1.6, 'Kissen3', r=0.5, fo=0.4, n=2)     # Sofa
    R.klotz(t, uu - 6, 5.6, 2.6, 0.6, b0 + 0.35, b0 + 3.2, 'Kissen3', r=0.5, fo=0.4, n=2)
    for s in (-1, 1):
        R.klotz(t, uu - 6 + s * 2.9, 3.6, 0.4, 2.2, b0 + 0.35, b0 + 2.2, 'Kissen3', r=0.35, fo=0.35, n=2)
    for (u, w, ro, hi, mt) in ((-6, -1.6, 1.3, 1.4, 'EicheHell'), (6.5, 0.6, 1.9, 2.0, 'Weiss')):
        p = R.p(uu + u, 0, w)
        t.dreh(p.x, p.z, [(0, b0 + 0.35), (0.6, b0 + 0.35), (0.2, b0 + 0.7), (0.2, b0 + hi), (ro, b0 + hi + 0.1), (ro, b0 + hi + 0.35), (0, b0 + hi + 0.35)], mt, segs=14)
    for w in (-1.9, 3.0):
        p = R.p(uu + 6.5, 0, w)
        t.dreh(p.x, p.z, [(0, b0 + 0.35), (0.6, b0 + 0.35), (0.6, b0 + 1.4), (0, b0 + 1.5)], 'ZugBlau', segs=10)
    p = R.p(uu + 6.5, b0 + 2.4, 0.6)
    t.dreh(p.x, p.z, [(0, p.y), (0.8, p.y), (0.75, p.y + 0.5), (0, p.y + 0.55)], 'BlueteRosa', segs=10)      # Torte
    t.kugel((p.x, p.y + 0.7, p.z), 0.2, 'Kissen3', segs=6, ringe=4)
    for k in range(3):
        p = R.p(uu + 9.6, b0 + 0.35, -3 + k * 1.6)
        t.kugel(p + OBEN * 0.5, 0.5, ('ZugGelb', 'ZugGruen', 'ZugBlau')[k], segs=8, ringe=5)
    for u, mt in ((-6, 'Bild2'), (5, 'Bild3')):
        flaeche(t, [R.p(uu + u + a, b0 + b_, tief - 0.12) for a, b_ in ((-1.2, 4.6), (1.2, 4.6), (1.2, 6.4), (-1.2, 6.4))], mt, (-R.d[0], 0, -R.d[1]))
    la = Teil('puppenstube_licht', ursprung=R.p(uu - 2, b0 + 6, 1.5), leben=[licht('flacker', 0.8, 1.0), schein('#ffc06a', 24, 0.42, wie='flacker')])
    for u in (-6, 6.5):
        p = R.p(uu + u, b0 + 6.6, 0.8)
        la.dreh(p.x, p.z, [(1.0, p.y), (0.4, p.y + 1.0), (0, p.y + 1.0)], 'Birne', segs=10)
        t.zylinder(p + OBEN * 0.9, p + OBEN * 3.6, 0.08, 'Tinte', segs=4)
    # Fach 15: Blechauto-Sammlung und Pokalreihe
    for k in range(3):
        p = ort(15, 0.2 + k * 0.3, vorn + 4.5)
        c = ('ZugRot', 'TopfPetrol', 'ZugGelb')[k]
        R.klotz(t, sum(((p - V((R.cx, 0, R.cz))).dot(V((R.a[0], 0, R.a[1]))),)), vorn + 4.5, 2.4, 1.3, 15.5, 16.7, c, r=0.6, fo=0.4, fu=0.2, n=3)
        u = (p - V((R.cx, 0, R.cz))).dot(V((R.a[0], 0, R.a[1])))
        R.klotz(t, u - 0.2, vorn + 4.5, 1.3, 1.1, 16.6, 17.7, 'Creme' if k != 1 else 'Klarglas', r=0.5, fo=0.4, n=3)
        for su in (-1.4, 1.4):
            for sw in (-1.3, 1.3):
                a = R.p(u + su, 15.55, vorn + 4.5 + sw - 0.2)
                t.zylinder(a, a + V((R.d[0], 0, R.d[1])) * 0.4, 0.55, 'Schwarz', segs=10)
    # Fach 30: Schneekugel und Kamera
    schneekugel(t, ort(30, 0.24, vorn + 5.2), 3.6)
    p = ort(30, 0.72, vorn + 5)
    u = (p - V((R.cx, 0, R.cz))).dot(V((R.a[0], 0, R.a[1])))
    R.klotz(t, u, vorn + 5.5, 3.6, 1.5, 30, 34.6, 'Schwarz', r=0.5, fo=0.4, n=2)
    R.klotz(t, u, vorn + 5.5, 3.62, 1.55, 33.4, 34.65, 'Stahl', r=0.5, fo=0.4, n=2)
    a = R.p(u + 0.4, 32.0, vorn + 4.0)
    t.dreh(0, 0, [(0, 0), (1.6, 0), (1.6, 1.4), (1.3, 1.5), (1.2, 0.9), (0, 0.8)], 'Kunststoff', segs=18, achse=(a, (-R.d[0], 0, -R.d[1])))
    # Fach 45: Kerzen; 60: Buddelschiff-Bruder, Muscheln; 80: Globus
    orte = [kerze(t, *(ort(45, f, vorn + 4 + w)), hk, 0.95, mk) for f, w, hk, mk in ((0.3, 0, 4.2, 'Wachs'), (0.5, 1.4, 6.4, 'WachsRot'), (0.7, 0.2, 3.0, 'Wachs'))]
    flammen('kerzen_regal', orte, 0.85, 0.8, 16, 0.4)
    globus(t, *ort(60, 0.3, vorn + 6.2), 4.6, 'globus')
    p = ort(60, 0.78, vorn + 5)
    schaf = topf(t, p.x, 60, p.z, 2.8, 4.2, 'TopfPetrol')
    pflanze_strauss(t, p.x, schaf, p.z, rnd, 9, 5.5, 1.1, 'oval', ('BlattMuster', 'BlattTief'), 'BlueteRosa', (0.4, 1.8), 0.5, 0.4)
    p = ort(80, 0.55, vorn + 5)
    for k in range(3):       # Hutschachteln
        t.dreh(p.x + 1.5, p.z, [(0, 80 + k * 3.6), (5 - k * 0.9, 80 + k * 3.6), (5 - k * 0.9, 82.4 + k * 3.6), (5.25 - k * 0.9, 82.4 + k * 3.6), (5.25 - k * 0.9, 83.6 + k * 3.6), (0, 83.6 + k * 3.6)],
               ('Patchwork2', 'Patchwork1', 'Patchwork3')[k], segs=22)
    # Obenauf: Efeutute hängt vorn herab, Koffer, Korb, Segelflugzeug-Modell, Lichterkette
    o = R.p(-34, H, vorn + 6)
    yy = topf(t, o.x, H, o.z, 4.6, 6.4, 'TopfWeiss')
    g = None
    for g_, dz0 in enumerate((-1, 1)):
        g = g or Teil('regal_ranke', ursprung=(o.x, yy, o.z), leben=[pendel((0, 0, 1), 0.8, 4.4), nah('wackel', 34, achse=[0, 0, 1], winkel=1.6, takt=1.3, dauer=2.6, hoehe=95)])
        for k in range(4):
            zz = o.z + dz0 * (1.2 + k * 2.6)
            def lauf(a, s, zz=zz, k=k):     # über die Vorderkante nach unten
                weg = o.x - (R.cx + vorn) + 1.6
                if s < weg:
                    f = s / weg
                    return (o.x - weg * f, yy + 1.0 + (H + 0.8 - yy - 1.0) * f + 1.6 * math.sin(f * PI), o.z + (zz - o.z) * f)
                return (R.cx + vorn - 1.6, H + 0.8 - (s - weg), zz + 0.6 * math.sin(s * 0.3 + k))
            rankpflanze(g, o.x, yy, o.z, rnd, z, [PI + 0.2 * k], 40 - k * 6 + g_ * 5, lauf, gr=3.0)
        pflanze_strauss(g, o.x, yy, o.z, rnd, 6, 7, 1.9, 'herz', ('Blatt', 'BlattHell'), 'BlattAder')
    R.klotz(t, -8, 1, 12, 6, H, H + 8, 'Mahagoni', r=1.2, fo=0.8, fu=0.6, n=3)       # Koffer
    for u in (-15, -1):
        R.klotz(t, u, 1, 0.9, 6.1, H, H + 8.12, 'Pappe', r=1.2, fo=0.8, fu=0.6, n=3)
        R.klotz(t, u, -5.3, 0.8, 0.4, H + 4.4, H + 6.4, 'Messing', r=0.2, n=1)
    t.rohr([R.p(-11, H + 5, -5.2), R.p(-10.6, H + 5.4, -6.4), R.p(-5.4, H + 5.4, -6.4), R.p(-5, H + 5, -5.2)], 0.4, 'Pappe', n=6)
    for k, (u, mt) in enumerate(((-9.5, 'Kissen2'), (-6, 'ZugBlau'))):
        a = R.p(u, H + 2.2, -5.06)
        t.dreh(0, 0, [(0, 0), (1.1, 0), (0, 0.03)], mt, segs=12, achse=(a, (-R.d[0], 0, -R.d[1])))
    p = R.p(15, H, 0)
    t.dreh(p.x, p.z, [(0, H), (5, H), (6, H + 6), (5.6, H + 6.3), (5.4, H + 5.6), (4.6, H + 1), (0, H + 1)], 'Weide', segs=30, welle=(0.03, 15))
    for k, mt in enumerate(('Wolle', 'Patchwork2', 'Kissen2')):
        q = (p.x + 2.4 * math.cos(k * 1.6), H + 5.6 + 0.4 * (k % 2), p.z + 2.4 * math.sin(k * 1.6))
        wollknaeuel(t, q, 2.5, mt)
    for w in (0.3, 0.6):
        t.zylinder((p.x - 1, H + 4, p.z + w * 3), (p.x - 6, H + 13, p.z + 6 * w), 0.22, 'EicheHell', segs=6)
        t.kugel((p.x - 6, H + 13, p.z + 6 * w), 0.5, 'Kissen3', segs=7, ringe=5)
    p = R.p(33, H, vorn + 7)
    t.dreh(p.x, p.z, [(0, H), (3.0, H), (3.6, H + 2), (3.8, H + 7), (2.2, H + 11), (1.6, H + 13), (2.0, H + 14), (1.5, H + 14), (0, H + 9)], 'TopfBlau', segs=22)
    t.dreh(p.x, p.z, [(3.68, H + 3.4), (3.86, H + 3.6), (3.95, H + 5.4), (3.8, H + 5.6)], 'Creme', segs=22)
    fest = Teil('deko_kabel_o')
    lichterkette(z, fest, 'kette_regal', bogen(R.p(-44, H + 0.3, vorn - 0.9), R.p(-3, H + 0.3, vorn - 0.9), 5, 10) + bogen(R.p(-3, H + 0.3, vorn - 0.9), R.p(44, H + 0.3, vorn - 0.9), 5, 10)[1:], 7.2, 1)
    # Spinne seilt sich vom Regal ab
    s = R.p(42, 66, vorn - 2.4)
    sp = Teil('spinne', ursprung=s, leben=[dict(art='schweb', hub=9, periode=16), nah('flieh', 26, hub=14, weg=[0, 0, 0], dauer=3, hoehe=80)])
    sp.zylinder(s, s + OBEN * 26, 0.04, 'Stahl', segs=3)
    sp.kugel(s, 0.75, 'Schoko', segs=9, ringe=6, skala=(1, 1.15, 1))
    sp.kugel(s - OBEN * 0.9, 0.45, 'Schoko', segs=8, ringe=5)
    for k in range(8):
        w = PI / 4 * k + 0.2
        c, si = math.cos(w), math.sin(w)
        sp.rohr([s - OBEN * 0.6, s + V((c * 1.1, 0.1, si * 1.1)), s + V((c * 1.6, -1.2, si * 1.6))], 0.08, 'Tinte', n=3)


def wollknaeuel(t, m, r, mat):
    t.kugel(m, r * 0.94, mat, segs=11, ringe=7)
    for k in range(5):
        ax = V((math.sin(k * 1.3), math.cos(k * 2.1), math.sin(k * 0.7 + 1))).normalized()
        q = ax.cross(V((0.3, 1, 0.2))).normalized()
        w = ax.cross(q)
        t.rohr([V(m) + (q * math.cos(a) + w * math.sin(a)) * r * 0.97 + ax * 0.12 * r * math.sin(a * 2) for a in [2 * PI * i / 8 for i in range(9)]], r * 0.08, mat, n=3, deckel=False)


def schneekugel(t, p, r):
    x, y, zz = p
    t.dreh(x, zz, [(0, y), (r * 0.95, y), (r, y + 0.4), (r * 0.8, y + 1.6), (0, y + 1.6)], 'Mahagoni', segs=20)
    m = V((x, y + 1.3 + r, zz))
    t.kugel(m, r, 'Klarglas', segs=20, ringe=12)
    t.kugel(m - OBEN * r * 0.62, r * 0.78, 'Schnee', segs=14, ringe=6, skala=(1, 0.4, 1))
    for dx, dz, h in ((-1.2, 0.2, 2.2), (0.9, -0.9, 1.7), (1.3, 0.9, 1.4)):
        for k in range(3):
            t.dreh(x + dx, zz + dz, [(0, m.y - 1.5 + h * k * 0.27), (h * (0.34 - 0.08 * k), m.y - 1.5 + h * k * 0.27), (0, m.y - 1.5 + h * (k * 0.27 + 0.5))], 'Tanne', segs=8)
    t.klotz(x - 0.1, zz + 0.1, 0.65, 0.65, m.y - 1.5, m.y - 0.4, 'Kissen3', n=0)
    t.dreh(x - 0.1, zz + 0.1, [(1.15, m.y - 0.45), (0, m.y + 0.6)], 'Schnee', segs=4, phase=PI / 4)
    knoten('schneekugel', (m.x, m.y - 1.2, m.z), dict(art='teilchen', sorte='funkeln', weit=r * 0.6, menge=1.6, groesse=0.4, auf=1.6, farbe='#ffffff'), schein('#cfe6ff', r * 5, 0.25))


def deko_eisenbahn(z):
    """Modelleisenbahn an der Ostwand: fährt am Mauseloch vorbei, die Mäuse haben einen Bahnsteig."""
    a, b = ostwand_frei(z)
    m = mausloch_z(z)
    ro, L = 8.0, 21.0
    xr = z.B - 5.2
    xl = xr - 2 * ro
    zt, zb = m - L / 2, m + L / 2
    xc = (xl + xr) / 2
    if not all(z.frei(xl + 0.5, q, 0, 5, r=2.6) for q in range(int(zt - ro), int(zb + ro) + 1, 2)):
        print('    Deko: Eisenbahn zu nah an der Strecke')
    z.kram.append((xc, zt, ro + 4.5)); z.kram.append((xc, m, ro + 4.5)); z.kram.append((xc, zb, ro + 4.5))
    t = Teil('eisenbahn', ursprung=(xc, 0, m))
    P = []
    for k in range(6):
        P.append((xr, zb - L * k / 6))
    for k in range(10):
        w = PI * k / 10
        P.append((xc + ro * math.cos(w), zt - ro * math.sin(w)))
    for k in range(6):
        P.append((xl, zt + L * k / 6))
    for k in range(10):
        w = PI + PI * k / 10
        P.append((xc + ro * math.cos(w), zb - ro * math.sin(w)))
    # Filzboden
    N = len(P)
    ring = [V((xc + (p[0] - xc) * 1.27, 0.12, m + (p[1] - m) * 1.12)) for p in P]
    flaeche(t, ring, 'Filz', OBEN)
    for k in range(N):
        q0, q1, vor = V((P[k][0], 0, P[k][1])), V((P[(k + 1) % N][0], 0, P[(k + 1) % N][1])), V((P[k - 1][0], 0, P[k - 1][1]))
        r = (q1 - vor).normalized()
        s = V((-r.z, 0, r.x))
        for f in (0.0, 0.5):
            c = q0 + (q1 - q0) * f
            t.klotz(c.x, c.z, 0.38, 1.5, 0.1, 0.42, 'Schwelle', n=0, dreh=math.atan2(r.z, r.x), unten=False)
    for sg in (-1, 1):
        rail = []
        for k in range(N + 1):
            p, vo, na = P[k % N], P[(k - 1) % N], P[(k + 1) % N]
            r = V((na[0] - vo[0], 0, na[1] - vo[1])).normalized()
            rail.append((p[0] - r.z * sg * 0.85, 0.52, p[1] + r.x * sg * 0.85))
        t.rohr(rail, 0.17, 'Stahl', n=4, deckel=False)
    bahn = [[round(p[0], 2), 0.66, round(p[1], 2)] for p in P]
    umfang = 2 * L + 2 * PI * ro
    farben = ('ZugRot', 'ZugGelb', 'ZugGruen', 'ZugBlau')
    for w in range(3):
        # Startpunkt der Bahn versetzt, damit die Wagen hintereinander bleiben: phase in leben.js
        o = V((bahn[0][0], 0.66, bahn[0][2]))
        leben = [dict(art='bahn', punkte=bahn, tempo=9.0, phase=round((1 - w * 5.3 / umfang) % 1, 4))]
        if w == 0:
            leben.append(dict(art='teilchen', sorte='dampf', menge=1.2, weit=0.5, groesse=0.75, dauer=0.6))
        g = Teil(('lok', 'wagen_1', 'wagen_2', 'wagen_3')[w], ursprung=o, leben=leben)
        g.klotz(o.x, o.z, 2.3, 1.05, o.y + 0.55, o.y + 1.0, 'Kunststoff', r=0.2, n=1)
        for sx in (-1.4, 0.0, 1.4) if w == 0 else (-1.3, 1.3):
            for sz in (-1, 1):
                g.zylinder((o.x + sx, o.y + 0.5, o.z + sz * 0.72), (o.x + sx, o.y + 0.5, o.z + sz * 1.08), 0.52, 'Gold' if w == 0 else 'Schwarz', segs=10)
        if w == 0:
            g.zylinder((o.x - 0.7, o.y + 1.9, o.z), (o.x + 2.3, o.y + 1.9, o.z), 0.95, 'ZugRot', segs=14, rund=0.2)
            for sx in (0.2, 1.4):
                g.zylinder((o.x + sx, o.y + 1.9, o.z), (o.x + sx + 0.2, o.y + 1.9, o.z), 1.0, 'Gold', segs=14)
            g.dreh(o.x + 1.6, o.z, [(0.3, o.y + 2.7), (0.32, o.y + 3.5), (0.55, o.y + 4.1), (0.4, o.y + 4.15), (0, o.y + 3.8)], 'Schwarz', segs=10)
            g.kugel((o.x + 0.5, o.y + 2.9, o.z), 0.36, 'Gold', segs=8, ringe=5)
            g.klotz(o.x - 1.4, o.z, 0.95, 1.05, o.y + 1.0, o.y + 3.2, 'ZugRot', r=0.2, n=1)
            g.klotz(o.x - 1.4, o.z, 0.5, 1.12, o.y + 2.1, o.y + 2.9, 'HausFenster', n=0)
            g.klotz(o.x - 1.4, o.z, 1.2, 1.3, o.y + 3.2, o.y + 3.5, 'Schwarz', r=0.3, fo=0.15, n=2)
            g.zylinder((o.x + 2.3, o.y + 2.0, o.z), (o.x + 2.5, o.y + 2.0, o.z), 0.35, 'Birne', segs=8)
        else:
            f = farben[w]
            g.klotz(o.x, o.z, 2.15, 1.1, o.y + 1.0, o.y + 1.3, f, r=0.2, n=1)
            for sz in (-1, 1):
                g.klotz(o.x, o.z + sz * 1.0, 2.15, 0.12, o.y + 1.2, o.y + 2.2, f, r=0.05, n=1)
            for sx in (-1, 1):
                g.klotz(o.x + sx * 2.05, o.z, 0.12, 1.1, o.y + 1.2, o.y + 2.2, f, r=0.05, n=1)
            if w == 1:       # Ladung: Käse, Kekskrümel, Blaubeeren
                g.klotz(o.x, o.z, 1.5, 0.7, o.y + 1.3, o.y + 2.9, 'Kaese', r=0.3, fo=0.2, n=2)
                for q in ((0.5, 0.71), (-0.7, 0.71), (0.1, -0.71)):
                    g.kugel((o.x + q[0], o.y + 2.45, o.z + q[1]), 0.22, 'Orange', segs=6, ringe=4, skala=(1, 1, 0.3))
            else:
                rn = random.Random(w)
                for k in range(9):
                    c = (o.x + rn.uniform(-1.5, 1.5), o.y + 1.9 + rn.uniform(0, 0.7), o.z + rn.uniform(-0.55, 0.55))
                    if w == 2:
                        broesel(g, c[0], c[1] - 0.4, c[2], 0.55, 'Keks', rn)
                    else:
                        g.kugel(c, 0.5, 'Buch7', segs=8, ringe=5)
        g.zylinder((o.x - 2.7, o.y + 0.75, o.z), (o.x - 2.2, o.y + 0.75, o.z), 0.14, 'Schwarz', segs=4)
    # Bahnsteig am Mauseloch: Eisstiele, Fadenrolle, Laternen aus Zahnstochern
    for s in (-1, 1):
        t.klotz(z.B - 1.75, m + s * 8.4, 0.95, 3.2, 0.1, 1.0, 'EicheHell', r=0.9, fo=0.15, n=3, m=1)
        for k in range(2):
            q = V((z.B - 1.6, 1.0, m + s * (7 + k * 3.4)))
            t.zylinder(q, q + OBEN * 4.2, 0.13, 'EicheHell', segs=5)
            t.dreh(q.x, q.z, [(0.7, q.y + 4.2), (0, q.y + 5.0)], 'Stahl', segs=8)
    lt = Teil('bahnsteig_laternen', ursprung=(z.B - 1.6, 5, m), leben=[licht('puls', 0.55, 1.0, 3.2), nah('leucht', 26, von=0.55, bis=1.0), schein('#ffd080', 22, 0.28)])
    for s in (-1, 1):
        for k in range(2):
            lt.kugel((z.B - 1.6, 5.1, m + s * (7 + k * 3.4)), 0.42, 'Birne', segs=8, ringe=5)
    t.klotz(z.B - 1.8, m + 9.0, 0.5, 0.9, 1.0, 1.9, 'Pappe', n=0, dreh=0.2)      # Mäusegepäck
    t.klotz(z.B - 1.8, m - 8.6, 0.5, 0.8, 1.0, 1.7, 'Mahagoni', r=0.1, n=1, dreh=-0.2)
    # Dorf im Inneren: Häuser aus Streichholzschachteln, Teich, Bäume, Schranke mit Blinklicht
    hl = t
    rnd = random.Random(15)
    for dx, dz, w, d, h, f, dr in ((-2.8, -11, 1.5, 1.9, 2.6, 'Creme', 0.2), (2.0, -9.4, 1.4, 1.6, 2.2, 'Patchwork1', -0.3), (2.2, 9.5, 1.6, 2.0, 2.8, 'Patchwork3', 0.1), (-2.4, 11.4, 1.3, 1.5, 2.1, 'Patchwork2', -0.2), (2.6, -2.4, 1.2, 1.4, 2.0, 'Creme', 0)):
        x, zz = xc + dx, m + dz
        t.klotz(x, zz, w, d, 0.1, h, f, r=0.05, n=0, dreh=dr)
        c, s = math.cos(dr), math.sin(dr)
        def q(u, y, v):
            return V((x + u * c - v * s, y, zz + u * s + v * c))
        for sg in (-1, 1):
            flaeche(t, [q(sg * (w + 0.4), h - 0.25, -d - 0.3), q(sg * (w + 0.4), h - 0.25, d + 0.3), q(0, h + w * 0.95, d + 0.3), q(0, h + w * 0.95, -d - 0.3)], 'Kissen3' if dz > 0 else 'Buch7', (sg * c, 1, sg * s))
            flaeche(t, [q(-w, h - 0.02, sg * d), q(w, h - 0.02, sg * d), q(0, h + w * 0.85, sg * d)], f, (-sg * s, 0, sg * c))
            for v in (-0.5, 0.5):
                a_ = [q(sg * (w + 0.06), h * y, v * d + e) for y, e in ((0.38, -0.3), (0.38, 0.3), (0.72, 0.3), (0.72, -0.3))]
                flaeche(hl, a_, 'HausFenster', (sg * c, 0, sg * s))
        t.klotz(*(lambda p: (p.x, p.z))(q(w * 0.4, 0, d * 0.4)), 0.25, 0.25, h, h + w * 1.1, 'Terrakotta', n=0)
    flaeche(t, [(xc - 1.6 + 2.5 * math.cos(w) * (1 + 0.15 * math.sin(3 * w)), 0.2, m + 4.2 + 2.2 * math.sin(w)) for w in [2 * PI * k / 20 for k in range(20)]], 'FilzTeich', OBEN)
    for k in range(11):
        w = rnd.uniform(0, 2 * PI)
        x, zz = xc + rnd.uniform(-4.4, 4.4), m + rnd.choice((-1, 1)) * rnd.uniform(0.5, 13)
        if any(abs(x - xc - hx) < 2.4 and abs(zz - m - hz) < 2.7 for hx, hz in ((-2.8, -11), (2.0, -9.4), (2.2, 9.5), (-2.4, 11.4), (2.6, -2.4))) or math.hypot(x - xc + 1.6, zz - m - 4.2) < 3.2:
            continue
        h = rnd.uniform(1.8, 3.2)
        t.zylinder((x, 0.1, zz), (x, h * 0.4, zz), 0.18, 'Rinde', segs=5)
        if k % 2:
            for j in range(3):
                t.dreh(x, zz, [(0, h * (0.3 + 0.25 * j)), (h * (0.36 - 0.08 * j), h * (0.3 + 0.25 * j)), (0, h * (0.75 + 0.25 * j))], 'Tanne', segs=8)
        else:
            t.kugel((x, h * 0.75, zz), h * 0.38, 'BlattHell' if k % 4 else 'Land', segs=8, ringe=6)
    sx, sz = xl - 1.6, m - 1
    t.zylinder((sx, 0, sz), (sx, 3.6, sz), 0.16, 'Creme', segs=5)
    bl_ = t
    bl_.kugel((sx, 3.9, sz), 0.55, 'WarnRot', segs=9, ringe=6)
    return m


def deko_schaukelstuhl(z):
    """Schaukelstuhl neben der Eisenbahn, wippt um den Mittelpunkt seiner Kufen; Flickendecke, Kissen, daneben Tee und Bücher."""
    a, b = ostwand_frei(z)
    p = frei_stelle(z, z.B - 13.5, b - 24, 12.2, y1=60, weit=16)
    if not p:
        return
    x, zz = p
    R0 = 46.0
    s = Teil('schaukelstuhl', ursprung=(x, R0, zz), leben=[pendel((1, 0, 0), 3.4, 3.8), nah('wackel', 26, achse=[1, 0, 0], winkel=3, takt=0.6, dauer=3.2, hoehe=80)])
    holz, bx = 'Buche', 8.4
    for sg in (-1, 1):
        s.rohr([(x + sg * bx, R0 - (R0 - 0.75) * math.cos(w), zz + (R0 - 0.75) * math.sin(w)) for w in [(-0.36 + 0.72 * k / 12) for k in range(13)]], 0.72, holz, n=8)
        def y(d):
            return R0 - (R0 - 0.75) * math.cos(math.asin(d / R0))
        s.zylinder((x + sg * bx, y(-8), zz - 8), (x + sg * 7.8, 25, zz - 7.4), 0.7, holz, segs=8)          # vorn: −z
        s.zylinder((x + sg * bx, y(8), zz + 8), (x + sg * 7.4, 18, zz + 7.0), 0.7, holz, segs=8)
        s.rohr([(x + sg * 7.4, 18, zz + 7), (x + sg * 7.2, 32, zz + 9.5), (x + sg * 6.8, 46, zz + 12.6)], [0.75, 0.7, 0.6], holz, n=8)
        s.rohr([(x + sg * 7.8, 25.2, zz - 9), (x + sg * 8.3, 26.0, zz - 3), (x + sg * 7.6, 25.6, zz + 8)], [1.0, 0.85, 0.7], holz, n=8)
    for zz_, y_ in ((-7.7, 9), (7.4, 9), (-7.5, 15), (7.2, 15)):
        s.zylinder((x - 8, y_, zz + zz_), (x + 8, y_, zz + zz_), 0.45, holz, segs=6)
    vs = s.klotz(x, zz, 8.8, 8.8, 17.2, 18.8, holz, r=2.2, fo=0.6, fu=0.4, n=4)
    s.klotz(x, zz - 0.6, 7.6, 7.6, 18.8, 21.0, 'Kissen4', r=2.6, fo=1.1, fu=0.7, n=4, wulst=0.2)
    s.klotz(x, zz + 12.4, 7.6, 0.6, 42.5, 47.5, holz, r=0.5, fo=1.2, fu=0.4, n=2, m=2)
    for k in range(6):
        dx = -5.4 + k * 2.16
        s.rohr([(x + dx, 18.6, zz + 7.6), (x + dx * 1.05, 31, zz + 10.2), (x + dx * 1.05, 43, zz + 12.4)], 0.38, holz, n=6)
    # Flickendecke hängt über Lehne und Sitz
    farb = ('Patchwork1', 'Patchwork2', 'Patchwork3', 'Patchwork4')
    prof = [(35, 11.8), (40, 12.8), (46, 13.8), (48.6, 12.9), (47, 11.2), (41, 10.4), (34, 8.6), (28, 7.2), (22.5, 5.0)]
    gx = [x - 5.4 + 1.8 * k for k in range(6)]
    g = [[s.bm.verts.new(V((q + 0.15 * math.sin(j), yy + 0.0, zz + zzz + 0.18 * math.sin(k * 2 + j)))) for k, q in enumerate(gx)] for j, (yy, zzz) in enumerate(prof)]
    for j in range(len(prof) - 1):
        for k in range(5):
            f = s.face([g[j][k], g[j][k + 1], g[j + 1][k + 1], g[j + 1][k]], farb[(j * 2 + k + j // 2) % 4] + 'D')
    s.weich([v for r in g for v in r])
    return x, zz


for _k in range(1, 5):
    MAT[f'Patchwork{_k}D'] = dict(MAT[f'Patchwork{_k}'], d=True)


def katze(t_name, x, y, zz, dreh=0.0):
    """Eingerollte schlafende Katze, ohne Gesichtszüge: Rumpf als Schnecke, Kopf auf den Pfoten, Ohren; der Schwanz ist ein eigenes Teil."""
    k = Teil(t_name, ursprung=(x, y, zz), kante=80, leben=[dict(art='puls', von=0.985, bis=1.022, periode=3.6)])

    def welt(px, py, pz):
        c, s = math.cos(dreh), math.sin(dreh)
        return V((x + px * c - pz * s, y + py, zz + px * s + pz * c))
    n, P, r = 26, [], []
    for i in range(n + 1):
        u = i / n
        w = -0.5 + u * 4.5
        rad = 4.9 - 0.3 * u
        P.append(welt(math.cos(w) * rad, 3.7 - 0.5 * u, math.sin(w) * rad))
        kappe = lambda q: math.sqrt(max(0.03, 1 - max(0, 1 - q) ** 2))      # beide Enden rund
        r.append(4.15 * kappe(u / 0.17) * kappe((1 - u) / 0.2) * (1 - 0.13 * math.exp(-((u - 0.45) / 0.14) ** 2)) * (0.86 + 0.14 * u))
    schlauch(k, P, r, 'Katze', n=16, ringmat=lambda i, j: 'KatzeStreif' if i % 4 == 1 and 2 < i < 23 and 1 < (j % 16) < 9 else 'Katze')
    k.kugel(P[-5], 4.5, 'Katze', segs=16, ringe=10, skala=(1.02, 0.93, 1.02))      # Schenkel, davor die Hinterpfote
    pf = (P[-1] - P[-5]).normalized()
    k.kugel(V((P[-1].x + pf.x * 0.9, y + 0.9, P[-1].z + pf.z * 0.9)), 1.15, 'KatzeHell', segs=10, ringe=6, skala=(1.3, 0.8, 1.1))
    # Kopf mit Ohren, Schnauze nur als helle Rundung
    kp = welt(-0.4, 3.9, -4.4)
    kop = welt(1.7, 3.6, -5.6)
    k.kugel(kop, 2.9, 'Katze', segs=16, ringe=11, skala=(1.08, 0.88, 1))
    v = (welt(3, 0, -1.2) - welt(0, 0, 0)).normalized()
    q = V((-v.z, 0, v.x))
    k.kugel(kop + v * 2.0 - OBEN * 0.75, 1.25, 'KatzeHell', segs=12, ringe=8, skala=(1, 0.75, 1.05))
    k.kugel(kop + v * 3.1 - OBEN * 0.45, 0.3, 'KatzeRosa', segs=7, ringe=5)
    for s in (-1, 1):
        o = kop + OBEN * 1.7 + q * s * 1.65 - v * 0.3
        sp = o + OBEN * 1.9 + q * s * 0.6
        a, b, c = o + v * 0.75 - q * s * 0.95, o + v * 0.35 + q * s * 1.05 - OBEN * 0.5, o - v * 0.9
        for tri, mt in (((a, b, sp), 'KatzeStreif'), ((b, c, sp), 'Katze'), ((c, a, sp), 'Katze')):
            m_ = sum(tri, V((0, 0, 0))) / 3
            flaeche(k, tri, mt, m_ - (o + OBEN * 0.5))
        flaeche(k, [a * 0.8 + b * 0.05 + sp * 0.15 + v * 0.1, b * 0.8 + a * 0.05 + sp * 0.15 + v * 0.1, sp * 0.8 + a * 0.1 + b * 0.1 + v * 0.1], 'KatzeRosa', v + q * s * 0.2)
    for s in (-1, 1):     # Pfoten unter dem Kinn
        f = kop + v * (2.2 - 0.5 * s) + q * s * 1.1
        k.kugel(V((f.x, y + 0.85, f.z)), 1.05, 'KatzeHell', segs=10, ringe=6, skala=(1.25, 0.8, 1.1))
    # Schwanz schmiegt sich außen um den Körper; die Spitze zuckt
    S = []
    for i in range(15):
        u = i / 14
        w = -2.75 + u * 2.5
        rr = 9.1 + 0.5 * math.sin(u * 3) - 3.4 * max(0, 1 - u * 5)       # Wurzel steckt im Rumpf
        S.append(welt(math.cos(w) * rr, 1.3 + 0.3 * u, math.sin(w) * rr))
    schlauch(k, S[:10], [1.35] * 8 + [1.3, 1.25], 'Katze', n=10, ringmat=lambda i, j: 'KatzeStreif' if i % 3 == 2 and i < 7 else 'Katze')
    k.kugel(S[9], 1.27, 'Katze', segs=12, ringe=8)
    d = (S[10] - S[8]).normalized()
    qq = V((-d.z, 0, d.x))
    sp = Teil(t_name + '_schwanz', ursprung=S[9], kante=80, leben=[pendel((0, 1, 0), 9, 2.7), nah('wackel', 40, achse=[0, 1, 0], winkel=20, takt=2.6, dauer=1.8), nah('wackel', 40, achse=[qq.x, 0, qq.z], winkel=-10, takt=1.3, dauer=1.8)])
    schlauch(sp, [S[9] - (S[10] - S[9]) * 0.4] + S[9:], [0.55, 1.18, 1.2, 1.15, 1.05, 0.9, 0.4], 'Katze', n=10, ringmat=lambda i, j: 'KatzeHell' if i > 3 else 'Katze')
    sp.kugel(S[-1], 0.55, 'KatzeHell', segs=8, ringe=5)


def spielkegel(t, x, y, zz, h, mat):
    r = h * 0.3
    t.dreh(x, zz, [(r * 1.05, y), (r * 0.95, y + h * 0.14), (r * 0.42, y + h * 0.6), (r * 0.66, y + h * 0.74), (r * 0.5, y + h * 0.93), (0, y + h)], mat, segs=8)


def deko_zuschauer(z, t):
    """Halma-Kegel als Publikum auf Bücherstufen, dahinter Fähnchen; sie hüpfen, wenn ein Auto kommt."""
    farben = ('Kissen3', 'ZugBlau', 'ZugGelb', 'ZugGruen', 'Creme', 'Buch5')
    plaetze = [('couchtischoval', 0.04, 0.3), ('couchtischoval', 0.44, 0.62), ('stuhlbeinkart', 0.1, 0.36), ('fernsehabend', 0.8, 1.0), ('esstischberg', 0.0, 0.14)]
    for g, (sid, von, bis) in enumerate(plaetze):
        p = am_rand(z, sid, von, bis, 3.4, hoch=7)
        if not p:
            continue
        x, zz, w = p
        c, s = math.cos(w), math.sin(w)       # (c, s) zeigt zur Fahrbahn
        y0 = bodenhoehe(z, x, zz)

        def q(v, u):
            return x + c * v - s * u, zz + s * v + c * u
        for st, (v, hh, mt) in enumerate(((1.0, 0.9, 'Buch%d' % (1 + g)), (-1.2, 1.9, 'Buch%d' % (8 - g)))):
            a = q(v, 0)
            t.klotz(a[0], a[1], 1.1, 3.3, y0, y0 + hh, mt, r=0.15, fo=0.1, n=1, m=1, dreh=w)
            t.klotz(a[0], a[1], 1.0, 3.36, y0 + 0.2, y0 + hh - 0.2, 'Papier', n=0, dreh=w)
        gr = Teil(f'zuschauer_{g}', ursprung=(x, 1, zz), leben=[nah('huepf', 15, hub=1.3, dauer=0.9), nah('wackel', 15, achse=[round(c, 2), 0, round(s, 2)], winkel=6, takt=3.5, dauer=1.6)])
        gr2 = gr
        for st, (v, hh) in enumerate(((1.0, 0.9), (-1.2, 1.9))):
            for k in range(3):
                a = q(v, (k - 1) * 2.1 + st * 0.3)
                spielkegel(gr, a[0], y0 + hh, a[1], 2.1 + 0.25 * ((k + st) % 2), farben[(k + st * 2 + g) % 6])
        for k, u in enumerate((-3.0, 0.4, 3.0)):
            a = V((q(-2.6, u)[0], y0, q(-2.6, u)[1]))
            gr2.zylinder(a, a + OBEN * 6.4, 0.11, 'EicheHell', segs=5)
            r = V((-s, 0, c))
            f = [a + OBEN * 6.2, a + OBEN * 4.4, a + OBEN * 5.2 + r * 2.8]
            for e in (0.03, -0.03):
                flaeche(gr2, [q_ + V((c, 0, s)) * e for q_ in f], farben[(k + g) % 4], V((c, 0, s)) * e)


def deko_esstisch(z, t):
    m = z.finde('esstisch')
    h = m['h']
    hb, ht = m['b'] / 2, m['t'] / 2
    belegt = []

    def platz(r, hoch, dx, dz):
        best = None
        for i in range(int(-hb + r + 1), int(hb - r)):
            for j in range(int(-ht + r + 1), int(ht - r)):
                x, zz = m['x'] + i, m['z'] + j
                if any(math.hypot(x - a, zz - b) < r + c for a, b, c in belegt) or not z.frei(x, zz, h, h + hoch, r=r + 0.3):
                    continue
                w = math.hypot(i - dx * hb, j - dz * ht)
                if best is None or w < best[0]:
                    best = (w, x, zz)
        if not best:
            print('    Deko: Esstisch kein Platz', r)
            return None
        belegt.append((best[1], best[2], r))
        return best[1:]
    rnd = random.Random(51)
    p = platz(4.0, 18, -0.62, -0.1)
    if p:       # Krug mit Tulpen
        x, zz = p
        t.dreh(x, zz, [(0, h + 0.13), (2.2, h + 0.13), (3.2, h + 2.4), (3.0, h + 5), (2.0, h + 7.4), (2.4, h + 8.6), (2.1, h + 8.6), (0, h + 6.6)], 'TopfBlau', segs=22)
        t.dreh(x, zz, [(3.2, h + 2.2), (3.36, h + 2.4), (3.26, h + 3.7), (3.1, h + 3.8)], 'Creme', segs=22)
        g = Teil('tulpen', ursprung=(x, h + 7, zz), leben=[pendel((0.6, 0, 0.8), 1.8, 4.1), nah('wackel', 24, achse=[1, 0, 0], winkel=6, takt=1.8, dauer=2)])
        tulpen(g, x, h + 7, zz, rnd, 8, 10)
        for k in range(3):      # abgefallene Blütenblätter
            a = k * 2 + 0.7
            blatt(t, (x + 5 * math.cos(a), h + 0.16, zz + 4.6 * math.sin(a)), (1, 0.12, k - 1), 1.7, 0.7, ('BlueteRot', 'BlueteGelb', 'BlueteRosa')[k], haengen=0.05, n=3, fein=False)
    p = platz(4.6, 12, -0.68, 0.62)
    if p:       # dreiarmiger Leuchter
        x, zz = p
        t.dreh(x, zz, [(0, h), (2.6, h), (2.4, h + 0.5), (0.6, h + 1.1), (0.45, h + 5), (0.8, h + 5.4), (0, h + 6)], 'Messing', segs=16)
        orte = []
        for k, (dx, dz, hy) in enumerate(((-3.2, 0, 5.6), (3.2, 0, 5.6), (0, 0, 6.8))):
            if dx:
                t.rohr([(x, h + 3.4, zz), (x + dx * 0.55, h + 3.0, zz), (x + dx, h + 4.2, zz), (x + dx, h + hy, zz)], 0.3, 'Messing', n=6)
            t.dreh(x + dx, zz, [(0, h + hy - 0.4), (0.9, h + hy), (1.0, h + hy + 0.5), (0, h + hy + 0.3)], 'Messing', segs=12)
            orte.append(kerze(t, x + dx, h + hy + 0.3, zz, 4.2, 0.6, 'Wachs'))
        flammen('kerzen_esstisch', orte, 0.85, 0.35, 22, 0.42)
    p = platz(5.6, 6, -0.7, -0.72)
    if p:       # Kuchen auf dem Ständer, ein Stück fehlt
        x, zz = p
        t.dreh(x, zz, [(0, h), (2.4, h), (0.7, h + 0.8), (0.6, h + 1.7), (5.0, h + 2.1), (5.2, h + 2.5), (0, h + 2.4)], 'Porzellan', segs=26)
        n = 20
        for y0, y1, mt in ((2.4, 3.4, 'Keks'), (3.4, 3.8, 'BlueteRosa'), (3.8, 4.8, 'Keks'), (4.8, 5.3, 'Creme')):
            w = [0.5 + 5.4 * k / n for k in range(n + 1)]
            u = [V((x, h + y0, zz))] + [V((x + 3.9 * math.cos(a), h + y0, zz + 3.9 * math.sin(a))) for a in w]
            o = [V((q.x, h + y1, q.z)) for q in u]
            t.loft([u, o], mt)
        for k in range(8):
            a = 0.8 + 4.9 * k / 7
            t.kugel((x + 3.0 * math.cos(a), h + 5.7, zz + 3.0 * math.sin(a)), 0.55, 'Apfel', segs=8, ringe=6)
    p = platz(6.2, 2, 0.75, 0.55)
    if p:       # Puzzle, halb fertig
        x, zz = p
        for i in range(6):
            for j in range(5):
                if rnd.random() < 0.25 + 0.1 * (i + j - 6):
                    continue
                t.klotz(x - 4.6 + i * 1.8, zz - 3.6 + j * 1.8, 0.86, 0.86, h, h + 0.22, ('Bild1', 'Bild2', 'Buch2', 'Bild3', 'Land')[min(4, (j + (i % 2)) % 5)], r=0.25, n=1)
        for k in range(7):
            a = rnd.uniform(0, 2 * PI)
            t.klotz(x + 5.8 * math.cos(a), zz + 5.6 * math.sin(a), 0.86, 0.86, h, h + 0.22, ('Bild1', 'Buch2', 'Bild3')[k % 3], r=0.25, n=1, dreh=a)
    p = platz(3.4, 5, 0.85, -0.7)
    if p:
        becher(t, p[0], h, p[1], 'TopfPetrol')


def deko_pendelleuchte(z):
    m = z.finde('esstisch')
    x, zz, H = m['x'], m['z'], z.H
    y = 84
    t = Teil('pendelleuchte', ursprung=(x, H, zz), leben=[pendel((0.8, 0, 0.6), 1.3, 4.9)])
    t.dreh(x, zz, [(0, H - 1.6), (2.6, H - 1.4), (3.0, H - 0.1), (0, H - 0.1)], 'Messing', segs=16)
    t.zylinder((x, y + 15, zz), (x, H - 1.2, zz), 0.25, 'Kabel', segs=5)
    t.dreh(x, zz, [(12.2, y), (12.5, y + 0.6), (11, y + 6), (6.4, y + 12), (1.6, y + 14.6), (1.4, y + 15.4), (0, y + 15.4)], 'Weide', segs=36, welle=(0.018, 18))
    t.dreh(x, zz, [(11.9, y + 0.2), (10.4, y + 6), (6.0, y + 11.6), (0, y + 14)], 'SchirmInnen', segs=24)
    t.kugel((x, y + 4.5, zz), 2.3, 'Birne', segs=14, ringe=9)
    knoten('pendelleuchte_schein', (x, y + 2, zz), schein('#ffc980', 44, 0.38))


MAT['SchirmInnen'] = dict(f='#ffe2b0', r=0.8, e=('#ffcc80', 1.0), d=True)


def schachfigur(t, x, y, zz, art, mat, segs=6):
    prof = {'bauer': [(0, 0), (0.72, 0), (0.7, 0.35), (0.34, 0.7), (0.27, 1.35), (0.46, 1.45), (0.2, 1.6), (0.42, 1.95), (0.3, 2.3), (0, 2.4)],
            'turm': [(0, 0), (0.85, 0), (0.8, 0.45), (0.5, 0.8), (0.46, 2.0), (0.72, 2.2), (0.72, 2.9), (0.45, 2.9), (0.45, 2.6), (0, 2.6)],
            'laeufer': [(0, 0), (0.85, 0), (0.8, 0.45), (0.42, 0.9), (0.3, 2.2), (0.58, 2.35), (0.3, 2.55), (0.5, 3.0), (0.3, 3.5), (0, 3.75)],
            'koenig': [(0, 0), (0.95, 0), (0.9, 0.5), (0.5, 0.95), (0.36, 2.7), (0.72, 2.9), (0.4, 3.1), (0.68, 3.9), (0.3, 4.1), (0, 4.15)]}[art]
    t.dreh(x, zz, [(r, y + v) for r, v in prof], mat, segs=segs)
    if art == 'koenig':
        t.klotz(x, zz, 0.12, 0.12, y + 4.1, y + 4.9, mat, n=0)
        t.klotz(x, zz, 0.36, 0.12, y + 4.4, y + 4.62, mat, n=0)


def deko_teppich(z, t):
    """Auf dem Teppich: Schachpartie, Wollknäuel, Popcorn, Platten und Kopfhörer, Buch mit Lesebrille."""
    tp, ses, pf = z.finde('teppich'), z.finde('sessel'), z.finde('pouf')
    h = tp['h'] + 0.02
    innen = lambda r: (lambda x, zz: abs(x - tp['x']) < tp['b'] / 2 - r - 1 and abs(zz - tp['z']) < tp['t'] / 2 - r - 1)
    p = frei_stelle(z, ses['x'] - 18, ses['z'] + ses['t'] / 2 + 15, 11.0, y1=8, weit=26, wo=innen(9.5))
    if p:
        x, zz = p
        t.klotz(x, zz, 9.6, 9.6, h, h + 1.0, 'Nuss', r=0.4, fo=0.25, n=2)
        for i in range(8):
            for j in range(8):
                flaeche(t, [(x - 8.4 + 2.1 * (i + a), h + 1.05, zz - 8.4 + 2.1 * (j + b)) for a, b in ((0, 0), (1, 0), (1, 1), (0, 1))], 'EicheHell' if (i + j) % 2 else 'Schoko', OBEN)
        f = lambda i, j: (x - 7.35 + 2.1 * i, zz - 7.35 + 2.1 * j)
        for i, j, a in ((0, 0, 'turm'), (4, 0, 'koenig'), (5, 0, 'laeufer'), (1, 1, 'bauer'), (2, 1, 'bauer'), (4, 3, 'bauer'), (6, 1, 'bauer'), (7, 1, 'bauer')):
            schachfigur(t, f(i, j)[0], h + 1.05, f(i, j)[1], a, 'Mahagoni')
        for i, j, a in ((7, 7, 'turm'), (4, 7, 'koenig'), (2, 7, 'laeufer'), (0, 6, 'bauer'), (1, 6, 'bauer'), (3, 4, 'bauer'), (5, 6, 'bauer'), (6, 5, 'bauer')):
            schachfigur(t, f(i, j)[0], h + 1.05, f(i, j)[1], a, 'Creme')
        q = f(5, 3)
        sf = Teil('schach_laeufer', ursprung=(q[0], h + 1.05, q[1]), leben=[nah('huepf', 34, hub=2.6, dauer=1.3)])
        schachfigur(sf, q[0], h + 1.05, q[1], 'laeufer', 'Creme')
        vs = neue(t, lambda: schachfigur(t, 0, 0, 0, 'bauer', 'Creme'))         # geschlagene Figuren neben dem Brett
        t.drehe(vs, (0, 0, 0), (0, 0, 1), PI / 2)
        verschiebe(vs, (x + 12.2, h + 0.7, zz - 3))
        schachfigur(t, x - 11, h, zz + 4, 'bauer', 'Mahagoni')
        schachfigur(t, x - 11.2, h, zz + 6.4, 'turm', 'Mahagoni')
    p = frei_stelle(z, pf['x'] + 5, pf['z'] + pf['t'] / 2 + 14, 5.0, y1=9, weit=28, wo=innen(5))
    if p:       # Popcornschüssel, drei Körner springen
        x, zz = p
        t.dreh(x, zz, [(0, h), (2.6, h), (3.4, h + 1.2), (4.8, h + 4.6), (4.5, h + 4.7), (3.0, h + 1.4), (0, h + 1.0)], 'Kissen3', segs=24, mats=['Kissen3', 'Kissen3', 'Kissen3', 'Creme', 'Creme', 'Creme'])
        rnd = random.Random(3)
        def korn(t, a, b, c, g=1.0):
            for k in range(2):
                t.kugel((a + rnd.uniform(-0.35, 0.35) * g, b + rnd.uniform(-0.2, 0.25) * g, c + rnd.uniform(-0.35, 0.35) * g), 0.5 * g, 'Creme' if k else 'BlueteGelb', segs=6, ringe=4)
        for k in range(18):
            r_, a = 3.7 * math.sqrt(k / 18), k * 2.4
            korn(t, x + r_ * math.cos(a), h + 4.6 - 0.09 * r_ * r_ + 0.9, zz + r_ * math.sin(a))
        for k in range(7):
            a, r_ = k * 2.4, rnd.uniform(5.6, 9)
            if z.frei(x + r_ * math.cos(a), zz + r_ * math.sin(a), 0, 2, r=1):
                korn(t, x + r_ * math.cos(a), h + 0.4, zz + r_ * math.sin(a), 0.9)
        po = Teil('popcorn', ursprung=(x, h + 5, zz), leben=[nah('huepf', 26, hub=3.2, dauer=1.1)])
        for k in range(3):
            korn(po, x + 1.6 * math.cos(k * 2.1), h + 5.7, zz + 1.6 * math.sin(k * 2.1))
    # Wollknäuel: rollt ein Stück weg, wenn ein Auto kommt, und wieder zurück
    p = frei_stelle(z, pf['x'] + pf['b'] / 2 + 9, pf['z'] - 20, 5.0, y1=7, weit=26, wo=innen(8))
    if p:
        x, zz = p
        weg = 7.0 if innen(4)(x + 9, zz) and z.frei(x + 7, zz, 0, 6, r=3) else -7.0
        r = 2.7
        k = Teil('wollknaeuel', ursprung=(x, h + r, zz), leben=[nah('flieh', 34, hub=0, weg=[weg, 0, 0], dauer=4), nah('dreh', 34, achse=[0, 0, 1], winkel=-360 if weg > 0 else 360, dauer=4)])
        wollknaeuel(k, (x, h + r, zz), r, 'Wolle')
        rnd = random.Random(42)
        pts, a, q = [], 2.0, V((x, h + 0.12, zz + 0.5))
        for i in range(46):
            pts.append(q.copy())
            a += rnd.uniform(-0.55, 0.62)
            n = q + V((math.cos(a), 0, math.sin(a))) * 1.7
            if not innen(1)(n.x, n.z) or not z.frei_moebel(n.x, n.z, 1.2) or not z.frei(n.x, n.z, 0, 2, r=0.6):
                a += 1.3
                continue
            q = n
        t.rohr(pts, 0.14, 'Wolle', n=4)
    p = frei_stelle(z, tp['x'] - 10, tp['z'] - 38, 6.4, y1=4, weit=34, wo=innen(6.5))
    if p:       # Schallplatten und Kopfhörer
        x, zz = p
        for k, (mt, dx, dz, dr) in enumerate((('TopfPetrol', 0, 0, 0.1), ('Kissen2', 1.2, -0.8, 0.45))):
            t.klotz(x + dx, zz + dz, 5.4, 5.4, h + 0.3 * k, h + 0.3 * k + 0.28, mt, r=0.1, n=1, dreh=dr)
        flaeche(t, [(x + 1.2 + 3 * math.cos(w), h + 0.62, zz - 0.8 + 3 * math.sin(w)) for w in [2 * PI * k / 20 for k in range(20)]], 'Bild2', OBEN)
        flaeche(t, [(x + 1.2 + 1.5 * math.cos(w), h + 0.66, zz - 0.8 + 1.5 * math.sin(w)) for w in [2 * PI * k / 16 for k in range(16)]], 'Bild4', OBEN)
        m_ = V((x - 0.5, h + 0.7, zz + 1.0))
        t.rohr([m_ + V((3.0 * math.cos(w), 0.5, 3.4 * math.sin(w))) for w in [PI * k / 12 for k in range(13)]], 0.34, 'Kunststoff', n=6)
        for s in (-1, 1):
            t.kissen(m_ + V((s * 3.0, 0.7, -0.6)), (0.75, 1.0, 1.4), 'Kissen1', e=0.7, segs=12, ringe=7)
        t.rohr([m_ + V((3.2, 0.1, -1.8)), m_ + V((5.2, -0.4, -3)), m_ + V((6.6, -0.55, -0.6)), m_ + V((6.0, -0.55, 2.6))], 0.14, 'Kabel', n=4)


def offenes_buch(t, x, y, zz, dreh, b=4.2, h=6.2, mat='Buch2', dicke=0.7):
    def bau():
        for s in (-1, 1):
            t.klotz(s * b / 2, 0, b / 2, h / 2, 0, 0.18, mat, r=0.1, n=1)
            P = [(0.0, 0.25), (0.6, dicke), (b * 0.55, dicke * 0.9), (b - 0.25, 0.3)]
            for (xa, ya), (xb, yb) in zip(P, P[1:]):
                flaeche(t, [(s * xa, ya, -h / 2 + 0.2), (s * xb, yb, -h / 2 + 0.2), (s * xb, yb, h / 2 - 0.2), (s * xa, ya, h / 2 - 0.2)], 'Papier', OBEN)
            for e in (-1, 1):
                flaeche(t, [(s * xa, 0.15, e * (h / 2 - 0.2)) for xa, _ in ((0, 0), (b - 0.25, 0))] + [(s * xa, ya, e * (h / 2 - 0.2)) for xa, ya in reversed(P)], 'Papier', (0, 0, e))
            for k in range(7):       # Zeilen als feine Striche
                zz_ = -h / 2 + 1.1 + k * 0.62
                l = b - 1.5 if k % 3 != 2 else b - 2.4
                flaeche(t, [(s * 0.75 if s > 0 else -0.75 - l, dicke + 0.03, zz_), ((0.75 + l) if s > 0 else -0.75, dicke + 0.03, zz_), ((0.75 + l) if s > 0 else -0.75, dicke + 0.03, zz_ + 0.12), (s * 0.75 if s > 0 else -0.75 - l, dicke + 0.03, zz_ + 0.12)], 'Zink', OBEN)
        t.klotz(0.25, h / 2 + 0.6, 0.2, 0.9, 0.55, 0.62, 'Kissen3', n=0)
    vs = neue(t, bau)
    t.drehe(vs, (0, 0, 0), (0, 1, 0), dreh)
    verschiebe(vs, (x, y, zz))


def deko_sofa(z, t):
    so = z.finde('^sofa$')
    h = so['h']
    # Katze: freie Stelle auf dem Polster, neben den Zierkissen
    for dx in (-18, -22, -14, -40, -44, 10):
        x, zz = so['x'] + dx, so['z'] - 4.5
        if z.frei(x, zz, h, h + 9, r=10.2):
            katze('katze', x, h, zz, 0.5)
            break
    else:
        print('    Deko: kein Platz für die Katze')
    for dx in (-54, 50):
        x, zz = so['x'] + dx, so['z'] - 6
        if z.frei(x, zz, h, h + 3, r=5):
            offenes_buch(t, x, h + 0.02, zz, 0.4, mat='Buch1')
            break
    # Sessel: Strickzeug auf der Sitzfläche
    se = z.finde('sessel')
    x, zz, h = se['x'] - 4, se['z'], se['h']
    if z.frei(x, zz, h, h + 5, r=6):
        for i in range(6):
            t.klotz(x - 1 + 0.12 * (i % 2), zz - 3.4 + i * 1.3, 4.0, 0.72, h, h + 0.55, 'Patchwork2' if i % 2 else 'Kissen2', r=0.3, fo=0.2, n=2, m=1, dreh=0.05)
        for s in (0.3, -0.35):
            t.zylinder((x + 3.4, h + 0.75, zz - 5 + s), (x + 2.8 + s * 6, h + 1.6, zz + 6), 0.17, 'EicheHell', segs=6)
            t.kugel((x + 3.4, h + 0.75, zz - 5 + s), 0.4, 'Kissen3', segs=7, ringe=5)
        wollknaeuel(t, (x - 2, h + 2.0, zz + 6.4), 2.0, 'Kissen2')
    # Beistelltisch-Ersatz: Bücherstapel neben dem Schaukelstuhl kommt in deko_ecken


def broesel(t, x, y, zz, r, mat, rnd=None):
    t.kugel((x, y + r * 0.6, zz), r, mat, segs=5, ringe=3, skala=(1.1, 0.75, 0.9))


def becher(t, x, y, zz, mat, drin='Tee'):
    t.dreh(x, zz, [(3.2, y), (3.5, y + 0.45), (1.6, y + 0.25)], 'Porzellan', segs=18, genau=True)
    y += 0.25
    t.dreh(x, zz, [(1.4, y), (2.1, y + 0.7), (2.4, y + 3.6), (2.15, y + 3.6), (2.1, y + 2.9), (0, y + 2.95)], mat, segs=18, genau=True, mats=[mat] * 4 + [drin])
    t.rohr([(x + 2.1, y + 3.0, zz), (x + 3.4, y + 2.9, zz), (x + 3.5, y + 1.7, zz), (x + 2.1, y + 1.0, zz)], 0.28, mat, n=6)


def staubmaus(t, x, zz, r, rnd):
    for k in range(3):
        t.kugel((x + rnd.uniform(-0.5, 0.5) * r, r * 0.55, zz + rnd.uniform(-0.5, 0.5) * r), r * rnd.uniform(0.45, 0.7), 'Staubflocke', segs=6, ringe=4, skala=(1.1, 0.8, 1))
    for k in range(5):
        a = rnd.uniform(0, 6.28)
        q = V((x, r * 0.6, zz))
        t.rohr([q, q + V((math.cos(a) * r * 0.9, r * 0.5, math.sin(a) * r * 0.9)), q + V((math.cos(a + 0.6) * r * 1.5, r * rnd.uniform(-0.3, 0.6), math.sin(a + 0.6) * r * 1.5))], 0.04, 'Staubflocke', n=3)


def muenze(t, x, y, zz, mat='Muenze', r=0.62, kipp=0.0):
    vs = t.dreh(x, zz, [(r, y), (r, y + 0.13), (0, y + 0.1)], mat, segs=10)
    if kipp:
        t.drehe(vs, (x, y, zz), (0, 0, 1), kipp)


def deko_unter_moebeln(z, t):
    """Verlorenes unter Sofa, Kommode und Fernsehboard, dort wo man es aus Autohöhe sieht (vorderste 5 Einheiten)."""
    rnd = random.Random(99)
    n = 0
    for mid, tief in (('^sofa$', 3.0), ('kommode', 4.0), ('lowboard', 4.0)):
        m = z.finde(mid)
        w = wand_richtung(z, m)
        R = Rahmen(m, w)
        dinge = ['staub', 'muenze', 'stift', 'knopf', 'fern', 'staub', 'murmel', 'baustein', 'muenze']
        for k, d in enumerate(dinge):
            u = -R.breite / 2 + 6 + (R.breite - 12) * (k + 0.5) / len(dinge)
            p = R.p(u, 0, -R.tiefe / 2 + 2.6 + 1.6 * (k % 2))
            if not z.frei(p.x, p.z, 0, 3, r=1.6):
                continue
            if d == 'staub':
                g = t
                if n < 1 and mid == '^sofa$' and k in (0, 5):      # einige wirbeln auf
                    g = Teil(f'staubmaus_{n}', ursprung=(p.x, 0.2, p.z), leben=[nah('flieh', 22, hub=0.5, weg=[round(-R.d[0] * -1.6, 2), 0, round(R.d[1] * 1.6, 2)], dauer=2.4), nah('dreh', 22, achse=[0, 1, 0], winkel=360, dauer=2.4)])
                    n += 1
                staubmaus(g, p.x, p.z, 1.15, rnd)
            elif d == 'muenze':
                muenze(t, p.x, 0.02, p.z, 'Gold' if k < 4 else 'Stahl')
                muenze(t, p.x + 0.7, 0.16, p.z + 0.4, 'Gold')
            elif d == 'stift':
                t.zylinder((p.x - 2.6, 0.32, p.z - 0.8), (p.x + 2.2, 0.32, p.z + 0.6), 0.3, 'ZugGelb', segs=6)
                t.zylinder((p.x + 2.2, 0.32, p.z + 0.6), (p.x + 3.0, 0.32, p.z + 0.83), 0.3, 'EicheHell', segs=6, r2=0.05)
                t.zylinder((p.x - 3.1, 0.32, p.z - 0.94), (p.x - 2.6, 0.32, p.z - 0.8), 0.3, 'BlueteRosa', segs=6)
            elif d == 'fern':
                fernbedienung_lose(t, p.x, p.z, 0.4)
            elif d == 'knopf':
                t.dreh(p.x, p.z, [(0, 0), (0.75, 0), (0.8, 0.2), (0.55, 0.26), (0, 0.18)], 'Kissen3', segs=14)
            elif d == 'murmel':
                t.kugel((p.x, 0.72, p.z), 0.7, 'ZugBlau', segs=10, ringe=7)
            else:
                t.klotz(p.x, p.z, 0.8, 1.6, 0, 1.0, 'ZugRot', r=0.1, n=1, dreh=0.5)
                for s in (-0.8, 0.8):
                    t.zylinder((p.x - s * 0.48, 1.0, p.z + s * 0.88), (p.x - s * 0.48, 1.35, p.z + s * 0.88), 0.45, 'ZugRot', segs=8)


def fernbedienung_lose(t, cx, cz, dreh):
    t.klotz(cx, cz, 1.0, 3.2, 0, 0.8, 'Kunststoff', r=0.9, fo=0.3, fu=0.2, n=3, m=1, dreh=dreh)
    for k in range(6):
        u, w = (k % 2 - 0.5) * 0.8, -1.8 + (k // 2) * 1.1
        c, s = math.cos(dreh), math.sin(dreh)
        t.dreh(cx + u * c - w * s, cz + u * s + w * c, [(0, 0.75), (0.25, 0.75), (0, 0.97)], 'Kissen3' if k == 0 else 'Creme', segs=6)


def deko_gitarre(z, t):
    """Ecke zwischen Sofa und Kommode: Gitarre an der Wand, Strelitzie, Bodenkissen."""
    le, ko = z.finde('lehne'), z.finde('kommode')
    x0, x1 = le['x'] + le['b'] / 2, ko['x'] - ko['b'] / 2
    gx, T = x0 + (x1 - x0) * 0.72, z.T
    z.kram.append((gx, T - 8, 9))

    def bau():      # flach gebaut: Länge nach oben (y), Decke zeigt nach −z
        n = 40
        def umriss(f, zz):
            P = []
            for k in range(n):
                w = 2 * PI * k / n
                y = -math.cos(w)
                b = 8.2 if y < 0 else 6.3
                r = b * math.sqrt(max(0, 1 - abs(y) ** 2.6)) * (1 - 0.26 * math.exp(-((y - 0.12) / 0.2) ** 2))
                P.append(V((math.copysign(r, math.sin(w)) * f if abs(math.sin(w)) > 1e-6 else 0, 11.5 + 11.2 * y * f, zz)))
            return P
        t.loft([umriss(1.0, 0), umriss(1.0, 4.4)], 'GitarreRand', unten=True, oben=True)
        t.loft([umriss(0.965, -0.12), umriss(0.965, 0.06)], 'Gitarre')
        t.dreh(0, 0, [(0, 0), (2.5, 0), (0, 0.02)], 'Schwarz', segs=22, achse=((0, 14.2, -0.18), (0, 0, -1)))
        t.dreh(0, 0, [(2.5, 0), (2.95, 0.0), (2.95, 0.04), (2.5, 0.04)], 'Creme', segs=22, achse=((0, 14.2, -0.18), (0, 0, -1)))
        t.klotz(0, -0.6, 3.0, 0.4, 5.4, 6.6, 'Schwarz', r=0.2, n=1)
        t.klotz(0, 0.2, 1.25, 0.7, 20.5, 44, 'GitarreRand', r=0.3, n=2)
        t.klotz(0, -0.62, 1.2, 0.18, 17.6, 44, 'Schwarz', r=0.05, n=1)
        for k in range(12):
            y = 19 + 25 * (1 - 0.88 ** k) / (1 - 0.88 ** 12)
            t.klotz(0, -0.84, 1.18, 0.05, y, y + 0.14, 'Stahl', n=0)
        t.klotz(0, 0.35, 1.75, 0.45, 44, 50, 'GitarreRand', r=0.5, n=2)
        for s in (-1, 1):
            for k in range(3):
                t.zylinder((s * 1.7, 45.2 + k * 1.8, 0.3), (s * 2.7, 45.2 + k * 1.8, 0.3), 0.16, 'Stahl', segs=5)
                t.kugel((s * 2.9, 45.2 + k * 1.8, 0.3), 0.45, 'Creme', segs=7, ringe=5)
        for k in range(6):
            x = -0.85 + k * 0.34
            t.zylinder((x * 1.4, 6.2, -1.05), (x, 45, -0.95), 0.035, 'Stahl', segs=3)
    vs = neue(t, bau)
    t.drehe(vs, (0, 0, 0), (1, 0, 0), 0.2)
    t.drehe(vs, (0, 0, 0), (0, 0, 1), 0.06)
    verschiebe(vs, (gx, 0.4, T - 14.5))
    p = frei_stelle(z, x0 + 11, T - 13, 7.2, y1=60, weit=22)
    if p:
        x, zz = p
        t.dreh(x, zz, [(0, 0), (4.6, 0), (6.0, 6), (6.3, 11), (5.8, 11.3), (5.6, 10.4), (0, 10.0)], 'Weide', segs=30, welle=(0.03, 15), mats=['Weide'] * 5 + ['Erde'])
        rnd = random.Random(61)
        passt = lambda q: 3 < q.x < z.B - 3 and 3 < q.z < T - 2.5 and z.frei(q.x, q.z, q.y - 5, q.y + 5, r=6)
        g = None
        for g_ in range(2):
            g = g or Teil('strelitzie', ursprung=(x, 10, zz), leben=[pendel((1, 0, 0.4), 1.1, 5.1), nah('wackel', 38, achse=[1, 0, 0.5], winkel=3, takt=1.2, dauer=2.6, hoehe=50)])
            for k in range(6):
                a = k * 2.4 + g_ * 1.2
                hoch = 1.6 + 0.6 * k
                d = V((math.cos(a), hoch, math.sin(a))).normalized()
                L = 22 + 4 * k
                p1 = V((x, 10, zz)) + d * L * 0.72
                aus = V((math.cos(a), 0.75, math.sin(a))).normalized()
                if not all(passt(p1 + aus * f + OBEN * -0.0) for f in (4, 9, 15)):
                    aus = V((math.cos(a), 2.6, math.sin(a))).normalized()
                    if not all(passt(p1 + aus * f) for f in (4, 9, 15)):
                        continue
                g.rohr([(x, 10, zz), V((x, 10, zz)) + d * L * 0.36 + OBEN, p1], [0.55, 0.45, 0.35], 'Stiel', n=6)
                blatt(g, p1, aus, 17, 4.4, ('Blatt', 'BlattTief', 'BlattHell')[k % 3], 'BlattAder', 'lanze', 0.38, 0.35, n=8)
            if g_ == 0:      # Blüte: orange Schopf
                b = V((x - 1, 10, zz - 3))
                g.rohr([b, b + V((-1, 14, -2)), b + V((-3, 26, -4))], 0.4, 'Stiel', n=6)
                e = b + V((-3, 26, -4))
                blatt(g, e, (-1, 0.15, -0.3), 7, 0.8, 'BlattPurpur', haengen=0.0, n=4, fein=False)
                for k in range(5):
                    blatt(g, e + V((-0.6 - k * 0.5, 0.3, 0)), (-0.5 + 0.12 * k, 1.2, 0.35 * (k - 2)), 5, 0.6, 'BlueteOrange' if k != 2 else 'BlueteBlau', haengen=0.05, n=3, fein=False)
    p = frei_stelle(z, x0 + 14, T - 34, 7.0, y1=6, weit=18)
    if p:
        t.kissen((p[0], 2.0, p[1]), (6.4, 2.0, 6.4), 'Patchwork4', e=0.45, segs=22, ringe=10)
        for a in range(4):
            t.kugel((p[0] + 6.0 * math.cos(a * PI / 2 + PI / 4), 2.0, p[1] + 6.0 * math.sin(a * PI / 2 + PI / 4)), 0.7, 'Kissen2', segs=8, ringe=5)


def deko_entdeckungen(z, t):
    """Kleine Geschichten am Boden. Die Orte werden gesucht; gemeldet wird, wo sie gelandet sind."""
    funde = {}
    lb, fb, et = z.finde('lowboard'), z.finde('fensterbank'), z.finde('esstisch')
    # 1 Mini-Baustelle: hier wird die Fußleiste ausgebessert
    p = frei_stelle(z, 8, lb['z'] + lb['t'] / 2 + 26, 6.0, y1=7, weit=26)
    if p:
        x, zz = p
        funde['Mini-Baustelle'] = p
        for k in range(9):
            a = k * 2.4
            broesel(t, x - 2.4 + 0.75 * math.sqrt(k) * math.cos(a), 0.1 + max(0, 1.1 - 0.35 * math.sqrt(k)), zz - 2.4 + 0.75 * math.sqrt(k) * math.sin(a), 0.75, 'Kruemel' if k % 2 else 'Keks', random.Random(k))
        for k in range(4):      # Hütchen
            a = 0.5 + k * 0.85
            q = (x + 5 * math.cos(a), zz + 5 * math.sin(a))
            t.dreh(*q, [(0, 0.2), (0.55, 0.2), (0.38, 0.8), (0.26, 1.2), (0.1, 1.9), (0, 1.9)], 'Warnorange', segs=10, mats=['Warnorange', 'Warnorange', 'Creme', 'Warnorange', 'Warnorange'])
            t.klotz(*q, 0.7, 0.7, 0, 0.2, 'Warnorange', r=0.1, n=1)
        for s in (-1, 1):      # Absperrung aus Streichhölzern
            t.zylinder((x + 3.4, 0, zz - 3.6 + s * 1.8), (x + 3.4, 2.4, zz - 3.6 + s * 1.8), 0.16, 'EicheHell', segs=5)
            t.kugel((x + 3.4, 2.5, zz - 3.6 + s * 1.8), 0.28, 'Kissen3', segs=6, ringe=4)
        for k in range(5):
            t.quader(x + 3.3, x + 3.5, 1.5, 2.1, zz - 5.6 + k * 0.8, zz - 4.8 + k * 0.8, 'WarnRot' if k % 2 else 'Creme')
        # Bagger, der Arm schaufelt
        bx, bz = x + 0.6, zz + 1.2
        for s in (-1, 1):
            t.klotz(bx, bz + s * 1.0, 1.7, 0.42, 0, 0.95, 'Schwarz', r=0.4, fo=0.35, fu=0.35, n=2)
        t.klotz(bx - 0.2, bz, 1.4, 1.1, 0.95, 1.8, 'BaggerGelb', r=0.3, fo=0.2, n=2)
        t.klotz(bx + 0.1, bz - 0.4, 0.8, 0.6, 1.8, 3.0, 'BaggerGelb', r=0.2, fo=0.2, n=2)
        t.klotz(bx + 0.1, bz - 0.4, 0.6, 0.63, 2.0, 2.75, 'Klarglas', n=0)
        ar = Teil('bagger_arm', ursprung=(bx + 1.0, 1.6, bz + 0.5), leben=[pendel((0, 0, 1), 13, 5.0), nah('wackel', 26, achse=[0, 0, 1], winkel=9, takt=1.5, dauer=1.8)])
        ar.rohr([(bx + 1.0, 1.6, bz + 0.5), (bx - 0.6 + 3.0, 3.8, bz + 0.5), (bx + 4.0, 3.1, bz + 0.5), (bx + 4.4, 1.9, bz + 0.5)], [0.34, 0.32, 0.26, 0.22], 'BaggerGelb', n=6)
        ar.klotz(bx + 4.2, bz + 0.5, 0.6, 0.65, 1.1, 1.9, 'Zink', r=0.15, n=1)
        bl_ = Teil('baulicht', ursprung=(x + 3.4, 3.2, zz - 5.6), leben=[licht('blink', 0.05, 1.0, 1.0), schein('#ff9a40', 9, 0.35)])
        t.zylinder((x + 3.4, 0, zz - 5.9), (x + 3.4, 2.9, zz - 5.9), 0.14, 'EicheHell', segs=5)
        bl_.kugel((x + 3.4, 3.2, zz - 5.9), 0.42, 'Glut', segs=8, ringe=5)
    # 2 Ameisenstraße unter dem Esstisch: vom Kuchenkrümel zum Blattversteck
    best = None
    for zz in range(int(et['z'] - 40), int(et['z'] + 40)):
        a = None
        for x in range(int(et['x'] - 60), int(et['x'] + 70)):
            ok = z.frei(x, zz, 0, 2, r=2.0) and z.frei_moebel(x, zz, 1.5, ausser=(et['id'],)) and not any(math.hypot(x - q[0], zz - q[1]) < q[2] + 1.5 for q in z.kram)
            if ok and a is None:
                a = x
            if a is not None and (not ok or x == int(et['x'] + 69)):
                if best is None or x - a > best[0]:
                    best = (x - a, a, x - 1, zz)
                a = None
    if best and best[0] > 24:
        _, a, b, zz = best
        b = min(b, a + 46)
        a, b = a + 3, b - 4
        funde['Ameisenstraße'] = (round((a + b) / 2), zz)
        for q in range(int(a), int(b), 4):
            z.kram.append((q, zz, 3))
        vs = neue(t, lambda: t.loft([[V((0, y, 0)), V((4.6, y, -1.6)), V((4.8, y, 1.8))] for y in (0.0, 0.8)], 'Keks'))
        verschiebe(vs, (b - 1.5, 0.02, zz))
        vs = neue(t, lambda: t.loft([[V((0, y, 0)), V((4.6, y, -1.6)), V((4.8, y, 1.8))] for y in (0.82, 1.25)], 'BlueteRosa'))
        verschiebe(vs, (b - 1.5, 0.02, zz))
        t.kugel((b + 2.4, 1.7, zz + 0.1), 0.65, 'Apfel', segs=9, ringe=6)
        for k in range(12):
            broesel(t, b - 2 - 3.5 * random.Random(k).random(), 0, zz + 2.6 * (random.Random(k + 50).random() - 0.5), 0.3, 'Keks', random.Random(k))
        blatt(t, (a - 2.6, 0.5, zz - 1.6), (0.9, 0.55, 0.5), 6.0, 2.0, 'BlueteOrange', 'BlueteGelb', haengen=0.5)
        for g_ in range(2):
            n = 10
            bahn = [[round(a + (b - 3 - a) * k / (n - 1), 2), 0.05, round(zz - 0.7 + 0.35 * math.sin(k * 1.1), 2)] for k in range(n)]
            bahn += [[round(b - 3 - (b - 3 - a) * k / (n - 1), 2), 0.05, round(zz + 0.8 + 0.35 * math.sin(k * 0.9), 2)] for k in range(n)]
            o = V(bahn[0])
            am = Teil(f'ameisen_{g_}', ursprung=o, leben=[dict(art='bahn', punkte=bahn, tempo=2.6, phase=g_ / 2)])
            for k in range(4):
                q = o + V((-k * 1.5, 0.28, 0.12 * (-1) ** k))
                for dx, r in ((0.38, 0.17), (0.08, 0.14), (-0.3, 0.24)):
                    am.kugel(q + V((dx, 0, 0)), r, 'Ameise', segs=7, ringe=5, skala=(1.25, 0.9, 0.9))
                for s in (-1, 1):
                    for dx in (-0.15, 0.08, 0.3):
                        am.rohr([q + V((dx, 0, 0)), q + V((dx * 1.9, -0.26, s * 0.5))], 0.045, 'Ameise', n=3, deckel=False)
                if (k + g_) % 2:
                    am.kugel(q + V((0.15, 0.42, 0)), 0.26, 'Kruemel' if k else 'BlueteRosa', segs=6, ringe=4, skala=(1.2, 0.8, 1))
    # 3 Marienkäfer-Rennen auf Kreidebahnen
    p = frei_stelle(z, (z.finde('sessel')['x'] + et['x']) / 2 - 10, 150, 4.6, y1=5, weit=40, wo=lambda x, zz: all(z.frei(x, zz + d, 0, 4, r=3.4) and z.frei_moebel(x, zz + d, 3) for d in range(-14, 15, 4)))
    if p:
        x, zz = p
        funde['Marienkäfer-Rennen'] = p
        z.kram += [(x, zz - 9, 5), (x, zz + 9, 5)]
        for k in range(4):
            t.quader(x - 3.6 + k * 2.4 - 0.06, x - 3.6 + k * 2.4 + 0.06, 0.02, 0.05, zz - 12, zz + 12, 'Creme')
        for i in range(8):
            for j in range(2):
                if (i + j) % 2:
                    t.quader(x - 3.6 + i * 0.9, x - 2.7 + i * 0.9, 0.02, 0.06, zz - 11 + j * 0.75, zz - 10.25 + j * 0.75, 'Creme')
        for s in (-1, 1):       # Zielbogen aus Streichhölzern mit Band
            t.zylinder((x + s * 4.0, 0, zz - 10.6), (x + s * 4.0, 4.4, zz - 10.6), 0.17, 'EicheHell', segs=5)
            t.kugel((x + s * 4.0, 4.5, zz - 10.6), 0.32, 'Kissen3', segs=7, ringe=5)
        for k in range(8):
            t.quader(x - 4 + k, x - 3 + k, 3.3, 4.2, zz - 10.65, zz - 10.55, 'Schwarz' if k % 2 else 'Creme')
        for k in range(3):
            xb = x - 2.4 + k * 2.4
            bahn = [[xb - 0.25, 0.02, zz + 11 - 20 * f] for f in (0, 0.25, 0.5, 0.75, 1)] + [[xb + 0.25, 0.02, zz - 9 + 20 * f] for f in (0, 0.25, 0.5, 0.75, 1)]
            o = V(bahn[0])
            kf = Teil(f'kaefer_{k}', ursprung=o, leben=[dict(art='bahn', punkte=[[round(c, 2) for c in q] for q in bahn], tempo=(3.4, 2.8, 3.9)[k], phase=0.05 * k)])
            kaefer(kf, o, ('Kaefer', 'BlueteGelb', 'BlueteOrange')[k])
    # 4 Vergessener Schatz im Schatten neben der Monstera
    mo = z.finde('monstera')
    p = frei_stelle(z, mo['x'] - 10, mo['z'] + mo['t'] / 2 + 7, 3.6, y1=6, weit=26)
    if p:
        x, zz = p
        funde['Schatzkiste'] = p
        t.klotz(x, zz, 2.6, 1.8, 0, 2.0, 'Mahagoni', r=0.2, n=1)
        vs = t.dreh(0, 0, [(0, 0), (1.8, 0), (1.8, 5.2), (0, 5.2)], 'Mahagoni', segs=16, achse=((x - 2.6, 2.1, zz - 1.8 - 0.4), (1, 0, 0)))
        for s in (-1.7, 0, 1.7):
            t.klotz(x + s, zz, 0.25, 1.88, 0, 2.06, 'Gold', n=0)
        rnd = random.Random(8)
        for k in range(16):
            muenze(t, x + rnd.uniform(-1.9, 1.9), 1.95 + rnd.uniform(0, 0.6), zz + rnd.uniform(-1.0, 1.1), 'Muenze', kipp=rnd.uniform(-0.5, 0.5))
        for k in range(7):
            muenze(t, x + rnd.uniform(-3.5, 3.5), 0.02 + 0.02 * k, zz + rnd.uniform(2.2, 3.4), 'Muenze')
        for q, mt in (((0.9, 2.7, 0.4), 'BlueteMagenta'), ((-1.1, 2.7, 0.2), 'Ozean')):
            t.kugel((x + q[0], q[1], zz + q[2]), 0.5, mt, segs=8, ringe=4)
        knoten('schatzfunkeln', (x, 2.4, zz), dict(art='teilchen', sorte='funkeln', weit=2.4, menge=1.0, groesse=0.7, auf=1.5), schein('#ffdf80', 11, 0.3))
    # 5 Buch als Zelt mit Laterne: jemand übernachtet hier
    p = frei_stelle(z, et['x'] - 8, et['z'] + et['t'] / 2 + 8, 5.4, y1=7, weit=40)
    if p:
        x, zz = p
        funde['Buchzelt'] = p
        for s in (-1, 1):
            for off, mt in ((0, 'Buch4'), (0.22, 'Papier')):
                a, b = V((x, 5.4 - off, zz)), V((x + s * (3.9 - off), 0.0, zz))
                r = V((s * 5.4, 3.9, 0)).normalized()
                P0 = [a + V((0, 0, -4)), a + V((0, 0, 4)), b + V((0, 0, 4)), b + V((0, 0, -4))]
                t.loft([[q for q in P0], [q - r * 0.2 for q in P0]], mt)
        t.klotz(x, zz + 0.5, 1.2, 2.2, 0.0, 0.7, 'Patchwork1', r=0.6, fo=0.35, n=2)
        t.kissen((x, 0.75, zz - 2.2), (1.0, 0.45, 0.6), 'KatzeHell', segs=10, ringe=6)
        la = Teil('zeltlaterne', ursprung=(x, 4.6, zz + 2.6), leben=[licht('flacker', 0.55, 1.0), pendel((0, 0, 1), 5, 2.4), schein('#ffb050', 19, 0.42, wie='flacker')])
        la.zylinder((x, 4.6, zz + 2.6), (x, 3.4, zz + 2.6), 0.05, 'Tinte', segs=4)
        la.dreh(x, zz + 2.6, [(0, 2.3), (0.45, 2.4), (0.5, 3.1), (0.2, 3.45), (0, 3.45)], 'Birne', segs=9)
        for k in range(3):      # Lagerfeuer aus Zahnstochern
            a = k * 2.1
            t.zylinder((x + 0.9 * math.cos(a), 0.05, zz + 6 + 0.9 * math.sin(a)), (x - 0.3 * math.cos(a), 0.95, zz + 6 - 0.3 * math.sin(a)), 0.13, 'EicheHell', segs=4)
        flamme(la, x, 0.35, zz + 6, 0.9)
    # 6 Dominoreihe: fällt nacheinander, wenn ein Auto daran entlangfährt, und steht wieder auf
    best = None
    for sid in ('couchtischoval', 'stuhlbeinkart', 'fernsehabend'):
        s = next(q for q in z.strecken if q['id'] == sid)
        P = s['pk']
        for sg in (1, -1):
            lauf = []
            for i in range(len(P)):
                p0, p1 = P[i], P[(i + 1) % len(P)]
                l = math.hypot(p1[0] - p0[0], p1[1] - p0[1]) or 1
                r = V(((p1[0] - p0[0]) / l, 0, (p1[1] - p0[1]) / l))
                q = V((p0[0] - r.z * sg * (s['breite'] / 2 + 4.2), 0, p0[1] + r.x * sg * (s['breite'] / 2 + 4.2)))
                ok = p0[2] < 0.3 and z.frei(q.x, q.z, 0, 4, r=1.3) and z.frei_moebel(q.x, q.z, 1) and not any(math.hypot(q.x - a, q.z - b) < c + 1.2 for a, b, c in z.kram)
                if ok and (not lauf or (lauf[-1][1] - r).length < 0.06):
                    lauf.append((q, r))
                else:
                    if best is None or len(lauf) > len(best):
                        best = lauf
                    lauf = []
            if best is None or len(lauf) > len(best):
                best = lauf
    if best and len(best) > 4:
        q0, r = best[0]
        L = (best[-1][0] - q0).length
        n = min(5, int(L / 1.9))
        q0 = q0 + r * (L - n * 1.9) / 2
        funde['Dominoreihe'] = (round(q0.x + r.x * n), round(q0.z + r.z * n))
        achse = V((r.z, 0, -r.x))
        w = math.atan2(r.z, r.x)
        for k in range(n):
            q = q0 + r * 1.9 * k
            q.y = y0 = bodenhoehe(z, q.x, q.z)
            z.kram.append((q.x, q.z, 1.4))
            fuss = q + r * 0.28
            d = Teil(f'domino_{k}', ursprung=fuss, leben=[nah('kipp', 13, achse=[round(achse.x, 3), 0, round(achse.z, 3)], winkel=-58 if k < n - 1 else -84, dauer=3.4)])
            d.klotz(q.x, q.z, 0.28, 0.95, y0, y0 + 3.4, 'Creme' if k % 2 else 'Schwarz', r=0.12, fo=0.1, n=1, m=1, dreh=w)
            d.klotz(q.x - r.x * 0.29, q.z - r.z * 0.29, 0.02, 0.75, y0 + 1.66, y0 + 1.74, 'Gold', n=0, dreh=w)
            for f, anz in ((0.88, (3, 1, 3)[k % 3]), (2.55, (1, 3, 3)[k % 3])):     # Augen schräg, nie zwei nebeneinander (sähe nach Gesicht aus)
                for j in range(anz):
                    m = j - (anz - 1) / 2
                    e = q + V((-r.z, 0, r.x)) * (m * 0.48) + OBEN * (f + m * 0.48) - r * 0.29
                    v = V((-r.z, 0, r.x))
                    flaeche(d, [e - r * 0.02 + (v * math.cos(i * PI / 4) + OBEN * math.sin(i * PI / 4)) * 0.18 for i in range(8)], 'Schwarz' if k % 2 else 'Creme', -r)
    # 7 Untertasse als See mit zwei Papierschiffchen und Leuchtturm
    p = frei_stelle(z, fb['x'] + 28, fb['z'] + fb['t'] / 2 + 9, 5.4, y1=6, weit=30)
    if p:
        x, zz = p
        funde['Untertassen-Hafen'] = p
        t.dreh(x, zz, [(0, 0), (3.0, 0), (4.9, 0.9), (5.2, 1.3), (4.8, 1.25), (3.0, 0.4), (0, 0.4)], 'TopfBlau', segs=30, mats=['TopfBlau', 'TopfBlau', 'TopfBlau', 'Porzellan', 'Porzellan', 'Porzellan'])
        t.dreh(x, zz, [(0, 0.95), (4.35, 0.95), (0, 0.97)], 'FilzTeich', segs=30)
        sc = None
        for k, (w, mt) in enumerate(((0.4, 'BootWeiss'), (3.4, 'BootRot'))):
            q = V((x + 2.2 * math.cos(w), 1.0, zz + 2.2 * math.sin(w)))
            sc = sc or Teil('papierboote', ursprung=(x, 1.0, zz), leben=[dict(art='schweb', hub=0.1, periode=2.2), pendel((0, 1, 0), 30, 11), nah('dreh', 24, achse=[0, 1, 0], winkel=360, dauer=5)])
            for s in (-1, 1):
                flaeche(sc, [q + V(v) for v in ((-1.0, 0, 0), (1.0, 0, 0), (2.0, 1.2, s * 0.1), (0, 0.9, s * 0.85), (-2.0, 1.2, s * 0.1))], mt, (0, 0.1, s))
                flaeche(sc, [q + V(v) for v in ((-1.0, 0.5, s * 0.2), (1.0, 0.5, s * 0.2), (0, 2.5, 0))], mt, (0, 0.1, s))
        t.zylinder((x + 4.6, 1.2, zz - 1.5), (x + 4.6, 3.6, zz - 1.5), 0.14, 'EicheHell', segs=5)
        lt = t
        lt.kugel((x + 4.6, 3.9, zz - 1.5), 0.45, 'Birne', segs=8, ringe=5)
    # 8 Fingerhut-Garten
    p = am_rand(z, 'stuhlbeinkart', 0.0, 1.0, 3.0, hoch=6)
    if p:
        x, zz, w = p
        funde['Fingerhut-Garten'] = (x, zz)
        rnd = random.Random(5)
        for k in range(4):
            a = k * PI / 2 + 0.4
            q = (x + 1.6 * math.cos(a), zz + 1.6 * math.sin(a))
            t.dreh(*q, [(0, 0), (0.7, 0), (0.85, 1.3), (0.95, 1.35), (0.7, 1.35), (0, 1.1)], 'Stahl' if k % 2 else 'Messing', segs=12, mats=['Stahl', 'Stahl' if k % 2 else 'Messing', 'Stahl', 'Stahl', 'Erde'])
            for j in range(4):
                b = j * 1.7 + k
                blatt(t, (q[0], 1.1, q[1]), (math.cos(b), 1.3, math.sin(b)), 1.7, 0.4, 'BlattHell' if j % 2 else 'Blatt', haengen=0.5, n=3, fein=False)
            t.rohr([(q[0], 1.1, q[1]), (q[0] + 0.1, 3.0, q[1] + 0.1)], 0.06, 'Stiel', n=4)
            for j in range(6):
                blatt(t, (q[0] + 0.1, 3.0, q[1] + 0.1), (math.cos(j * 1.05), 0.35, math.sin(j * 1.05)), 0.75, 0.28, ('BlueteMagenta', 'BlueteGelb', 'BlueteWeiss', 'BlueteBlau')[k], haengen=0.2, n=3, fein=False)
            t.kugel((q[0] + 0.1, 3.05, q[1] + 0.1), 0.2, 'BlueteGelb' if k != 1 else 'Schoko', segs=6, ringe=4)
    return funde


def kaefer(t, o, farbe):
    """Marienkäfer, Kopf nach +x, 2,2 lang (Spielzeuggröße)."""
    vs = t.kugel(o + OBEN * 0.32, 0.95, farbe, segs=12, ringe=6, skala=(1.05, 0.8, 0.86))
    t.kugel(o + V((0.85, 0.42, 0)), 0.45, 'Schwarz', segs=9, ringe=6, skala=(0.8, 0.8, 1.1))
    t.klotz(o.x - 0.1, o.z, 0.8, 0.045, o.y + 0.9, o.y + 1.1, 'Schwarz', n=0)
    for a, b in ((0.35, 0.45), (-0.35, 0.5), (-0.05, 0.72), (0.35, -0.45), (-0.35, -0.5), (-0.05, -0.72)):
        h = 0.76 * math.sqrt(max(0.05, 1 - (a / 1.0) ** 2 - (b / 0.82) ** 2))
        c = V((a, h * 1.2, b * 1.2))
        n_ = c.normalized()
        q = n_.cross(V((0, 0, 1))).normalized()
        w = n_.cross(q)
        flaeche(t, [o + V((a, 0.36 + h, b)) + n_ * 0.03 + (q * math.cos(k * PI / 4) + w * math.sin(k * PI / 4)) * 0.17 for k in range(8)], 'Schwarz', n_)
    for s in (-1, 1):
        for dx in (-0.45, 0, 0.45):
            t.rohr([o + V((dx, 0.3, s * 0.6)), o + V((dx * 1.4, 0.0, s * 1.15))], 0.06, 'Schwarz', n=3)
        t.rohr([o + V((1.1, 0.6, s * 0.2)), o + V((1.4, 0.9, s * 0.35))], 0.035, 'Schwarz', n=3)


def deko_luft(z):
    """Schmetterling, Motte an der Stehlampe, kreisendes Segelflugzeug."""
    B, T = z.B, z.T
    et, fi = z.finde('esstisch'), z.finde('fensterbank')
    wunsch = [(fi['x'] - 20, 62, 34), (fi['x'] + 10, 70, 60), (fi['x'] + 34, 60, 95), (B - 60, 72, 150), (fi['x'] - 30, 66, 180), (B * 0.55, 78, 205), (B * 0.42, 60, 170), (B * 0.5, 72, 120), (B * 0.52, 64, 70)]
    P = []
    for k, q in enumerate(wunsch):
        n = V(wunsch[(k + 1) % len(wunsch)])
        q = V(q)
        for f in range(4):
            c = q + (n - q) * (f / 4)
            P.append([round(c.x + 5 * math.sin(k * 4 + f * 2), 1), round(c.y + 4 * math.sin(k * 5 + f * 1.8), 1), round(c.z + 5 * math.cos(k * 3 + f * 2), 1)])
    o = V(P[0])
    k = Teil('schmetterling', ursprung=o, leben=[dict(art='bahn', punkte=P, tempo=17)])
    k.rohr([o + V((-1.5, -0.1, 0)), o + V((-0.4, 0, 0)), o + V((0.6, 0.15, 0)), o + V((1.0, 0.25, 0))], [0.12, 0.28, 0.32, 0.2], 'Schwarz', n=6)
    for s in (-1, 1):
        k.rohr([o + V((1.0, 0.3, s * 0.1)), o + V((1.8, 0.8, s * 0.5))], 0.04, 'Schwarz', n=3)
        f = Teil(f'fluegel_{"ab"[(s + 1) // 2]}', ursprung=o + V((0, 0.1, s * 0.15)), eltern='schmetterling', leben=[pendel((1, 0, 0), 52 * s, 0.42)])
        w = o + V((0, 0.1, s * 0.15))
        for d, L, b in ((V((0.65, 0.12, s)), 3.3, 1.35), (V((-0.75, 0.08, s)), 2.7, 1.2)):
            blatt(f, w, d, L, b, 'FluegelA', haengen=0, falt=0.05, n=5, fein=False, form='oval')
            blatt(f, w + OBEN * 0.06 + d.normalized() * L * 0.3, d, L * 0.5, b * 0.55, 'FluegelB', haengen=0, falt=0.05, n=4, fein=False)
            blatt(f, w - OBEN * 0.03 - d.normalized() * 0.05, d, L * 1.1, b * 1.12, 'Schwarz', haengen=0, falt=0.05, n=5, fein=False)
    la = z.finde('stehlampe')
    lx, lz, lh = la['x'], la['z'], la['h']
    knoten('stehlampe_schein', (lx, lh - 7, lz), schein('#ffc67a', 62, 0.42))
    M = [[round(lx + r * math.cos(w), 1), round(lh - 5 + 5 * math.sin(w * 2.3), 1), round(lz + r * math.sin(w), 1)] for w, r in [(2 * PI * i / 14, 10.5 + 3.5 * math.sin(i * 2.4)) for i in range(14)]]
    o = V(M[0])
    m = Teil('motte', ursprung=o, leben=[dict(art='bahn', punkte=M, tempo=22), dict(art='puls', von=0.75, bis=1.1, periode=0.16)])
    m.kugel(o, 0.22, 'Motte', segs=6, ringe=4, skala=(2.2, 1, 1))
    for s in (-1, 1):
        blatt(m, o, (-0.35, 0.5, s), 1.5, 0.7, 'Motte', haengen=0, n=3, fein=False)
    # Segelflugzeug aus Balsaholz an Fäden, zieht langsam Kreise
    cx, cz, y = B * 0.42, T * 0.36, z.H - 27
    ho = V((cx, z.H - 0.1, cz))
    g = Teil('segelflugzeug', ursprung=ho, leben=[dict(art='dreh', achse=[0, 1, 0], tempo=0.16), pendel((1, 0, 0), 1.2, 6)])
    r = 13
    q = V((cx, y, cz + r))
    schlauch(g, [q + V(v) for v in ((-11, 0.6, 0), (-6, 0.3, 0), (0, 0.1, 0), (4, 0.0, 0), (7.4, 0.0, 0), (9, 0, 0))], [0.35, 0.65, 1.15, 1.35, 1.0, 0.15], 'Creme', n=10)
    g.kugel(q + V((4.2, 0.9, 0)), 1.0, 'Ozean', segs=10, ringe=6, skala=(1.9, 0.8, 0.8))
    def fluegel(o, d, L, t0, t1, mat, dicke=0.28):
        d = V(d).normalized()
        ringe = []
        for i in range(5):
            u = i / 4
            c = o + d * L * u - V((u * u * 1.0, 0, 0))
            tt = t0 + (t1 - t0) * u
            n_ = d.cross(V((1, 0, 0))).normalized()
            ringe.append([c + V((tt * a, 0, 0)) + n_ * dicke * b * (1 - 0.6 * u) for a, b in ((0.5, 0), (0.25, 1), (-0.1, 0.9), (-0.5, 0), (-0.1, -0.5), (0.3, -0.5))])
        g.weich(g.loft(ringe, mat))
    for s in (-1, 1):
        fluegel(q + V((1.5, 0.9, s * 0.6)), (0, 0.09, s), 16, 4.0, 2.0, 'Creme')
        fluegel(q + V((1.5 - 0.8, 0.95 + 1.3, s * 14.0)), (0, 0.09, s), 2.7, 2.2, 1.9, 'Kissen3', 0.3)
        fluegel(q + V((-10, 1.9, s * 0.2)), (0, 0.03, s), 4.6, 2.2, 1.4, 'Creme', 0.2)
    fluegel(q + V((-10.2, 0.6, 0)), (-0.25, 1, 0), 4.2, 2.8, 1.6, 'Kissen3', 0.2)
    for d in (V((-5, 0.8, 0)), V((3, 2.6, 7)), V((3, 2.6, -7))):
        g.zylinder(q + d * 0.92, ho, 0.045, 'Stahl', segs=3)


def deko_ecken(z, t, stuhl):
    """Bücherstapel, Bogenhanf, Vase, Becher; alles, was Lücken füllt und nah an den Strecken steht."""
    rnd = random.Random(23)
    kx = nordwand_plaetze(z)
    # Bogenhanf neben dem Kamin
    p = frei_stelle(z, kx[1] - 2, 9, 4.4, y1=30, weit=16)
    if p:
        g = t
        t.dreh(p[0], p[1], [(0, 0), (3.0, 0), (3.9, 6.4), (4.1, 7.6), (3.7, 7.6), (3.5, 6.8), (0, 6.9)], 'TopfPetrol', segs=22, mats=['TopfPetrol'] * 5 + ['Erde'])
        t.dreh(p[0], p[1], [(3.42, 2.6), (3.6, 2.8), (3.85, 4.6), (3.7, 4.8)], 'TopfGelb', segs=22)
        bogenhanf(g, p[0], 6.8, p[1], rnd)
    # Bücherstapel mit Lesezeichen und Teebecher
    ziele = [(stuhl[0], stuhl[1] - 20)] if stuhl else []
    ziele += [(z.finde('ficus')['x'] - 8, z.T - 72), (z.finde('fensterbank')['x'] - 40, 36), (z.finde('vase')['x'] + 14, 262)]
    for k, (x, zz) in enumerate(ziele):
        p = frei_stelle(z, x, zz, 4.9, y1=16, weit=26)
        if not p:
            continue
        y = 0.02
        for j in range(3 + k % 3):
            hh, dr = rnd.uniform(0.9, 1.7), rnd.uniform(-0.4, 0.4)
            mt = 'Buch%d' % (1 + (k * 3 + j * 2) % 8)
            bb, tt = rnd.uniform(2.5, 3.2), rnd.uniform(3.6, 4.3)
            t.klotz(p[0], p[1], bb, tt, y, y + 0.16, mt, r=0.1, n=1, dreh=dr)
            t.klotz(p[0] + 0.1, p[1], bb - 0.2, tt - 0.2, y + 0.16, y + hh - 0.16, 'Papier', n=0, dreh=dr)
            t.klotz(p[0], p[1], bb, tt, y + hh - 0.16, y + hh, mt, r=0.1, n=1, dreh=dr)
            c, s = math.cos(dr), math.sin(dr)
            t.klotz(p[0] - bb * c, p[1] - bb * s, 0.12, tt, y, y + hh, mt, r=0.05, n=1, dreh=dr)
            if j % 2 == 0:
                q = (p[0] - (tt + 0.6) * s * 1, p[1] + (tt + 0.6) * c)
                t.klotz(q[0], q[1], 0.35, 0.9, y + hh * 0.5, y + hh * 0.5 + 0.06, 'Kissen3', n=0, dreh=dr)
            y += hh
        if k == 0:
            becher(t, p[0], y, p[1], 'Tasse')
        elif k == 1:
            yy = topf(t, p[0], y, p[1], 2.2, 3.2, 'TopfRosa')
            pflanze_strauss(t, p[0], yy, p[1], rnd, 10, 4.6, 0.9, 'oval', ('BlattMuster', 'BlattPurpur'), 'BlueteRosa', (0.4, 1.9), 0.5, 0.4)
        elif k == 2:
            offenes_buch(t, p[0], y, p[1], 0.3, mat='Buch8')
        else:
            t.kugel((p[0], y + 1.6, p[1]), 1.6, 'Apfel', segs=14, ringe=9, skala=(1, 0.92, 1))
            t.zylinder((p[0], y + 2.9, p[1]), (p[0] + 0.3, y + 3.9, p[1]), 0.12, 'Rinde', segs=4)
            blatt(t, (p[0] + 0.2, y + 3.5, p[1]), (1, 0.5, 0.2), 1.6, 0.5, 'Blatt', haengen=0.3, n=3, fein=False)
    # Kleinkram neben den Bodenstrecken: Murmeln, Knöpfe, Klötze, Blüten, Fußmatte
    p = frei_stelle(z, 35, 9.5, 5.0, y1=2, weit=6, merken=False)
    t.klotz(35, 9.6, 13, 6.2, 0, 0.7, 'Matte', r=0.8, fo=0.3, n=3)
    for s in (-1, 1):
        t.klotz(35 + s * 11.6, 9.6, 0.5, 6.0, 0.7, 0.76, 'Kissen3', n=0)
    for k, s in enumerate((-1, 1)):       # Filzpantoffeln
        def schuh():
            t.klotz(0, 0, 1.7, 4.4, 0, 0.5, 'Schoko', r=1.6, n=4)
            t.kissen((0, 1.1, -1.7), (1.65, 1.35, 2.6), 'Patchwork2', e=0.75, segs=16, ringe=9)
            t.rohr([(1.45 * math.cos(w), 1.05, 0.3 + 3.8 * math.sin(w)) for w in [PI * j / 12 for j in range(13)]], 0.45, 'Creme', n=6)
            t.kugel((0, 2.5, -2.2), 0.7, 'Kissen3', segs=9, ringe=6)
        vs = neue(t, schuh)
        t.drehe(vs, (0, 0, 0), (0, 1, 0), 0.25 * s)
        verschiebe(vs, (28 + 5 * k, 0.76, 9.4))
    for sid, von, bis, art in (('couchtischoval', 0.62, 0.75, 'murmel'), ('stuhlbeinkart', 0.62, 0.9, 'kloetze'), ('fernsehabend', 0.0, 0.2, 'kloetze'), ('couchtischoval', 0.8, 1.0, 'blueten'), ('stuhlbeinkart', 0.28, 0.42, 'knoepfe'), ('fernsehabend', 0.55, 0.8, 'murmel'), ('esstischberg', 0.0, 0.2, 'blueten'), ('couchtischoval', 0.3, 0.45, 'kloetze')):
        p = am_rand(z, sid, von, bis, 2.8, hoch=5)
        if not p:
            continue
        x, zz, w = p
        y0 = bodenhoehe(z, x, zz)

        def streu():
            if art == 'murmel':
                for k in range(6):
                    r = (0.95, 0.7, 0.7, 0.8, 0.6, 0.7)[k]
                    a = k * 1.25
                    q = (x + 1.75 * math.cos(a) * (k > 0), r, zz + 1.75 * math.sin(a) * (k > 0))
                    t.kugel(q, r, ('ZugBlau', 'BlueteMagenta', 'ZugGelb', 'ZugGruen', 'Kissen1', 'Ozean')[k], segs=12, ringe=8)
            elif art == 'kloetze':
                g = t
                y = 0.02
                for k, (mt, b) in enumerate((('ZugRot', 1.7), ('ZugGelb', 1.4), ('ZugBlau', 1.1))):
                    g.klotz(x, zz, b, b, y, y + 1.9 - 0.2 * k, mt, r=0.25, fo=0.2, fu=0.1, n=2, m=1, dreh=0.3 * k + w)
                    y += 1.9 - 0.2 * k
                g.dreh(x, zz, [(0, y), (0.95, y), (0, y + 1.9)], 'ZugGruen', segs=14)
            elif art == 'knoepfe':
                for k in range(6):
                    a, r = k * 1.9, 0.7 + 0.25 * (k % 3)
                    q = (x + 0.95 * math.sqrt(k) * math.cos(a), zz + 0.95 * math.sqrt(k) * math.sin(a))
                    y = 0.03 + 0.02 * k
                    t.dreh(*q, [(0, y), (r, y), (r * 1.05, y + 0.2), (r * 0.75, y + 0.26), (0, y + 0.18)], ('Kissen3', 'TopfPetrol', 'Creme', 'ZugGelb', 'Patchwork4', 'ZugBlau')[k], segs=14)
            else:
                for k in range(5):
                    a = k * 2.4
                    q = V((x + 1.15 * math.sqrt(k) * math.cos(a), 0.12 + 0.03 * k, zz + 1.15 * math.sqrt(k) * math.sin(a)))
                    for j in range(5):
                        b = j * 2 * PI / 5 + k
                        blatt(t, q, (math.cos(b), 0.35, math.sin(b)), 1.15, 0.45, ('BlueteRosa', 'BlueteWeiss', 'BlueteGelb')[k % 3], haengen=0.25, n=3, fein=False)
                    t.kugel(q + OBEN * 0.15, 0.24, 'BlueteGelb' if k % 3 != 2 else 'Kissen1', segs=6, ringe=4)
        verschiebe(neue(t, streu), (0, y0, 0))


def deko_couchtisch(z, t):
    m = z.finde('couchtisch')
    h, hb, ht = m['h'], m['b'] / 2, m['t'] / 2
    # gleiche Suche wie in raum.py: dort steht die Tasse
    for sx, sz in ((1, -1), (-1, -1), (1, 1), (-1, 1)):
        x, zz = m['x'] + sx * (hb - 7), m['z'] + sz * (ht - 6.5)
        if z.frei(x, zz, h, h + 5, r=5):
            knoten('teedampf', (x, h + 4.2, zz), dict(art='teilchen', sorte='dampf', menge=1.0, weit=0.8, groesse=0.7), nah('wackel', 20))
            break
    for dx, dz in ((-hb + 6, 0), (-hb + 6, 4), (-hb + 6, -5), (hb - 6, ht - 6)):
        x, zz = m['x'] + dx, m['z'] + dz
        if z.frei(x, zz, h, h + 7, r=4.4):
            t.dreh(x, zz, [(0, h), (3.8, h), (4.2, h + 0.5), (3.9, h + 0.45), (0, h + 0.25)], 'Messing', segs=22)
            orte = [kerze(t, x + a, h + 0.25, zz + b, c, 1.0, mt) for a, b, c, mt in ((-1.4, -1, 4.6, 'Wachs'), (1.2, -0.9, 3.2, 'WachsRot'), (0, 1.5, 2.4, 'Wachs'))]
            flammen('kerzen_couchtisch', orte, 0.85, 0.6, 18, 0.4)
            break
    # Pouf trägt noch eine Brille auf den Zeitschriften
    pf = z.finde('pouf')
    x, y, zz = pf['x'] + 0.4, pf['h'] + 1.7, pf['z']
    if z.frei(x, zz, y, y + 2, r=4):
        for s in (-1, 1):
            t.rohr([(x + s * 1.35 + 0.95 * math.cos(w), y + 0.15, zz + 0.95 * math.sin(w)) for w in [2 * PI * k / 14 for k in range(15)]], 0.13, 'Schwarz', n=5, deckel=False)
            t.rohr([(x + s * 2.3, y + 0.15, zz), (x + s * 2.4, y + 0.15, zz - 2.4), (x + s * 2.0, y + 0.1, zz - 3.6)], 0.11, 'Schwarz', n=4)
        t.rohr([(x - 0.45, y + 0.15, zz), (x, y + 0.25, zz - 0.2), (x + 0.45, y + 0.15, zz)], 0.12, 'Schwarz', n=4)


def deko_lowboard(z, t):
    """Neben dem Fernseher, hinter der Fahrbahn: zwei kleine Lautsprecher und eine Salzkristall-Lampe."""
    m, tv = z.finde('lowboard'), z.finde('fernseher')
    h = m['h']
    for k, s in enumerate((-1, 1)):
        zz = tv['z'] + s * (tv['t'] / 2 + 8)
        x = 5.2
        if not z.frei(x, zz, h, h + 16, r=5):
            print('    Deko: Lautsprecher kein Platz')
            continue
        t.klotz(x - 0.4, zz, 3.8, 4.4, h, h + 15, 'Nuss', r=0.5, fo=0.4, n=2)
        t.klotz(x + 3.4, zz, 0.12, 4.0, h + 0.5, h + 14.5, 'Schwarz', r=0.1, n=1)
        t.dreh(0, 0, [(3.0, 0), (3.1, 0.35), (2.6, 0.4), (1.2, 0.05), (0.9, 0.3), (0, 0.45)], 'Zink', segs=18, genau=True, achse=((x + 3.55, h + 5.2, zz), (1, 0, 0)), mats=['Kunststoff', 'Kunststoff', 'Zink', 'Gold', 'Gold'])
        t.dreh(0, 0, [(1.4, 0), (1.5, 0.3), (1.0, 0.25), (0, 0.45)], 'Zink', segs=14, genau=True, achse=((x + 3.55, h + 11.4, zz), (1, 0, 0)))
    zz = m['z'] + m['t'] / 2 - 5.5
    if z.frei(5.2, zz, h, h + 9, r=4):
        t.dreh(5.2, zz, [(0, h), (3, h), (3, h + 0.8), (0, h + 0.8)], 'Nuss', segs=16)
        g = Teil('salzlampe', ursprung=(5.2, h + 0.8, zz), leben=[licht('puls', 0.55, 1.0, 7), schein('#ff9a50', 26, 0.4), nah('leucht', 30, von=0.6, bis=1.0)])
        rnd = random.Random(2)
        vs = g.dreh(5.2, zz, [(0, h + 0.8), (2.5, h + 0.8), (2.9, h + 2.4), (2.3, h + 5.0), (1.2, h + 7.2), (0, h + 7.8)], 'Bernstein', segs=9)
        for v in vs:
            v.co += V((rnd.uniform(-0.3, 0.3), rnd.uniform(-0.2, 0.2) if v.co.y > h + 1 else 0, rnd.uniform(-0.3, 0.3)))
    zz = m['z'] - m['t'] / 2 + 6
    if z.frei(5, zz, h, h + 20, r=4):
        yy = topf(t, 5, h, zz, 3.2, 5, 'TopfGelb')
        g = t
        pflanze_strauss(g, 5, yy, zz, random.Random(41), 13, 11, 2.0, 'oval', ('BlattMuster', 'Blatt', 'BlattTief'), 'BlattTief', (0.7, 2.6), 0.5, 0.42,
                        passt=lambda q: q.x > 1.5 and z.frei(q.x, q.z, q.y - 3, q.y + 3, r=1.2))


def deko_ostwand(z):
    wo = Teil('deko_wand_o', eltern='wand_o')
    et = z.finde('esstisch')
    bild(wo, z, 'o', et['z'] - 34, 84, 20, 26, 'ballon', 'EicheHell')
    bild(wo, z, 'o', et['z'] - 60, 90, 14, 14, 'blumen', 'Gold')
    bild(wo, z, 'o', et['z'] - 60, 72, 14, 14, 'boegen', 'Weiss')
    bild(wo, z, 'o', et['z'] + 34, 86, 20, 26, 'mond', 'Nuss')
    # schmales Bord mit Tassen über der Eisenbahn
    m = mausloch_z(z)
    wandklotz(wo, z, 'o', m - 18, m + 18, 52, 53.2, 0, 6.5, 'EicheHell', r=0.4, fo=0.3, n=2, m=1)
    for k, mt in enumerate(('Kissen1', 'TopfBlau', 'TopfGelb', 'TopfPetrol')):      # Tassen am Haken
        zz = m - 12 + k * 8
        x = z.B - 5
        wo.rohr([(x, 52, zz), (x, 51.2, zz), (x - 0.5, 50.8, zz)], 0.16, 'Messing', n=4)
        wo.dreh(0, 0, [(0, 0), (1.6, 0), (1.9, 0.5), (2.0, 3.6), (1.75, 3.6), (1.6, 0.6), (0, 0.5)], mt, segs=16, achse=((x - 1.4, 47.4, zz), (-1, 0.25, 0)))
        wo.rohr([(x - 1.8, 49.1, zz), (x - 2.0, 50.8, zz), (x - 3.6, 51.0, zz), (x - 4.2, 49.6, zz)], 0.3, mt, n=6)
    rnd = random.Random(14)
    for k, (dz, mt, art) in enumerate(((-14, 'TopfRosa', 0), (-5, 'TopfWeiss', 1), (4, 'TopfPetrol', 2), (13, 'TopfGelb', 1))):
        yy = topf(wo, z.B - 3.6, 53.2, m + dz, 2.3, 3.6, mt, segs=14)
        if art == 0:
            tulpen(wo, z.B - 3.6, yy, m + dz, rnd, 5, 6, ('BlueteBlau', 'BlueteMagenta'))
        elif art == 1:
            pflanze_strauss(wo, z.B - 3.6, yy, m + dz, rnd, 12, 4.4, 0.75, 'oval', ('BlattHell', 'Blatt'), 'BlattAder', (0.4, 2.0), 0.6, 0.35, passt=lambda q: q.x < z.B - 0.4)
        else:
            kaktus(wo, z.B - 3.6, yy, m + dz, 1, 0.85)


def deko_strickzeug_socken(z, t):
    """Aus raum.py übernommen: Ringelsocke vor dem Sofa im Autoblick, dazu Krümel auf dem Teppich."""
    sofa, tp = z.finde('^sofa$'), z.finde('teppich')
    ax, _, az = z.auto_pos
    p = frei_stelle(z, ax + (sofa['x'] - ax) * 0.3 + 6, az + (sofa['z'] - az) * 0.3, 6, y1=4)
    if p:
        y0 = tp['h'] if abs(p[0] - tp['x']) < tp['b'] / 2 and abs(p[1] - tp['z']) < tp['t'] / 2 else 0
        socke(t, p[0], p[1], y0, math.atan2(sofa['z'] - az, sofa['x'] - ax) + PI / 2 + 0.35, groesse=1.05)
    rnd = random.Random(42)
    for i in range(25):
        x, zz = tp['x'] + rnd.uniform(-tp['b'] / 2 + 10, tp['b'] / 2 - 10), tp['z'] + tp['t'] / 2 - rnd.uniform(3, 18)
        if z.frei(x, zz, 0, 2, r=0.5) and z.frei_moebel(x, zz, 0.5):
            broesel(t, x, tp['h'], zz, 0.15 + 0.4 * rnd.random() ** 2, 'Kruemel' if i % 3 else 'Keks')


def leben_und_deko(z):
    kies_sperren(z)
    boden, tische = Teil('deko_boden'), Teil('deko_tische')
    # Große Dinge zuerst, sie melden ihren Platz in z.kram an
    deko_strickzeug_socken(z, boden)
    deko_nordwand(z, boden)
    m = deko_eisenbahn(z)
    stuhl = deko_schaukelstuhl(z)
    deko_gitarre(z, boden)
    deko_garderobe(z, boden)
    funde = {'Mauseloch': (z.B, m)}
    funde.update(deko_entdeckungen(z, boden))
    deko_zuschauer(z, boden)
    deko_teppich(z, boden)
    deko_ecken(z, boden, stuhl)
    deko_unter_moebeln(z, boden)
    # Möbel und Wände
    deko_fensterbank(z, tische)
    deko_kommode(z)
    deko_wandteppich(z)
    deko_regal(z)
    deko_sofa(z, tische)
    deko_couchtisch(z, tische)
    deko_lowboard(z, tische)
    deko_esstisch(z, tische)
    deko_ostwand(z)
    deko_pendelleuchte(z)
    deko_luft(z)
    print('  Entdeckungen: ' + ', '.join(f'{n} ({x:.0f}, {zz:.0f})' for n, (x, zz) in funde.items()))


def kleinkram(z):
    """Ersetzt den Kleinkram aus raum.py: Socke und Krümel bleiben, alles Weitere steht in leben_und_deko."""
    with sparsam():
        leben_und_deko(z)
