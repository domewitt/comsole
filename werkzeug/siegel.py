# Das Siegel der CoMsole: Nur Karten aus einer offiziellen Presse spielen in der CoMsole.
#
# Jede Presse hat einen geheimen Schlüssel (Ed25519), der nur auf ihrem Rechner liegt (~/.comsole/presse.key).
# Die Presse legt in jede Karte eine siegel.json: Prüfsummen aller Dateien und des Kartenbilds, unterschrieben
# mit ihrem Schlüssel. Die CoMsole kennt nur den öffentlichen Stammschlüssel (docs/siegel.js).
# Die Stammpresse unterschreibt direkt. Andere Pressen brauchen eine Freigabe: ein Zertifikat, in dem der
# Stammschlüssel ihren öffentlichen Schlüssel unterschreibt. Siehe karten/FORMAT.md, Abschnitt „Siegel“.
#
# Braucht das Paket cryptography (pip install cryptography).
import base64, hashlib, json, os, re, zipfile
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey, Ed25519PublicKey

ORDNER = os.environ.get('COMSOLE_SCHLUESSEL') or os.path.expanduser('~/.comsole')
SCHLUESSEL = os.path.join(ORDNER, 'presse.key')   # geheim, nie weitergeben, nie ins Repo
FREIGABE = os.path.join(ORDNER, 'presse.json')    # nur bei freigegebenen Pressen: das Zertifikat
DATEI = 'siegel.json'
STAMM_NAME = 'CoMsole'

def stamm():
  """Der öffentliche Stammschlüssel, wie ihn die CoMsole kennt (docs/siegel.js)."""
  js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'siegel.js'), encoding='utf-8').read()
  return re.search(r"const STAMM = '([^']+)'", js).group(1)

b64 = lambda b: base64.b64encode(b).decode('ascii')

def oeffentlich(geheim):
  return b64(geheim.public_key().public_bytes(serialization.Encoding.Raw, serialization.PublicFormat.Raw))

def lade_schluessel():
  if not os.path.isfile(SCHLUESSEL):
    raise SystemExit('Kein Pressen-Schlüssel gefunden (' + SCHLUESSEL + ').\n'
                     'Nur offizielle Pressen können Karten pressen. Wer eine Freigabe möchte: '
                     'python3 werkzeug/schluessel.py neu, dann den angezeigten Schlüssel an CoMsole schicken.')
  return serialization.load_pem_private_key(open(SCHLUESSEL, 'rb').read(), None)

# Die unterschriebenen Texte. Zeilenweise statt JSON, damit Python und JavaScript genau dasselbe unterschreiben.
def presse_text(name, schluessel):
  return f'CoMsole-Presse 1\nname {name}\nschluessel {schluessel}\n'

def siegel_text(s):
  zeilen = ['CoMsole-Siegel 1', 'presse ' + s['presse']['schluessel'], 'bild ' + s['bild']]
  zeilen += [f'datei {h} {p}' for p, h in s['dateien']]
  return '\n'.join(zeilen) + '\n'

def presse_angaben(geheim):
  schluessel = oeffentlich(geheim)
  if os.path.isfile(FREIGABE):
    p = json.load(open(FREIGABE, encoding='utf-8'))
    if p.get('schluessel') != schluessel: raise SystemExit(FREIGABE + ' passt nicht zu ' + SCHLUESSEL)
    return p
  if schluessel != stamm():
    raise SystemExit('Diese Presse ist noch nicht freigegeben. Öffentlichen Schlüssel (python3 werkzeug/schluessel.py zeige) '
                     'an CoMsole schicken und die Freigabe als ' + FREIGABE + ' ablegen.')
  return {'name': STAMM_NAME, 'schluessel': schluessel}

def siegel(geheim, bild, dateien):
  """bild: Bytes des Kartenbilds (oder None), dateien: Liste (pfad, bytes). Gibt die siegel.json als Text."""
  for p, _ in dateien:
    if '\n' in p or '\r' in p: raise SystemExit('Dateiname mit Zeilenumbruch geht nicht: ' + repr(p))
  s = {'format': 1, 'presse': presse_angaben(geheim),
       'bild': hashlib.sha256(bild).hexdigest() if bild else '-',
       'dateien': [[p, hashlib.sha256(d).hexdigest()] for p, d in dateien]}
  s['signatur'] = b64(geheim.sign(siegel_text(s).encode('utf-8')))
  return json.dumps(s, ensure_ascii=False, indent=1)

def freigabe(stamm, name, schluessel):
  if '\n' in name: raise SystemExit('Name ohne Zeilenumbruch, bitte')
  Ed25519PublicKey.from_public_bytes(base64.b64decode(schluessel))  # prüft, ob es ein Schlüssel ist
  return {'name': name, 'schluessel': schluessel,
          'zertifikat': b64(stamm.sign(presse_text(name, schluessel).encode('utf-8')))}

def pruefe(pfad, stamm):
  """Prüft eine fertige Karte wie die CoMsole. Gibt den Namen der Presse oder wirft ValueError."""
  roh = open(pfad, 'rb').read()
  z = zipfile.ZipFile(pfad)
  namen = [n for n in z.namelist() if not n.endswith('/')]
  if DATEI not in namen: raise ValueError('kein Siegel')
  s = json.loads(z.read(DATEI))
  p = s['presse']
  if p['schluessel'] != stamm:
    pub = Ed25519PublicKey.from_public_bytes(base64.b64decode(stamm))
    pub.verify(base64.b64decode(p.get('zertifikat', '')), presse_text(p['name'], p['schluessel']).encode('utf-8'))
  if sorted(n for n in namen if n != DATEI) != sorted(d for d, _ in s['dateien']): raise ValueError('Dateien passen nicht')
  for d, h in s['dateien']:
    if hashlib.sha256(z.read(d)).hexdigest() != h: raise ValueError('verändert: ' + d)
  vorne = roh[:min(i.header_offset for i in z.infolist())]  # alles vor dem ZIP ist das Kartenbild
  if vorne and hashlib.sha256(vorne).hexdigest() != s['bild']: raise ValueError('Kartenbild verändert')
  Ed25519PublicKey.from_public_bytes(base64.b64decode(p['schluessel'])).verify(
    base64.b64decode(s['signatur']), siegel_text(s).encode('utf-8'))
  return p['name']
