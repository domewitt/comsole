#!/bin/sh
# Presst die Roboter Kampf Arena zur Karte spiele/karten/roboter-kampf-arena.spiel.png (und eine Kopie nach ~/Downloads).
# Die Arena ist größer als die Minispiele und braucht einen Bauschritt:
#   1. werkzeug/versand/baue-karte.mjs bündelt src/ samt three.js und Rapier zu spiel.js (esbuild)
#   2. alle Töne als Opus, so klein, dass die Karte unter 15 MB bleibt (Light-Karte):
#      Stimmen 8 kbit/s mono, Musik 12 kbit/s mono, Geräusche 24 kbit/s. Domes Namensausrufe (stimme/namen/dome) fehlen,
#      im Spiel ruft Knolle die Namen aus.
#   3. die Kartenpresse (werkzeug/packe.py) mit karte-bild.png als Spielbild
# Braucht node/npm, ffmpeg mit libopus, Pillow, cryptography und den Schlüssel der Presse in ~/.comsole.
# Aufruf: sh spiele/roboter-kampf-arena/presse.sh
set -e
hier=$(cd "$(dirname "$0")" && pwd)
wurzel=$(cd "$hier/../.." && pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

[ -d "$hier/werkzeug/versand/node_modules" ] || (cd "$hier/werkzeug/versand" && npm install --silent)
node "$hier/werkzeug/versand/baue-karte.mjs" "$tmp"

cd "$hier"
find stimme geraeusche musik -type f \( -name '*.opus' -o -name '*.mp3' -o -name '*.wav' -o -name '*.ogg' -o -name '*.m4a' \) \
  ! -path 'stimme/namen/dome/*' | while read -r f; do
  case "$f" in
    stimme/*) a="-ac 1 -b:a 8k -application voip" ;;
    musik/*) a="-ac 1 -b:a 12k -application audio" ;;
    *) a="-b:a 24k -application audio" ;;
  esac
  mkdir -p "$tmp/$(dirname "$f")"
  # shellcheck disable=SC2086
  ffmpeg -nostdin -loglevel error -y -i "$f" -map_metadata -1 -c:a libopus $a -vbr on "$tmp/${f%.*}.opus"
done
# Listen und Angaben, die das Spiel zur Laufzeit liest (z. B. geraeusche/liste.json)
find stimme geraeusche musik -type f -name '*.json' | while read -r f; do mkdir -p "$tmp/$(dirname "$f")"; cp "$f" "$tmp/$f"; done

cp "$hier/spiel.json" "$tmp/"
cp "$wurzel/karten/REGELN.md" "$tmp/"
cp "$hier/karte-bild.png" "$tmp/cover.png"
printf 'roboter-kampf-arena: '
python3 "$wurzel/werkzeug/packe.py" "$hier/karte-bild.png" "$tmp" "$wurzel/spiele/karten/roboter-kampf-arena.spiel.png"
if [ -d "$HOME/Downloads" ]; then rm -f "$HOME/Downloads/roboter-kampf-arena.spiel.png"; cp "$wurzel/spiele/karten/roboter-kampf-arena.spiel.png" "$HOME/Downloads/"; fi
python3 "$wurzel/werkzeug/katalog.py"
