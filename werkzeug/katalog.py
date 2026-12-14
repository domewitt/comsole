# Schreibt den Katalog docs/katalog.json: welche Karte es in welcher Version gibt und wo sie liegt.
# Die CoMsole liest ihn beim Start, vergleicht mit den Karten im Regal und meldet den Spielern neue Versionen.
# Aufruf: python3 werkzeug/katalog.py [ordner-mit-karten ...]   ohne Angabe: spiele/karten
#
# Der Katalog wird immer ganz neu aus den fertig gepressten Karten gebaut (aus der spiel.json in jeder Karte).
# So kann nichts drinstehen, was nicht gepresst ist. Einen Schlüssel braucht das nicht.
import glob, json, os, sys, zipfile

WURZEL = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ZIEL = os.path.join(WURZEL, 'docs', 'katalog.json')
# Von hier lädt die CoMsole die neue Karte. Die Seite baut aus main, also liegen Katalog und Karten immer gleichzeitig dort.
QUELLE = 'https://raw.githubusercontent.com/domewitt/comsole/main/'

def eintrag(pfad):
  info = json.loads(zipfile.ZipFile(pfad).read('spiel.json'))
  e = {'titel': info.get('titel') or info['id'], 'version': str(info['version'])}
  if info.get('datum'): e['datum'] = info['datum']
  e['url'] = QUELLE + os.path.relpath(os.path.abspath(pfad), WURZEL).replace(os.sep, '/')
  return info['id'], e

def main():
  ordner = sys.argv[1:] or [os.path.join(WURZEL, 'spiele', 'karten')]
  karten = {}
  for o in ordner:
    for pfad in sorted(glob.glob(os.path.join(o, '*.spiel.png'))):
      try: id, e = eintrag(pfad)
      except Exception as fehler: sys.exit(f'{pfad}: keine lesbare Karte ({fehler})')
      if id in karten: sys.exit(f'{pfad}: die id „{id}“ gibt es schon im Katalog')
      karten[id] = e
  with open(ZIEL, 'w', encoding='utf-8') as f:
    json.dump({'format': 1, 'karten': dict(sorted(karten.items()))}, f, ensure_ascii=False, indent=1)
    f.write('\n')
  print(f'Katalog: {len(karten)} Karten in docs/katalog.json')

main()
