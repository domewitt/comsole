#!/usr/bin/env python3
"""Liest die ruhige Menümusik ein.

Aufruf:  python3 werkzeug/musik/menue_einlesen.py
Braucht ffmpeg. Nimmt jede Audiodatei aus musik/neu/menue/ (Herkunft: musik/QUELLEN.md, alle CC0), bringt sie auf
dieselbe Lautheit (-20 LUFS, ruhig unter dem Menü), schreibt sie als Opus nach musik/menue/ und die Liste
musik/menue/liste.json, die das Spiel lädt. Die Stücke laufen im Menü nacheinander und blenden ineinander über
(menueTakt in src/sound.js). Ohne Liste spielt im Menü wie früher die Kampfmusik auf der Grundstufe.
"""
import json, re, subprocess
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[2]
NEU, ZIEL = WURZEL / 'musik' / 'neu' / 'menue', WURZEL / 'musik' / 'menue'
LUFS = -20
ENDUNGEN = ('.wav', '.flac', '.ogg', '.mp3', '.aif', '.aiff', '.opus', '.m4a')


def name(p):
    n = re.sub(r'[^a-z0-9]+', '_', p.stem.lower()).strip('_')
    return n or 'stueck'


def main():
    ZIEL.mkdir(parents=True, exist_ok=True)
    quellen = sorted(p for p in NEU.glob('*') if p.suffix.lower() in ENDUNGEN) if NEU.exists() else []
    if not quellen:
        print(f'Keine Dateien in {NEU.relative_to(WURZEL)}/ – siehe musik/QUELLEN.md')
        return
    liste = []
    for p in quellen:
        mess = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(p), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
        treffer = re.search(r'Summary:[\s\S]*?I:\s+(-?[\d.]+) LUFS', mess)
        pegel = f'volume={LUFS - float(treffer.group(1)):.1f}dB,alimiter=limit=0.9:level=false' if treffer else 'anull'
        ziel = ZIEL / f'{name(p)}.opus'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(p), '-ac', '2', '-ar', '48000', '-af', pegel, '-c:a', 'libopus', '-b:a', '96k', str(ziel)], check=True)
        dauer = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(ziel)], capture_output=True, text=True).stdout)
        liste.append({'datei': f'musik/menue/{ziel.name}', 'dauer': round(dauer, 2), 'quelle': p.name})
        print(f'{p.name} → {ziel.relative_to(WURZEL)}  ({dauer:.0f} s)')
    (ZIEL / 'liste.json').write_text(json.dumps(liste, ensure_ascii=False, indent=1) + '\n')
    print(f'\n{len(liste)} Stücke in musik/menue/liste.json')


if __name__ == '__main__':
    main()
