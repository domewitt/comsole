# Zeichnet das App-Icon der CoMsole: die Kassette, im Glitzerfeld ein grünes LCD mit Pixel-M.
# Aufruf: python3 werkzeug/icon.py   (schreibt nach docs/symbole/)
# Eckig und deckend: iPhone und Android runden die Ecken selbst ab, Durchsichtiges würde schwarz.
import os, sys
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kassette as k

ZIEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'symbole')

def grund(n):
  g = Image.new('RGBA', (n, n))
  d = ImageDraw.Draw(g)
  for y in range(n):
    t = y / (n - 1)
    d.line((0, y, n, y), fill=(int(226 - 25 * t), int(222 - 26 * t), int(212 - 28 * t), 255))
  korn = Image.effect_noise((n, n), 5).convert('L')
  return Image.blend(g, Image.merge('RGBA', [korn, korn, korn, Image.new('L', (n, n), 255)]), .06)

def kassette_bild():
  hinten, vorne, fm = k.kassette(mit_text=False)
  x0, y0, x1, y1 = k.FENSTER
  m = k.lcd('M', 70, rand=0, geister=True)
  feld = Image.new('RGBA', (x1 - x0, y1 - y0), k.LCD_TIEF + (255,))
  feld.alpha_composite(m.resize((x1 - x0, y1 - y0), Image.LANCZOS))
  karte = k.zusammen(hinten, vorne, fm, feld)
  return karte.crop((0, 0, k.B, 1200))  # ohne den leeren Streifen unten

def icon(n, anteil):
  bild = grund(n)
  karte = kassette_bild()
  h = int(n * anteil); w = int(karte.width * h / karte.height)
  karte = karte.resize((w, h), Image.LANCZOS)
  x, y = (n - w) // 2, (n - h) // 2
  schatten = Image.new('L', (n, n), 0); schatten.paste(karte.getchannel('A'), (x + n // 90, y + n // 50))
  schatten = schatten.filter(ImageFilter.GaussianBlur(n / 80)).point(lambda v: v * 0.45)
  bild.alpha_composite(k.farbe_mit(schatten, (0, 0, 0)))
  bild.alpha_composite(karte, (x, y))
  return bild.convert('RGB')

os.makedirs(ZIEL, exist_ok=True)
gross = icon(1024, .84)
for name, n in [('apple-touch-icon.png', 180), ('symbol-192.png', 192), ('symbol-512.png', 512)]:
  gross.resize((n, n), Image.LANCZOS).save(os.path.join(ZIEL, name), optimize=True)
icon(1024, .66).resize((512, 512), Image.LANCZOS).save(os.path.join(ZIEL, 'symbol-maskable-512.png'), optimize=True)
print('Icons geschrieben nach', os.path.normpath(ZIEL))
