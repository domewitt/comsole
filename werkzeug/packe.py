# Presst eine Spielkarte: Bild vorne (als CoMsole-Kassette), Spielordner als ZIP hinten dran.
# Aufruf: python3 packe.py spielbild.png spiel-ordner/ meinspiel.spiel.png
# Braucht Pillow und cryptography (pip install pillow cryptography). Das Spielbild darf bewegt sein (APNG oder GIF).
# Pressen kann nur eine offizielle Presse: Ohne Schlüssel in ~/.comsole bricht die Presse ab (siehe siegel.py).
#
# Jede Karte sieht aus wie dieselbe Spielkassette (gezeichnet in kassette.py), damit man sie
# in der Galerie sofort erkennt und über die Bildersuche nach „CoMsole“ findet. Siehe karten/FORMAT.md.
import io, json, os, sys, zipfile
from PIL import Image, ImageSequence
from PIL.PngImagePlugin import PngInfo
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kassette, siegel

MB = 1048576
LIGHT, GRENZE = 15 * MB, 30 * MB
PFLICHT = ['index.html', 'spiel.json', 'REGELN.md']
MARKE = 'kassette-2'  # kassette-2: mit schwarzem Rahmen, Fenster etwas höher
ALTE_FENSTER = {'kassette-2': kassette.FENSTER, 'kassette-1': (106, 270, 894, 1130), 'rahmen-1': (56, 56, 944, 1080)}  # für Remixe fertiger Karten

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

def werte_zeile(info, mb):
  sp = info.get('spieler') or [1, 1]
  sp = [sp, sp] if isinstance(sp, int) else sp
  teile = [(f'{sp[0]}' if sp[0] == sp[-1] else f'{sp[0]}–{sp[-1]}') + ' Spieler']
  if info.get('art'): teile.append(str(info['art']))
  teile.append(f'{mb:.0f} MB' if mb >= 10 else f'{mb:.1f} MB'.replace('.', ','))
  return ' · '.join(teile)

def kartenbild(pfad, info, light, mb, sparsam=False):
  titel = info.get('titel') or 'Spielkarte'
  quelle = Image.open(pfad)
  alt = quelle.info.get('CoMsole')
  hinten, vorne, fm = kassette.kassette(titel, werte_zeile(info, mb), light)
  def spielbild(b):
    b = b.convert('RGBA')
    if alt in ALTE_FENSTER and b.size == (kassette.B, kassette.H): b = b.crop(ALTE_FENSTER[alt])
    k = kassette.zusammen(hinten, vorne, fm, b)
    # Sparsam: 256 Farben statt Millionen, macht das Bild etwa dreimal kleiner (für Light-Karten)
    return k.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG) if sparsam else k
  meta = PngInfo()
  meta.add_text('CoMsole', MARKE)
  meta.add_text('Title', f'{titel} – CoMsole Spielkarte')
  meta.add_text('Description', f'CoMsole Spielkarte: {titel}. Als Datei verschicken, nicht als Foto.')
  meta.add_itxt('Comment', ORT_ERKLAERUNG)
  meta.add_itxt('XML:com.adobe.xmp', xmp_daten(titel))
  exif = exif_daten(titel)
  aus = io.BytesIO()
  if getattr(quelle, 'is_animated', False):
    bilder, dauer = [], []
    for b in ImageSequence.Iterator(quelle):
      bilder.append(spielbild(b)); dauer.append(b.info.get('duration', 100))
    bilder[0].save(aus, 'PNG', save_all=True, append_images=bilder[1:], duration=dauer,
                   loop=quelle.info.get('loop', 0), pnginfo=meta, exif=exif, optimize=True)
  else:
    spielbild(quelle).save(aus, 'PNG', pnginfo=meta, exif=exif, optimize=True)
  return aus.getvalue()

def spieldateien(ordner):
  for r, ds, fs in os.walk(ordner):
    ds.sort()
    for f in sorted(fs):
      p = os.path.join(r, f); a = os.path.relpath(p, ordner).replace(os.sep, '/')
      if f == '.DS_Store' or a == siegel.DATEI: continue  # ein altes Siegel aus einer entpackten Karte fliegt raus
      yield p, a

def packe_zip(ordner, ziel, siegel_text=None):
  z = zipfile.ZipFile(ziel, 'a')
  for p, a in spieldateien(ordner):
    c = zipfile.ZIP_STORED if a.endswith(('.opus', '.png')) else zipfile.ZIP_DEFLATED
    z.write(p, a, compress_type=c, compresslevel=9)
  z.writestr(siegel.DATEI, siegel_text or ' ' * 2000, compress_type=zipfile.ZIP_DEFLATED)
  z.close()

def main():
  if len(sys.argv) != 4: sys.exit('Aufruf: python3 packe.py spielbild.png spiel-ordner/ meinspiel.spiel.png')
  bild, ordner, ziel = sys.argv[1:4]
  fehlt = [p for p in PFLICHT if not os.path.isfile(os.path.join(ordner, p))]
  if fehlt: sys.exit('Im Spielordner fehlt: ' + ', '.join(fehlt))
  schluessel = siegel.lade_schluessel()  # vor der Arbeit: ohne Schlüssel kein Pressen
  info = json.load(open(os.path.join(ordner, 'spiel.json'), encoding='utf-8'))
  probe = io.BytesIO(); packe_zip(ordner, probe); spiel = len(probe.getvalue())
  # Zweimal zeichnen: erst schätzen, dann mit der echten Größe in der Wertezeile.
  # Passt die Karte nur mit sparsamem Bild unter 15 MB (oder 30 MB), wird das Bild sparsam gepresst.
  def versuch(light, sparsam):
    v = kartenbild(bild, info, light, (spiel + 1.5 * MB) / MB, sparsam)
    v = kartenbild(bild, info, light, (len(v) + spiel) / MB, sparsam)
    return v, len(v) + spiel
  sparsam = False
  vorne, gesamt = versuch(True, False)
  light = gesamt <= LIGHT
  if not light:
    vorne, gesamt = versuch(True, True); sparsam = True
    light = gesamt <= LIGHT
    if not light:
      vorne, gesamt = versuch(False, False); sparsam = False
      if gesamt > GRENZE: vorne, gesamt = versuch(False, True); sparsam = True
  if gesamt > GRENZE:
    sys.exit(f'Zu groß: {gesamt / MB:.1f} MB, erlaubt sind 30 MB. Töne mit werkzeug/kodiere.sh verkleinern.')
  open(ziel, 'wb').write(vorne)
  dateien = [(a, open(p, 'rb').read()) for p, a in spieldateien(ordner)]
  packe_zip(ordner, ziel, siegel.siegel(schluessel, vorne, dateien))
  print(f'{os.path.getsize(ziel) / MB:.1f} MB', '– Light-Karte' if light else '– volle Karte', '(Bild sparsam, 256 Farben)' if sparsam else '')

main()
