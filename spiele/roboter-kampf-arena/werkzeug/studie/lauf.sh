#!/bin/bash
# Alle Messreihen der Balancing-Studie gegen den aktuellen Stand des Spiels laufen lassen und auswerten.
#   ./lauf.sh [name]      Ergebnisse landen in erg-<name>/ (Standard: erg-lauf)
# Voraussetzung: Google Chrome, Node, einmalig `npm install playwright-core` in diesem Ordner.
cd "$(dirname "$0")"
P="$(cd ../.. && pwd)"; N="${1:-lauf}"; A="erg-$N"; rm -rf "$A"; mkdir "$A"
for i in 0 1 2 3 4; do node studie.mjs "$P" waffen $i 5 -1 > "$A/waffen$i.jsonl" 2> "$A/w$i.err" & done
for i in 0 1 2; do node studie.mjs "$P" teile $i 3 > "$A/teile$i.jsonl" 2> "$A/t$i.err" & done
wait
for i in 0 1; do node studie.mjs "$P" leiter $i 2 > "$A/leiter$i.jsonl" 2> "$A/l$i.err" & done
for i in 0 1 2; do node studie.mjs "$P" spieler $i 3 > "$A/spieler$i.jsonl" 2> "$A/s$i.err" & done
for i in 0 1; do node studie.mjs "$P" pruefstand $i 2 > "$A/pruef$i.jsonl" 2> "$A/p$i.err" & done
node studie.mjs "$P" pruefmax 0 1 > "$A/pmax.jsonl" 2> "$A/pm.err" &
wait
cat "$A"/*.err | head -5
python3 auswertung.py "$A"
node oeko.mjs "$P"
