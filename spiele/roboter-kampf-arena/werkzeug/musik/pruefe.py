#!/usr/bin/env python3
"""Prüft Musik-Aufnahmen für die Stufen-Musik: Länge, Taktzahl, Stille am Anfang und Ende.

Aufruf:  python3 werkzeug/musik/pruefe.py [ordner]        (Standard: musik/)
Braucht ffmpeg und ffprobe. Das Tempo steht im Dateinamen (…_bpm165.ogg).

Eine saubere Schleife ist ein ganzes Vielfaches von Takten lang und hat keine Stille an den Rändern.
Weicht eine Datei ab, schlägt das Werkzeug Werte für „von“ und „bis“ in MUSIK_ARTEN (src/sound.js) vor.
MP3- und Opus-Dateien meldet ffprobe ein paar Millisekunden zu lang (Vorlauf des Formats); der Browser schneidet das
beim Entpacken ab.
"""
import re, subprocess, sys
from pathlib import Path

ordner = Path(sys.argv[1] if len(sys.argv) > 1 else 'musik')
dateien = sorted(p for p in ordner.rglob('*') if p.suffix.lower() in ('.ogg', '.opus', '.mp3', '.wav', '.flac') and 'neu' not in p.parts)
if not dateien:
    sys.exit(f'Keine Tondateien unter {ordner}/ gefunden.')

def lauf(*a):
    return subprocess.run(a, capture_output=True, text=True)

for p in dateien:
    info = lauf('ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries',
                'stream=sample_rate,channels:format=duration,bit_rate', '-of', 'default=nw=1', str(p)).stdout
    w = dict(z.split('=', 1) for z in info.split() if '=' in z)
    dauer = float(w.get('duration', 0))
    print(f'\n{p}')
    print(f'  Länge {dauer:.3f} s, {w.get("sample_rate")} Hz, {w.get("channels")} Kanäle, '
          f'{int(w.get("bit_rate", 0)) // 1000} kbit/s, {p.stat().st_size / 1e6:.1f} MB')
    # Stille an den Rändern (leiser als -50 dB, länger als 50 ms)
    still = lauf('ffmpeg', '-hide_banner', '-i', str(p), '-af', 'silencedetect=noise=-50dB:d=0.05', '-f', 'null', '-').stderr
    anf = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', still)]
    end = [float(x) for x in re.findall(r'silence_end: (-?[\d.]+)', still)]
    von, bis = 0.0, dauer
    if anf and anf[0] <= 0.01 and end:
        von = end[0]
    if anf and (len(end) < len(anf) or end[-1] >= dauer - 0.01):
        bis = anf[-1]
    if von > 0.02: print(f'  Stille am Anfang: {von:.3f} s')
    if dauer - bis > 0.02: print(f'  Stille am Ende: {dauer - bis:.3f} s')
    m = re.search(r'bpm(\d+)', p.stem)
    if not m:
        print('  Kein Tempo im Dateinamen (…_bpm165) – Taktzahl nicht prüfbar.')
        continue
    bpm = int(m.group(1))
    for name, laenge in (('ganze Datei', dauer), ('ohne Stille', bis - von)):
        schlaege = laenge * bpm / 60
        # Vierviertel- oder Dreivierteltakt: sauber ist, was in einem von beiden aufgeht
        v, d = schlaege / 4, schlaege / 3
        if abs(v - round(v)) < 0.03: urteil = f'{v:.3f} Takte im 4/4 (sauber)'
        elif abs(d - round(d)) < 0.03: urteil = f'{d:.3f} Takte im 3/4 (sauber – in sound.js „schlaege: 3“ setzen)'
        else: urteil = f'{v:.3f} Takte im 4/4, {d:.3f} im 3/4 (krumm – Schleife springt im Takt, von/bis setzen)'
        print(f'  {name}: {schlaege:.2f} Schläge bei {bpm} BPM = {urteil}')
        if name == 'ganze Datei' and von < 0.02 and dauer - bis < 0.02:
            break
    if von > 0.02 or dauer - bis > 0.02:
        print(f'  Vorschlag für sound.js: von: {von:.3f}, bis: {bis:.3f}')
