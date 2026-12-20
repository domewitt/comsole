#!/bin/sh
# Presst die Minispiele zu Karten in spiele/karten/.
# Legt lcd.js und REGELN.md dazu, macht mit Chrome ohne Fenster das Spielbild (index.html?bild)
# und ruft die Kartenpresse auf. Braucht Chrome (oder CHROME=/pfad/zu/chrome) und Pillow.
# Jede gepresste Karte landet zusätzlich im Downloads-Ordner, von dort lässt sie sich gleich verschicken.
# Aufruf: sh spiele/presse.sh [spiel ...]   ohne Angabe: alle
set -e
hier=$(cd "$(dirname "$0")" && pwd)
wurzel=$(dirname "$hier")
CHROME=${CHROME:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
mkdir -p "$hier/karten"
spiele=${*:-"schlange blockfall summflug wort-trow ruinenlauf farbtunnel stapelturm huepfwolke sortierbecher tipp-duell luftkissen gaertchen fotopuzzle tiefenangel wortbruecke kraxelschlange malzeit flitzer handshake schwunggolf fernlenker probenraum wortschwall teekesselchen zookeeper loopwerk burn-rate"}
for s in $spiele; do
  tmp=$(mktemp -d)
  cp -R "$hier/$s/." "$tmp/"
  cp "$hier/gemeinsam/lcd.js" "$tmp/"
  cp "$wurzel/karten/REGELN.md" "$tmp/"
  # Spiele mit WebGL (z. B. Fernlenker) bringen ihr Kartenbild fertig mit: Chrome ohne Grafikkarte zeichnet kein 3D
  if [ -f "$tmp/karte-bild.png" ]; then mv "$tmp/karte-bild.png" "$tmp/cover.png"; else
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
    --window-size=788,860 --screenshot="$tmp/cover.png" "file://$tmp/index.html?bild" >/dev/null 2>&1
  fi
  printf '%s: ' "$s"
  python3 "$wurzel/werkzeug/packe.py" "$tmp/cover.png" "$tmp" "$hier/karten/$s.spiel.png"
  # Erst löschen, dann kopieren: Nur so zeigt der Finder die Karte als neu hinzugefügt an
  if [ -d "$HOME/Downloads" ]; then rm -f "$HOME/Downloads/$s.spiel.png"; cp "$hier/karten/$s.spiel.png" "$HOME/Downloads/"; fi
  rm -rf "$tmp"
done
# Der Katalog sagt der CoMsole, welche Version es von jeder Karte gibt. So erfahren Spieler von Updates.
python3 "$wurzel/werkzeug/katalog.py"
