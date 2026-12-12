# Presst eine Spielkarte: Bild vorne (mit CoMsole-Rahmen), Spielordner als ZIP hinten dran.
# Aufruf: python3 packe.py kartenbild.png spiel-ordner/ meinspiel.spiel.png
# Braucht Pillow (pip install pillow). Das Kartenbild darf bewegt sein (APNG).
#
# Jede Karte bekommt denselben Rahmen, damit man sie in der Galerie sofort erkennt
# und über die Bildersuche nach „CoMsole“ findet. Siehe karten/FORMAT.md.
import io, json, os, sys, zipfile
from PIL import Image, ImageDraw, ImageFont, ImageSequence
from PIL.PngImagePlugin import PngInfo

MB = 1048576
LIGHT, GRENZE = 15 * MB, 30 * MB
PFLICHT = ['index.html', 'spiel.json', 'REGELN.md']

# Rahmen, Format 1. Maße in Pixeln, Karte 1000 × 1400 (5 : 7)
B, H = 1000, 1400
RAND = 56                       # Breite des roten Rahmens
FENSTER = (RAND, RAND, B - RAND, 1080)  # hier sitzt das Kartenbild
ROT, NAVY, HELL = '#ff5a3c', '#0e2744', '#e9eef5'
MARKE = 'rahmen-1'

SCHRIFTEN = [  # fett und gut lesbar, damit die Bildersuche den Schriftzug sicher erkennt
  '/System/Library/Fonts/Supplemental/Arial Black.ttf', '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
  'C:/Windows/Fonts/ariblk.ttf', 'C:/Windows/Fonts/arialbd.ttf',
  '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/TTF/DejaVuSans-Bold.ttf',
]
def schrift(groesse):
  for s in SCHRIFTEN:
    if os.path.exists(s): return ImageFont.truetype(s, groesse)
  return ImageFont.load_default(groesse)

def passend(text, groesse, breite):
  while groesse > 20 and schrift(groesse).getlength(text) > breite: groesse -= 2
  return schrift(groesse)

def rahmen(titel, light):
  """Alles außer dem Kartenbild: einmal zeichnen, dann über jedes Einzelbild legen."""
  r = Image.new('RGBA', (B, H), ROT)
  d = ImageDraw.Draw(r)
  x0, y0, x1, y1 = FENSTER
  d.rectangle(FENSTER, fill=(0, 0, 0, 0))
  # Rillen an beiden Seiten wie bei einem Spielmodul – auch im quadratischen Galerie-Ausschnitt sichtbar
  for y in range(y0 + 60, y1 - 40, 30):
    d.rectangle((14, y, RAND - 14, y + 10), fill=NAVY)
    d.rectangle((B - RAND + 14, y, B - 14, y + 10), fill=NAVY)
  # Schild unten: Titel und der Schriftzug CoMsole
  d.rounded_rectangle((x0, y1 + 24, x1, H - RAND), 18, fill=NAVY)
  t = passend(titel, 54, x1 - x0 - (220 if light else 60))
  d.text((x0 + 30, y1 + 52), titel, font=t, fill=HELL)
  if light:
    lt = schrift(34)
    w = lt.getlength('LIGHT')
    d.rounded_rectangle((x1 - 30 - w - 28, y1 + 50, x1 - 30, y1 + 104), 8, fill=HELL)
    d.text((x1 - 30 - w - 14, y1 + 77), 'LIGHT', font=lt, fill=NAVY, anchor='lm')
  logo = schrift(140)
  teile = [('Co', HELL), ('M', ROT), ('sole', HELL)]
  breite = sum(logo.getlength(s) for s, _ in teile)
  x, y = (B - breite) / 2, H - RAND - 26
  for s, farbe in teile:
    d.text((x, y), s, font=logo, fill=farbe, anchor='ls')
    x += logo.getlength(s)
  return r

def einzelbild(bild, oben, schon_gerahmt):
  bild = bild.convert('RGBA')
  if schon_gerahmt and bild.size == (B, H): bild = bild.crop(FENSTER)  # Remix einer fertigen Karte
  x0, y0, x1, y1 = FENSTER
  w, h = x1 - x0, y1 - y0
  f = min(w / bild.width, h / bild.height)
  klein = bild.resize((round(bild.width * f), round(bild.height * f)), Image.LANCZOS)
  karte = Image.new('RGBA', (B, H), NAVY)
  karte.alpha_composite(klein, (x0 + (w - klein.width) // 2, y0 + (h - klein.height) // 2))
  karte.alpha_composite(oben)
  return karte.convert('RGB')

# Angaben fürs Fotoalbum. Kein Aufnahmedatum: Dann gilt der Tag, an dem jemand die Karte speichert,
# und sie steht in der Galerie vorne. Alte Angaben aus dem Ausgangsbild (z. B. ein echter Ort) fallen weg.
# Ort: COM SOLE nach Buchstaben im Alphabet. C3 O15 M13 → 31,513° N, S19 O15 L12 E5 → 19,15125° O.
# Der Punkt liegt im Mittelmeer (Große Syrte), alle Karten sammeln sich dort auf der Weltkarte.
BREITE, LAENGE = 31.513, 19.15125
ORT_ERKLAERUNG = ('Der Ort 31,513° N, 19,15125° O ist kein echter Aufnahmeort, sondern ein Easter Egg: '
                  'COM SOLE nach Buchstaben im Alphabet (C3 O15 M13 / S19 O15 L12 E5). '
                  'So sammeln sich alle CoMsole-Karten an einem Punkt im Mittelmeer.')
ORT_ASCII = ('Location 31.513 N, 19.15125 E is not a real place of capture but an easter egg: '
             'COM SOLE as letters of the alphabet (C3 O15 M13 / S19 O15 L12 E5). '
             'All CoMsole cards gather at one point in the Mediterranean Sea.')

def grad(wert):
  g = int(wert); m = int((wert - g) * 60); s = round(((wert - g) * 60 - m) * 60, 2)
  return (g, m, s)

def exif_daten(titel):
  e = Image.Exif()
  e[0x010E] = f'CoMsole Spielkarte: {titel}'  # Bildbeschreibung
  e[0x010F] = 'CoMsole'                         # Hersteller
  e[0x0110] = 'Spielkarte'                      # Modell
  e[0x0131] = 'CoMsole Kartenpresse'            # Software
  e.get_ifd(0x8769)[0x9286] = b'ASCII\x00\x00\x00' + ORT_ASCII.encode('ascii')  # Benutzerkommentar
  gps = e.get_ifd(0x8825)
  gps.update({0: b'\x02\x03\x00\x00', 1: 'N', 2: grad(BREITE), 3: 'E', 4: grad(LAENGE)})
  return e.tobytes()

def xmp_daten(titel):
  t = titel.replace('&', '&amp;').replace('<', '&lt;')
  return f'''<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:exif="http://ns.adobe.com/exif/1.0/">
<dc:title><rdf:Alt><rdf:li xml:lang="x-default">{t} – CoMsole</rdf:li></rdf:Alt></dc:title>
<dc:description><rdf:Alt><rdf:li xml:lang="x-default">CoMsole Spielkarte: {t}. Als Datei verschicken, nicht als Foto.</rdf:li></rdf:Alt></dc:description>
<exif:UserComment><rdf:Alt><rdf:li xml:lang="x-default">{ORT_ERKLAERUNG}</rdf:li></rdf:Alt></exif:UserComment>
<dc:subject><rdf:Bag><rdf:li>CoMsole</rdf:li><rdf:li>Spielkarte</rdf:li></rdf:Bag></dc:subject>
<exif:GPSLatitude>31,30.78N</exif:GPSLatitude><exif:GPSLongitude>19,9.075E</exif:GPSLongitude>
</rdf:Description></rdf:RDF></x:xmpmeta>'''

def kartenbild(pfad, titel, light):
  quelle = Image.open(pfad)
  gerahmt = quelle.info.get('CoMsole') == MARKE
  oben = rahmen(titel, light)
  info = PngInfo()
  info.add_text('CoMsole', MARKE)
  info.add_text('Title', f'{titel} – CoMsole Spielkarte')
  info.add_text('Description', f'CoMsole Spielkarte: {titel}. Als Datei verschicken, nicht als Foto.')
  info.add_itxt('Comment', ORT_ERKLAERUNG)
  info.add_itxt('XML:com.adobe.xmp', xmp_daten(titel))
  exif = exif_daten(titel)
  aus = io.BytesIO()
  if getattr(quelle, 'is_animated', False):
    bilder, dauer = [], []
    for b in ImageSequence.Iterator(quelle):
      bilder.append(einzelbild(b, oben, gerahmt)); dauer.append(b.info.get('duration', 100))
    bilder[0].save(aus, 'PNG', save_all=True, append_images=bilder[1:], duration=dauer,
                   loop=quelle.info.get('loop', 0), pnginfo=info, exif=exif, optimize=True)
  else:
    einzelbild(quelle, oben, gerahmt).save(aus, 'PNG', pnginfo=info, exif=exif, optimize=True)
  return aus.getvalue()

def packe_zip(ordner, ziel):
  z = zipfile.ZipFile(ziel, 'a')
  for r, ds, fs in os.walk(ordner):
    ds.sort()
    for f in sorted(fs):
      if f == '.DS_Store': continue
      p = os.path.join(r, f); a = os.path.relpath(p, ordner).replace(os.sep, '/')
      c = zipfile.ZIP_STORED if f.endswith(('.opus', '.png')) else zipfile.ZIP_DEFLATED
      z.write(p, a, compress_type=c, compresslevel=9)
  z.close()

def main():
  if len(sys.argv) != 4: sys.exit('Aufruf: python3 packe.py kartenbild.png spiel-ordner/ meinspiel.spiel.png')
  bild, ordner, ziel = sys.argv[1:4]
  fehlt = [p for p in PFLICHT if not os.path.isfile(os.path.join(ordner, p))]
  if fehlt: sys.exit('Im Spielordner fehlt: ' + ', '.join(fehlt))
  titel = json.load(open(os.path.join(ordner, 'spiel.json'), encoding='utf-8')).get('titel') or 'Spielkarte'
  probe = io.BytesIO(); packe_zip(ordner, probe); spiel = len(probe.getvalue())
  # Erst mit LIGHT-Schild probieren; passt das Ganze nicht unter 15 MB, ohne Schild pressen
  vorne = kartenbild(bild, titel, light=True)
  light = len(vorne) + spiel <= LIGHT
  if not light: vorne = kartenbild(bild, titel, light=False)
  gesamt = len(vorne) + spiel
  if gesamt > GRENZE:
    sys.exit(f'Zu groß: {gesamt / MB:.1f} MB, erlaubt sind 30 MB. Töne mit werkzeug/kodiere.sh verkleinern.')
  open(ziel, 'wb').write(vorne)
  packe_zip(ordner, ziel)
  print(f'{os.path.getsize(ziel) / MB:.1f} MB', '– Light-Karte' if light else '– volle Karte')

main()
