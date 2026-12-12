# Zeichnet die CoMsole-Kassette: das Aussehen jeder Spielkarte (und des App-Icons).
# Wird von packe.py und icon.py benutzt. Braucht nur Pillow.
#
# Maße in Pixeln, Karte 1000 × 1400 (5 : 7). 1 em im Entwurf = 40 px.
#   - Plastikgehäuse mit schräger Ecke oben links, Griffrillen und Einsteckpfeil
#   - Holo-Glitzerrahmen, darin das Spielbild (FENSTER) mit Titelschild
#   - Schwarzes Eckband oben rechts und unten der Schriftzug als grünes LCD
#   - Unten die Werte (Spieler · Art · MB) und bei Light-Karten das Schild „LIGHT / UNTER 15 MB“
import colorsys, json, os, random
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

B, H = 1000, 1400
FENSTER = (106, 270, 894, 1130)          # hier sitzt das Spielbild
GLITZER = (56, 220, 944, 1180)           # Holo-Rahmen um das Spielbild
QUADRAT = (0, 200, 1000, 1200)           # Ausschnitt, den die iPhone-Galerie quadratisch zeigt
PLASTIK = (170, 166, 156)                # #aaa69c, die eine Plastikfarbe
DUNKEL = (31, 30, 27)                    # #1f1e1b, Schrift auf dem Plastik
LCD_HELL, LCD_TIEF, LCD_PUNKT = (195, 209, 165), (165, 181, 134), (27, 36, 22)
GEHAEUSE = [(136, 0), (B, 0), (B, H - 56), (B - 56, H), (56, H), (0, H - 56), (0, 136)]

SCHRIFTEN = [  # fett und gut lesbar
  '/System/Library/Fonts/Supplemental/Arial Bold.ttf', 'C:/Windows/Fonts/arialbd.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/TTF/DejaVuSans-Bold.ttf',
]
def schrift(groesse):
  for s in SCHRIFTEN:
    if os.path.exists(s): return ImageFont.truetype(s, groesse)
  return ImageFont.load_default(groesse)

def passend(text, groesse, breite, klein=18):
  while groesse > klein and schrift(groesse).getlength(text) > breite: groesse -= 1
  return schrift(groesse)

_PIXEL = None
def pixelschrift():
  """Dieselbe 5×7-Schrift wie die LCD-Anzeige der CoMsole (docs/pixelschrift.js)."""
  global _PIXEL
  if _PIXEL is None:
    pfad = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'pixelschrift.js')
    t = open(pfad, encoding='utf-8').read()
    _PIXEL = json.loads(t[t.index('{'):t.rindex('}') + 1])
  return _PIXEL

def maske(form, groesse=(B, H), fein=3):
  """Weiche Maske aus einem Polygon oder abgerundeten Rechteck (feiner gezeichnet, dann verkleinert)."""
  w, h = groesse
  m = Image.new('L', (w * fein, h * fein), 0)
  d = ImageDraw.Draw(m)
  if form[0] == 'poly': d.polygon([(x * fein, y * fein) for x, y in form[1]], fill=255)
  else:
    _, (x0, y0, x1, y1), r = form
    d.rounded_rectangle((x0 * fein, y0 * fein, x1 * fein - 1, y1 * fein - 1), r * fein, fill=255)
  return m.resize(groesse, Image.LANCZOS)

def verschoben(m, dx, dy):
  n = Image.new('L', m.size, 0); n.paste(m, (dx, dy)); return n

def kante(m, dx, dy, weich):
  """Streifen entlang der Kante, die der Verschiebung entgegen liegt (für Licht und Schatten)."""
  return ImageChops.subtract(m, verschoben(m, dx, dy)).filter(ImageFilter.GaussianBlur(weich))

def farbe_mit(alpha, rgb):
  lage = Image.new('RGBA', alpha.size, rgb + (0,)); lage.putalpha(alpha); return lage

def staerke(m, faktor):
  return m.point(lambda v: int(v * faktor))

def plastik(w, h, saat=7):
  """Ein Grau mit „altem Kunststoff“: grobe Wolken und feine Körnung."""
  wolken = Image.effect_noise((max(1, w // 70), max(1, h // 70)), 5).resize((w, h), Image.BICUBIC)
  korn = Image.effect_noise((w, h), 6)
  kanaele = []
  for c in PLASTIK:
    k = Image.new('L', (w, h), c)
    k = ImageChops.add(k, wolken, 1, -128)
    k = ImageChops.add(k, korn, 1, -128)
    kanaele.append(k)
  bild = Image.merge('RGB', kanaele)
  r = random.Random(saat); d = ImageDraw.Draw(bild, 'RGBA')
  for _ in range(w * h // 2600):  # dunkle Einschlüsse im Kunststoff
    x, y, s = r.uniform(0, w), r.uniform(0, h), r.uniform(.6, 1.6)
    d.ellipse((x, y, x + s, y + s), fill=(70, 66, 60, r.randint(30, 80)))
  return bild.convert('RGBA')

def holo(w, h, saat=3):
  """Holo-Glitzer: Pastell-Regenbogen, schräge Farbbänder, Glanzstreifen und dichte Funken. Keine Sterne."""
  kw, kh = w // 8, h // 8
  klein = Image.new('RGB', (kw, kh))
  px = klein.load()
  import math
  for y in range(kh):
    for x in range(kw):
      a = (math.degrees(math.atan2(y - kh * .55, x - kw * .45)) + 200) % 360 / 360
      band = ((x * 8 * math.cos(math.radians(120)) + y * 8 * math.sin(math.radians(120))) / 600) % 1
      r1, g1, b1 = colorsys.hsv_to_rgb(a, .5, 1)
      r2, g2, b2 = colorsys.hsv_to_rgb(band, .55, 1)
      px[x, y] = (int((r1 * .78 + r2 * .22) * 255), int((g1 * .78 + g2 * .22) * 255), int((b1 * .78 + b2 * .22) * 255))
  bild = klein.resize((w, h), Image.BICUBIC).convert('RGBA')
  glanz = Image.new('L', (w, h), 0); gd = ImageDraw.Draw(glanz)
  for i in range(-h, w, 3):  # schräger Glanzstreifen
    t = abs(((i + h) / (w + h)) - .42)
    gd.line((i, h, i + h * .47, 0), fill=max(0, int(150 - t * 900)), width=3)
  bild = Image.alpha_composite(bild, farbe_mit(glanz.filter(ImageFilter.GaussianBlur(18)), (255, 255, 255)))
  funken = Image.new('RGBA', (w, h), (0, 0, 0, 0)); fd = ImageDraw.Draw(funken)
  r = random.Random(saat)
  farben = [(255, 255, 255), (255, 246, 176), (176, 246, 255), (255, 190, 225), (200, 255, 210)]
  for _ in range(w * h // 120):
    x, y, s = r.uniform(0, w), r.uniform(0, h), r.choice((1, 1, 1.5, 2, 2.5))
    fd.ellipse((x, y, x + s, y + s), fill=r.choice(farben) + (r.randint(120, 255),))
  return Image.alpha_composite(bild, funken)

def lcd(text, punkt, rand=None, geister=True, klar=False):
  """Grünes LCD-Feld mit dunkler Pixelschrift und Gehäuserahmen. Gibt ein RGBA-Bild zurück.
  klar=True: statt 5×7-Punkten eine fette, glatte Schrift, die Texterkennung (Fotos-Suche) sicher liest."""
  zeichen = pixelschrift()
  spalten = len(text) * 6 - 1
  pad_x, pad_y = punkt * 1.3, punkt * 1.1
  rand = punkt * .9 if rand is None else rand
  fw, fh = spalten * punkt + 2 * pad_x, 7 * punkt + 2 * pad_y
  if klar:
    f = schrift(int(punkt * 9))
    fw = f.getlength(text) + 2 * pad_x
  w, h = int(round(fw + 2 * rand)), int(round(fh + 2 * rand))
  bild = Image.new('RGBA', (w, h), (0, 0, 0, 0))
  d = ImageDraw.Draw(bild, 'RGBA')
  d.rounded_rectangle((0, 0, w - 1, h - 1), rand * 1.4, fill=(46, 46, 51, 255))
  d.rounded_rectangle((0, 0, w - 1, h - 1), rand * 1.4, outline=(78, 78, 84, 255), width=max(1, int(rand / 5)))
  feld = Image.new('RGB', (int(fw), int(fh)))
  fd = ImageDraw.Draw(feld, 'RGBA')
  for y in range(int(fh)):
    t = y / max(1, fh - 1)
    fd.line((0, y, fw, y), fill=tuple(int(LCD_HELL[i] * (1 - t) + LCD_TIEF[i] * t) for i in range(3)) + (255,))
  raster = max(2, punkt / 3)
  x = 0.0
  while x < fw:  # feines Pixelraster
    fd.line((x, 0, x, fh), fill=(0, 0, 0, 12)); x += raster
  y = 0.0
  while y < fh:
    fd.line((0, y, fw, y), fill=(0, 0, 0, 12)); y += raster
  gross = punkt * .86
  if klar:
    mitte = (fw / 2, fh / 2)
    fd.text((mitte[0] + punkt * .15, mitte[1] + punkt * .15), text, font=f, fill=LCD_PUNKT + (40,), anchor='mm')
    fd.text(mitte, text, font=f, fill=LCD_PUNKT + (255,), anchor='mm')
  for n, ch in enumerate('' if klar else text):
    g = zeichen.get(ch) or zeichen.get(ch.upper()) or zeichen['?']
    for zy, zeile in enumerate(g):
      for zx, an in enumerate(zeile):
        px, py = pad_x + (n * 6 + zx) * punkt, pad_y + zy * punkt
        if an == '#':
          fd.rectangle((px + punkt * .12, py + punkt * .12, px + gross + punkt * .12, py + gross + punkt * .12), fill=LCD_PUNKT + (40,))
          fd.rectangle((px, py, px + gross, py + gross), fill=LCD_PUNKT + (255,))
        elif geister:
          fd.rectangle((px, py, px + gross, py + gross), fill=LCD_PUNKT + (14,))
  schatten = Image.new('L', feld.size, 0)
  ImageDraw.Draw(schatten).rectangle((0, 0, feld.size[0], punkt * .6), fill=90)
  feld = Image.alpha_composite(feld.convert('RGBA'), farbe_mit(schatten.filter(ImageFilter.GaussianBlur(punkt * .4)), (0, 0, 0)))
  fm = maske(('rr', (0, 0, feld.size[0], feld.size[1]), rand * .7), feld.size, 2)
  bild.paste(feld, (int(rand), int(rand)), fm)
  return bild

def eckband():
  """Schwarzes Band quer über die Ecke oben rechts, darin der Schriftzug als LCD."""
  w, h = 640, 108
  band = Image.new('RGBA', (w, h), (17, 17, 17, 255))
  d = ImageDraw.Draw(band)
  d.rectangle((0, 0, w, 5), fill=(255, 255, 255, 255)); d.rectangle((0, h - 6, w, h), fill=(255, 255, 255, 255))
  logo = lcd('CoMsole', 8)
  band.alpha_composite(logo, ((w - logo.width) // 2, (h - logo.height) // 2))
  gedreht = band.rotate(-45, resample=Image.BICUBIC, expand=True)
  lage = Image.new('RGBA', (B, H), (0, 0, 0, 0))
  lage.paste(gedreht, (736 - gedreht.width // 2, 146 - gedreht.height // 2), gedreht)
  schatten = lage.getchannel('A').filter(ImageFilter.GaussianBlur(8))
  unten = Image.new('RGBA', (B, H), (0, 0, 0, 0))
  unten.paste(farbe_mit(staerke(schatten, .5), (0, 0, 0)), (4, 8))
  return Image.alpha_composite(unten, lage)

def light_schild():
  w, h = 176, 104
  s = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
  d.rounded_rectangle((3, 3, w - 4, h - 4), 14, outline=DUNKEL + (255,), width=5)
  f1, f2 = schrift(40), schrift(19)
  d.text((w / 2, 42), 'LIGHT', font=f1, fill=DUNKEL, anchor='mm')
  d.text((w / 2, 76), 'UNTER 15 MB', font=f2, fill=DUNKEL, anchor='mm')
  licht = Image.new('RGBA', (w, h), (0, 0, 0, 0)); licht.paste(farbe_mit(staerke(s.getchannel('A'), .3), (255, 255, 255)), (0, 2))
  return Image.alpha_composite(licht, s)

def kassette(titel='', werte='', light=False, mit_text=True):
  """Gibt (hinten, vorne, fenster_maske) zurück: hinten liegt unter dem Spielbild, vorne darüber."""
  gm = maske(('poly', GEHAEUSE))
  hinten = Image.new('RGBA', (B, H), (0, 0, 0, 0))
  hinten.paste(plastik(B, H), (0, 0), gm)
  ebene = Image.new('RGBA', (B, H), (0, 0, 0, 0))
  d = ImageDraw.Draw(ebene)
  # Griffrillen und Einsteckpfeil
  y = 44.0
  while y < 160:
    d.rectangle((184, y, 864, y + 7), fill=(122, 118, 109, 255))
    d.rectangle((184, y, 864, y + 2), fill=(96, 92, 84, 255))
    d.rectangle((184, y + 7, 864, y + 9.5), fill=(255, 255, 255, 70))
    y += 23.2
  pfeil = [(886, 84), (938, 84), (912, 124)]
  d.polygon([(x, y + 3) for x, y in pfeil], fill=(255, 255, 255, 70)); d.polygon(pfeil, fill=(125, 121, 112, 255))
  hinten.alpha_composite(ebene)
  # Holo-Rahmen, eingelassen
  rm = maske(('rr', GLITZER, 28))
  x0, y0, x1, y1 = GLITZER
  glitzer = Image.new('RGBA', (B, H), (0, 0, 0, 0)); glitzer.paste(holo(x1 - x0, y1 - y0), (x0, y0))
  hinten.paste(glitzer, (0, 0), rm)
  hinten.alpha_composite(farbe_mit(staerke(ImageChops.multiply(kante(ImageChops.invert(rm), 10, 12, 6), rm), .55), (0, 0, 0)))
  hinten.alpha_composite(farbe_mit(staerke(kante(rm, 8, 8, 3), .35), (60, 56, 50)))
  hinten.alpha_composite(farbe_mit(staerke(kante(rm, -6, -7, 3), .45), (255, 255, 255)))
  # Plastik plastisch: Licht oben links, Schatten unten rechts, sichtbare Dicke unten
  hinten.alpha_composite(farbe_mit(ImageChops.multiply(staerke(kante(gm, 9, 9, 5), .42), gm), (255, 255, 255)))
  hinten.alpha_composite(farbe_mit(ImageChops.multiply(staerke(kante(gm, -10, -14, 6), .5), gm), (0, 0, 0)))
  if mit_text:
    logo = lcd('CoMsole', 11, klar=True)  # glatt, damit die Fotos-Suche „CoMsole“ findet
    hinten.alpha_composite(farbe_mit(staerke(logo.getchannel('A'), .35), (255, 255, 255)), (68, 1206))
    hinten.alpha_composite(logo, (68, 1204))
    if light: hinten.alpha_composite(light_schild(), (B - 68 - 176, 1204 + (logo.height - 104) // 2))
    zeile = werte.upper()
    f = passend(zeile, 30, B - 136)
    yb = 1204 + logo.height + 16
    for dy, farbe in ((2, (255, 255, 255, 77)), (0, DUNKEL + (255,))):
      ebene = Image.new('RGBA', (B, H), (0, 0, 0, 0))
      ImageDraw.Draw(ebene).text((68, yb + dy), zeile, font=f, fill=farbe)
      hinten.alpha_composite(ebene)
  # Vorne: Glanz und Leuchten im Fenster, Titelschild, Eckband
  fm = maske(('rr', FENSTER, 14))
  vorne = Image.new('RGBA', (B, H), (0, 0, 0, 0))
  fx0, fy0, fx1, fy1 = FENSTER
  glanz = Image.new('L', (B, H), 0); gd = ImageDraw.Draw(glanz)
  for i in range(0, 600, 4):
    gd.line((fx0 + i - 300, fy0, fx0 - 300 + i - 400, fy0 + 400), fill=max(0, 46 - i // 13), width=4)
  vorne.alpha_composite(farbe_mit(ImageChops.multiply(glanz.filter(ImageFilter.GaussianBlur(10)), fm), (255, 255, 255)))
  innen = ImageChops.subtract(fm, fm.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(5)))
  vorne.alpha_composite(farbe_mit(staerke(innen, .6), (255, 255, 255)))
  if titel:
    platte = Image.new('L', (B, H), 0); pd = ImageDraw.Draw(platte)
    for i in range(120):
      pd.line((fx0, fy1 - 120 + i, fx1, fy1 - 120 + i), fill=int(200 * min(1, i / 70)))
    vorne.alpha_composite(farbe_mit(ImageChops.multiply(platte, fm), (8, 8, 10)))
    f = passend(titel, 56, fx1 - fx0 - 56, 24)
    d = ImageDraw.Draw(vorne)
    d.text((fx0 + 28, fy1 - 30 + 3), titel, font=f, fill=(0, 0, 0, 160), anchor='ls')
    d.text((fx0 + 28, fy1 - 30), titel, font=f, fill=(255, 255, 255, 255), anchor='ls')
  band = eckband()
  band.putalpha(ImageChops.multiply(band.getchannel('A'), gm))
  vorne.alpha_composite(band)
  return hinten, vorne, fm

def setze_bild(bild, groesse):
  """Spielbild randlos ins Fenster: so groß, dass es ganz füllt, mittig beschnitten."""
  w, h = groesse
  f = max(w / bild.width, h / bild.height)
  neu = bild.resize((max(w, round(bild.width * f)), max(h, round(bild.height * f))), Image.LANCZOS)
  x, y = (neu.width - w) // 2, (neu.height - h) // 2
  return neu.crop((x, y, x + w, y + h))

def zusammen(hinten, vorne, fm, bild):
  karte = hinten.copy()
  x0, y0, x1, y1 = FENSTER
  stueck = Image.new('RGBA', (B, H), (0, 0, 0, 0))
  stueck.paste(setze_bild(bild.convert('RGBA'), (x1 - x0, y1 - y0)), (x0, y0))
  karte.paste(stueck, (0, 0), ImageChops.multiply(fm, stueck.getchannel('A')))
  karte.alpha_composite(vorne)
  return karte
