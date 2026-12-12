# Schlüssel der Kartenpressen verwalten. Siehe karten/FORMAT.md, Abschnitt „Siegel“.
#
#   python3 schluessel.py neu                       eigenen Pressen-Schlüssel anlegen (~/.comsole/presse.key)
#   python3 schluessel.py zeige                     öffentlichen Schlüssel anzeigen (darf man weitergeben)
#   python3 schluessel.py freigeben NAME SCHLÜSSEL  nur Stammpresse: eine andere Presse freigeben,
#                                                   schreibt freigabe-NAME.json; die kommt beim Partner nach ~/.comsole/presse.json
#   python3 schluessel.py pruefe KARTE ...          prüft Karten wie die CoMsole
#
# Den geheimen Schlüssel (presse.key) nie weitergeben und gut sichern, z. B. im Passwortmanager.
# Ist er weg, kann diese Presse keine Karten mehr pressen.
import os, re, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import siegel
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

def neu():
  if os.path.exists(siegel.SCHLUESSEL): sys.exit('Es gibt schon einen Schlüssel: ' + siegel.SCHLUESSEL + ' (nicht überschrieben)')
  os.makedirs(siegel.ORDNER, mode=0o700, exist_ok=True)
  g = Ed25519PrivateKey.generate()
  pem = g.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption())
  fd = os.open(siegel.SCHLUESSEL, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
  with os.fdopen(fd, 'wb') as f: f.write(pem)
  print('Schlüssel angelegt:', siegel.SCHLUESSEL, '– bitte sichern und niemandem geben.')
  print('Öffentlicher Schlüssel (darf man weitergeben):', siegel.oeffentlich(g))

def main():
  a = sys.argv[1:]
  if a[:1] == ['neu']: return neu()
  if a[:1] == ['zeige']: return print(siegel.oeffentlich(siegel.lade_schluessel()))
  if a[:1] == ['freigeben'] and len(a) == 3:
    g = siegel.lade_schluessel()
    if siegel.oeffentlich(g) != siegel.stamm(): sys.exit('Freigeben kann nur die Stammpresse.')
    z = siegel.freigabe(g, a[1], a[2])
    ziel = 'freigabe-' + re.sub(r'[^a-z0-9-]+', '-', a[1].lower()) + '.json'
    open(ziel, 'w', encoding='utf-8').write(json.dumps(z, ensure_ascii=False, indent=1) + '\n')
    return print(f'{ziel} geschrieben. Der Partner legt sie als ~/.comsole/presse.json ab, dann presst seine Presse mit Siegel.')
  if a[:1] == ['pruefe'] and len(a) > 1:
    schlecht = 0
    for k in a[1:]:
      try: print(f'{k}: echt, Presse {siegel.pruefe(k, siegel.stamm())}')
      except Exception as e: schlecht += 1; print(f'{k}: KEIN gültiges Siegel ({str(e) or "Unterschrift falsch"})')
    sys.exit(1 if schlecht else 0)
  sys.exit(__doc__ or open(__file__, encoding='utf-8').read().split('\nimport')[0])

main()
