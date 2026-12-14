# Zeichnet die Platine hinter der milchigen Scheibe der CoMsole. Aufruf: python3 werkzeug/platine.py docs/platine.svg
import random, sys
random.seed(7)
W, H = 900, 1600
o = []
a = o.append
a(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice">')
a('''<defs>
<linearGradient id="grund" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2c6e4f"/><stop offset="1" stop-color="#1b4c36"/></linearGradient>
<linearGradient id="chip" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2c30"/><stop offset="1" stop-color="#121316"/></linearGradient>
<linearGradient id="zelle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a7bd5"/><stop offset=".45" stop-color="#9fc4ff"/><stop offset="1" stop-color="#1f4f99"/></linearGradient>
<linearGradient id="zellkopf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a8f94"/><stop offset=".5" stop-color="#e6e9ec"/><stop offset="1" stop-color="#6c7176"/></linearGradient>
<radialGradient id="knopfzelle"><stop offset="0" stop-color="#f4f6f8"/><stop offset=".7" stop-color="#b9bfc5"/><stop offset="1" stop-color="#7d838a"/></radialGradient>
<radialGradient id="elko"><stop offset="0" stop-color="#4c5a78"/><stop offset=".8" stop-color="#1d2436"/><stop offset="1" stop-color="#0b0e16"/></radialGradient>
<radialGradient id="glimm"><stop offset="0" stop-color="#ff6a1a" stop-opacity=".9"/><stop offset="1" stop-color="#ff6a1a" stop-opacity="0"/></radialGradient>
<radialGradient id="glimmg"><stop offset="0" stop-color="#5dff8a" stop-opacity=".9"/><stop offset="1" stop-color="#5dff8a" stop-opacity="0"/></radialGradient>
<pattern id="maske" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="none"/><circle cx="1" cy="1" r=".6" fill="#ffffff10"/></pattern>
</defs>''')
a(f'<rect width="{W}" height="{H}" fill="url(#grund)"/><rect width="{W}" height="{H}" fill="url(#maske)"/>')
CU = '#d4ad55'
def text(x, y, t, size=14, anchor='start', fill='#e9efe9', op=.8, rot=0):
    tr = f' transform="rotate({rot} {x} {y})"' if rot else ''
    a(f'<text x="{x}" y="{y}" font-family="Arial Narrow,Arial,sans-serif" font-weight="700" font-size="{size}" fill="{fill}" fill-opacity="{op}" text-anchor="{anchor}" letter-spacing="1"{tr}>{t}</text>')
def via(x, y, r=5):
    a(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{CU}"/><circle cx="{x}" cy="{y}" r="{r*.45:.1f}" fill="#0d2a1d"/>')

# Leiterbahnen: rechtwinklig mit 45°-Knicken, viele davon in Bündeln
for _ in range(70):
    x, y = random.randrange(20, W - 20, 10), random.randrange(20, H - 20, 10)
    pts = [(x, y)]
    for _ in range(random.randint(2, 5)):
        d = random.choice([(1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, 1), (1, -1), (-1, -1)])
        L = random.randrange(40, 260, 10)
        x = min(W - 10, max(10, x + d[0] * L)); y = min(H - 10, max(10, y + d[1] * L))
        pts.append((x, y))
    w = random.choice([2, 2, 3, 4, 6])
    a(f'<polyline points="{" ".join(f"{p[0]},{p[1]}" for p in pts)}" fill="none" stroke="{CU}" stroke-opacity=".55" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>')
    via(*pts[0], 4 + w / 2); via(*pts[-1], 4 + w / 2)
# Bündel paralleler Bahnen
for bx, by, n, l, dx, dy in [(80, 520, 9, 300, 1, 0), (600, 300, 8, 260, 0, 1), (120, 1180, 10, 420, 1, 0), (820, 700, 7, 380, 0, 1)]:
    for i in range(n):
        ox, oy = (0, i * 9) if dx else (i * 9, 0)
        x1, y1 = bx + ox, by + oy
        a(f'<path d="M{x1} {y1} l{l*dx} {l*dy} l{30*(dy or 1)} {30}" fill="none" stroke="{CU}" stroke-opacity=".6" stroke-width="3"/>')

# Flachbandkabel von oben zum Kartensteckplatz
a('<g>')
for i in range(14):
    c = '#c9473c' if i == 0 else ('#d8dcdf' if i % 2 else '#b9bec2')
    a(f'<rect x="{330 + i*8}" y="0" width="8" height="330" fill="{c}"/>')
a('<rect x="322" y="322" width="128" height="40" rx="4" fill="#202226"/><rect x="330" y="330" width="112" height="10" fill="#555b61"/>')
text(386, 384, 'J3 KARTE', 13, 'middle')
a('</g>')

# Hauptprozessor mit Beinchen
def chip(x, y, w, h, beine_x, beine_y, name, sub='', tz=13):
    for i in range(beine_x):
        px = x + 10 + i * (w - 20) / max(1, beine_x - 1)
        a(f'<rect x="{px-2:.1f}" y="{y-9}" width="4" height="9" fill="#cfd3d6"/><rect x="{px-2:.1f}" y="{y+h}" width="4" height="9" fill="#cfd3d6"/>')
    for i in range(beine_y):
        py = y + 10 + i * (h - 20) / max(1, beine_y - 1)
        a(f'<rect x="{x-9}" y="{py-2:.1f}" width="9" height="4" fill="#cfd3d6"/><rect x="{x+w}" y="{py-2:.1f}" width="9" height="4" fill="#cfd3d6"/>')
    a(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="5" fill="url(#chip)"/><circle cx="{x+12}" cy="{y+12}" r="4" fill="#3c3f44"/>')
    text(x + w / 2, y + h / 2, name, tz, 'middle', '#c8ccd0', .85)
    if sub: text(x + w / 2, y + h / 2 + tz + 4, sub, tz * .75, 'middle', '#9da3a8', .8)
chip(470, 780, 230, 230, 18, 18, 'CoMsole', 'CMS-1 · 2026', 26)
text(585, 1045, 'U1', 15, 'middle')
chip(110, 800, 150, 64, 12, 0, 'RAM 512', '', 15); chip(110, 900, 150, 64, 12, 0, 'RAM 512', '', 15)
text(185, 990, 'U2  U3', 13, 'middle')
chip(640, 470, 110, 70, 8, 0, 'FUNK', '2,4 GHz', 14)
chip(300, 1080, 90, 90, 7, 7, 'TON', '', 14)

# Antenne (Zickzack) rechts oben
d = 'M780 420 ' + ' '.join(f'l0 -{30} l{20 if i%2==0 else -20} 0' for i in range(9))
a(f'<path d="{d}" fill="none" stroke="{CU}" stroke-width="5" stroke-opacity=".85"/>')
text(790, 130, 'ANT', 13)

# Quarz
a('<rect x="380" y="640" width="74" height="28" rx="14" fill="#cfd5da" stroke="#8b939a" stroke-width="2"/><rect x="392" y="648" width="50" height="12" rx="6" fill="#eef1f3"/>')
text(417, 690, 'Y1 32MHz', 11, 'middle')

# Elkos
for cx, cy, r, n in [(140, 640, 30, 'C1'), (220, 680, 22, 'C2'), (760, 1080, 34, 'C3'), (420, 1300, 26, 'C4'), (90, 1060, 20, 'C5'), (820, 880, 18, 'C6')]:
    a(f'<circle cx="{cx}" cy="{cy}" r="{r+4}" fill="none" stroke="#e9efe9" stroke-opacity=".5" stroke-width="2"/>')
    a(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#elko)"/><path d="M{cx-r*.7:.0f} {cy-r*.7:.0f} A{r} {r} 0 0 1 {cx+r*.7:.0f} {cy-r*.7:.0f}" fill="none" stroke="#a9b6d0" stroke-width="5" stroke-opacity=".7"/>')
    a(f'<path d="M{cx-r*.45:.0f} {cy} h{r*.9:.0f} M{cx} {cy-r*.45:.0f} v{r*.9:.0f}" stroke="#9aa5bd" stroke-width="2" stroke-opacity=".5"/>')
    text(cx, cy + r + 20, n, 12, 'middle')

# SMD-Widerstände und Kondensatoren in Reihen
for gx, gy, n, vert in [(300, 520, 8, False), (520, 1080, 10, False), (60, 300, 7, True), (720, 1300, 6, False), (480, 420, 6, True), (250, 1480, 9, False)]:
    for i in range(n):
        x, y = (gx, gy + i * 18) if vert else (gx + i * 22, gy)
        w, h = (16, 8) if not vert else (16, 8)
        col = random.choice(['#1d1e20', '#c9b98d', '#8a5a3a'])
        a(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{col}"/><rect x="{x}" y="{y}" width="3" height="{h}" fill="#dfe3e6"/><rect x="{x+w-3}" y="{y}" width="3" height="{h}" fill="#dfe3e6"/>')
    text(gx, gy - 8 if not vert else gy - 10, random.choice(['R4–R11', 'C9–C18', 'R20', 'L2', 'R7']), 11)

# Stiftleiste 2×10
for i in range(10):
    for j in range(2):
        x, y = 560 + i * 20, 1180 + j * 20
        a(f'<rect x="{x-7}" y="{y-7}" width="14" height="14" fill="#222" /><rect x="{x-3}" y="{y-3}" width="6" height="6" fill="#e8c96a"/>')
text(560, 1160, 'J5 ERWEITERUNG', 12)

# Batteriefach: zwei Mignon-Zellen
for i, y in enumerate((1290, 1385)):
    a(f'<rect x="60" y="{y}" width="300" height="80" rx="12" fill="url(#zelle)"/><rect x="350" y="{y+22}" width="22" height="36" rx="4" fill="url(#zellkopf)"/>')
    a(f'<rect x="60" y="{y}" width="60" height="80" rx="12" fill="url(#zellkopf)"/>')
    text(220, y + 50, '1,5 V  AA', 22, 'middle', '#ffffff', .9)
    a(f'<path d="M50 {y-6} h340 M50 {y+86} h340" stroke="#0e2a1e" stroke-width="3"/>')
text(60, 1500, 'BAT 2 × AA', 14)

# Knopfzelle
a('<circle cx="760" cy="1230" r="48" fill="url(#knopfzelle)" stroke="#5f666d" stroke-width="3"/>')
text(760, 1238, '+ CR2032', 13, 'middle', '#3a4046', .9)

# Lautsprecher mit Lochgitter
a('<circle cx="700" cy="1460" r="86" fill="#141517"/><circle cx="700" cy="1460" r="74" fill="#1f2125"/>')
for rr, n in ((0, 1), (16, 8), (32, 14), (48, 20), (63, 26)):
    for i in range(n):
        import math
        t = 2 * math.pi * i / n
        a(f'<circle cx="{700 + rr*math.cos(t):.1f}" cy="{1460 + rr*math.sin(t):.1f}" r="4" fill="#060607"/>')
text(700, 1570, 'SP1  8 Ω', 13, 'middle')

# Vibrationsmotor
a('<rect x="470" y="1390" width="90" height="40" rx="20" fill="#b7bcc0" stroke="#7d848a" stroke-width="2"/><rect x="555" y="1400" width="22" height="20" rx="4" fill="#d9a03c"/>')
text(515, 1450, 'M1 RÜTTLER', 11, 'middle')

# USB-C unten
a('<rect x="400" y="1555" width="100" height="40" rx="10" fill="#c4c9cd" stroke="#868d93" stroke-width="2"/><rect x="418" y="1567" width="64" height="14" rx="7" fill="#25272b"/>')

# LEDs mit Leuchten
for cx, cy, g in [(250, 220, 'glimm'), (280, 220, 'glimmg'), (840, 560, 'glimm')]:
    a(f'<circle cx="{cx}" cy="{cy}" r="22" fill="url(#{g})"/><rect x="{cx-6}" y="{cy-4}" width="12" height="8" rx="2" fill="#fff8f0"/>')
text(232, 260, 'D1  D2', 11)

# Schraubdome
for cx, cy in [(40, 40), (W - 40, 40), (40, H - 40), (W - 40, H - 40), (450, 740)]:
    a(f'<circle cx="{cx}" cy="{cy}" r="20" fill="#0f2c1f" stroke="{CU}" stroke-width="5"/><circle cx="{cx}" cy="{cy}" r="9" fill="#c8ccd0"/><path d="M{cx-5} {cy} h10 M{cx} {cy-5} v10" stroke="#5c6268" stroke-width="2"/>')

# Beschriftung der Platine
text(70, 120, 'CoMsole MAINBOARD', 30, op=.75)
text(70, 150, 'REV 2.1 · KARTE REIN, SPIEL AN', 15, op=.6)
text(860, 1540, 'TESTPUNKTE', 11, 'end', op=.6)
for i in range(5): via(760 + i * 22, 1515, 6)
text(70, 760, 'TP1', 11, op=.6); via(110, 756, 6)
text(840, 980, '⚡ 3V3', 13, 'end', '#ffd27a', .85)
a('</svg>')
open(sys.argv[1], 'w').write('\n'.join(o))
