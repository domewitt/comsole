# Legt die Teile für die Handy-Presse (docs/presse.html) nach docs/presse/:
#   hinten.png  Kassette ohne Werte-Zeile und ohne LIGHT-Schild (liegt unter dem Spielbild)
#   vorne.png   Glanz und Leuchten im Fenster, ohne Titel (liegt über dem Spielbild)
#   REGELN.md   und lcd.js, falls ein Spiel sie nicht selbst mitbringt
# Die Handy-Presse zeichnet Titel, Werte und LIGHT-Schild selbst dazu, sonst sieht die Karte aus wie aus packe.py.
# Neu laufen lassen, wenn sich kassette.py, karten/REGELN.md oder spiele/gemeinsam/lcd.js ändern:
#   python3 werkzeug/presse_teile.py
import os, shutil, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kassette

wurzel = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ziel = os.path.join(wurzel, 'docs', 'presse')
os.makedirs(ziel, exist_ok=True)
# Liberation Sans hat dieselben Maße wie Arial: so passt es auch, wenn dieses Skript nicht auf dem Mac läuft
kassette.SCHRIFTEN.insert(1, '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf')
hinten, vorne, _ = kassette.kassette('', '', False)
hinten.save(os.path.join(ziel, 'hinten.png'), optimize=True)
vorne.save(os.path.join(ziel, 'vorne.png'), optimize=True)
shutil.copy(os.path.join(wurzel, 'karten', 'REGELN.md'), os.path.join(ziel, 'REGELN.md'))
shutil.copy(os.path.join(wurzel, 'spiele', 'gemeinsam', 'lcd.js'), os.path.join(ziel, 'lcd.js'))
for n in sorted(os.listdir(ziel)): print(n, os.path.getsize(os.path.join(ziel, n)) // 1024, 'KB')
