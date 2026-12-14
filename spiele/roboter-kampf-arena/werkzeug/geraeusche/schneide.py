#!/usr/bin/env python3
"""Schneidet echte Geräusch-Aufnahmen für das Spiel zurecht.

Aufruf:  python3 werkzeug/geraeusche/schneide.py
Braucht ffmpeg. Liest Originale aus geraeusche/neu/ (auch Unterordner, z. B. das ausgepackte Kenney-Paket), schreibt
kurze Schnipsel nach geraeusche/<art>/ und die Liste geraeusche/liste.json, die das Spiel beim Start lädt.

Woran eine Datei erkannt wird, steht in QUELLEN: Freesound benennt Downloads „<nummer>__<name>__<titel>.wav“, also
reicht die Nummer; Kenney-Dateien heißen z. B. impactMetal_heavy_000.ogg.

Je Quelle eine Art des Schneidens:
  ganz     – die Datei als ein Schnipsel (Stille an den Rändern weg)
  einzeln  – an Pausen zerlegt: jeder einzelne Schlag wird ein Schnipsel (höchstens „max“ Stück)
  schleife – ein Stück von „von“ bis „bis“ Sekunden, Anfang und Ende überblendet, damit es nahtlos kreist
  stueck   – genau von „von“ bis „bis“ Sekunden, sanft ein- und ausgeblendet (für einen bestimmten Moment einer langen Aufnahme)
Optionen für ganz und einzeln: „lang“ = höchstens so viele Sekunden (sonst 2,5), „raus“ = so lange ausblenden (sonst 0,03).
Jeder Schnipsel wird auf denselben Spitzenpegel gebracht, Schleifen auf dieselbe mittlere Lautstärke; wie laut eine Art im Spiel klingt, regelt src/sound.js.
Herkunft und Lizenz: geraeusche/QUELLEN.md (alle CC0).
"""
import array, json, math, re, subprocess, sys
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[2]
NEU, ZIEL = WURZEL / 'geraeusche' / 'neu', WURZEL / 'geraeusche'
RATE = 48000
HALLEN = ('_garage', '_halle', '_arena', '_stadion')  # Endungen der Hallen-Atmosphären

# (Muster im Dateinamen, Art im Spiel, Schneiden, Optionen)
QUELLEN = [
    # Metall auf Metall, schwer: Bots krachen ineinander
    (r'^impactMetal_heavy_\d+', 'metall_schwer', 'ganz', {}),
    (r'^impactPlate_heavy_\d+', 'metall_schwer', 'ganz', {}),
    (r'^244983__', 'metall_schwer', 'ganz', {}),                        # ANI Big Pipe Hit
    (r'^569555__', 'metall_schwer', 'einzeln', {'max': 12}),            # Foley Impact Metal
    (r'^726486__', 'metall_schwer', 'einzeln', {'max': 3}),             # RC-Auto gegen Metallgeländer
    (r'^262516__', 'metall_schwer', 'ganz', {}),                        # Metal Sheet Hit
    # Metall, leicht: kleine Treffer, Abpraller
    (r'^impactMetal_(light|medium)_\d+', 'metall_leicht', 'ganz', {}),
    (r'^impactPlate_(light|medium)_\d+', 'metall_leicht', 'ganz', {}),
    (r'^54850__', 'metall_leicht', 'einzeln', {'max': 6}),              # Rubber Metal Wood Impact
    # Großer Crash: Krit, Sektion zerstört
    (r'^237375__', 'crash', 'ganz', {}),                                # Car Crash
    (r'^151624__', 'crash', 'ganz', {}),                                # Clank Car Crash Collision
    (r'^703247__', 'crash', 'ganz', {}),                                # Big falling debris
    # Splitter und Trümmer
    (r'^587443__', 'splitter', 'einzeln', {'max': 6}),                  # Scrap metal dropping
    (r'^221528__', 'splitter', 'ganz', {}),                             # Glass Break
    # Aufprall auf Boden oder Bande
    (r'^263620__', 'aufprall', 'einzeln', {'max': 4}),                  # metal thud
    (r'^impactSoft_heavy_\d+', 'aufprall', 'ganz', {}),
    # Säge oder Spinner im Blech: lange Stücke, das Spiel spielt zufällige Ausschnitte daraus
    (r'^347446__', 'kreischen', 'schleife', {'von': 6, 'bis': 14}),      # Angle grinder (gleichmäßig laut von 6 bis 14 s)
    (r'^501172__', 'kreischen', 'schleife', {'von': 5.5, 'bis': 18.5}),  # Angle Grinder On Metal
    # Reifen: kurze Quietscher und ein kreisendes Rutschen
    (r'^68247__', 'quietschen', 'einzeln', {'max': 10}),                # sneaker skid
    (r'^187343__', 'quietschen', 'ganz', {}),                           # Rubber Shoe Squeak
    (r'^104026__', 'rutschen', 'schleife', {'von': 0.05, 'bis': 1.0, 'blende': 0.15}),  # Tires Squeaking (nur die erste Sekunde ist laut)
    # Fahren und Waffenmotor, kreisend; die Tonhöhe folgt im Spiel dem Tempo
    (r'^455105__', 'fahren', 'schleife', {'von': 10, 'bis': 22}),        # RC-Auto fährt
    (r'^697379__', 'waffe', 'schleife', {'von': 2.5, 'bis': 6.5}),      # Elektroroller, Rad dreht frei
    (r'^199929__', 'waffe', 'schleife', {'von': 6.6, 'bis': 8.2, 'blende': 0.2}),  # Bohrmaschine (läuft in Stößen, das ist der längste)
    # Druckluftschrauber in der Garage (Teil eingebaut, Panzerplatte): einzelne Stöße
    (r'^349398__', 'schrauber', 'einzeln', {'max': 4, 'lang': 1.8, 'raus': 0.08}),   # Air Impact Wrench
    (r'^801592__', 'schrauber', 'einzeln', {'max': 3, 'lang': 1.8, 'raus': 0.08}),   # Air Tool SFX
    # Publikum (Freesound, CC0)
    (r'^546676__', 'publikum_murmeln', 'schleife', {'von': 5, 'bis': 35, 'blende': 1.0}),        # Crowd talking / murmur
    (r'^365132__', 'publikum_jubel', 'ganz', {'lang': 5, 'raus': 1.2}),                        # Crowd Cheering
    (r'^397434__', 'publikum_jubel', 'ganz', {'lang': 5, 'raus': 1.2}),                        # Crowd Cheer
    (r'^160493__', 'publikum_johlen', 'stueck', {'von': 20, 'bis': 28}),                      # Large crowd applause (Rockkonzert)
    (r'^324890__', 'publikum_uuh', 'stueck', {'von': 0.6, 'bis': 4.6}),                       # Crowd Oooh: erster Ruf
    (r'^324890__', 'publikum_uuh', 'stueck', {'von': 5.9, 'bis': 10.0}),                      # … zweiter
    (r'^324890__', 'publikum_uuh', 'stueck', {'von': 11.4, 'bis': 15.4}),                     # … dritter
    (r'^124996__', 'publikum_ohh', 'ganz', {'lang': 3, 'raus': 0.3}),                          # aww
    (r'^462362__', 'publikum_applaus', 'ganz', {'lang': 4.5, 'raus': 1.0}),                    # Small applause
    # Publikum: eigene Aufnahmen, benannt nach ihrer Art (z. B. publikum_jubel_stadion.wav) – siehe geraeusche/QUELLEN.md
    (r'^publikum_murmeln', 'publikum_murmeln', 'schleife', {'von': 1, 'bis': 21, 'blende': 1.0}),
    (r'^publikum_jubel', 'publikum_jubel', 'ganz', {'lang': 5, 'raus': 1.0}),
    (r'^publikum_johlen', 'publikum_johlen', 'ganz', {'lang': 8, 'raus': 1.5}),
    (r'^publikum_uuh', 'publikum_uuh', 'ganz', {}),
    (r'^publikum_ohh', 'publikum_ohh', 'ganz', {}),
    (r'^publikum_applaus', 'publikum_applaus', 'ganz', {'lang': 5, 'raus': 1.0}),
]
ENDUNGEN = ('.wav', '.flac', '.ogg', '.mp3', '.aif', '.aiff', '.opus')


def lesen(p):
    roh = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    a = array.array('f')
    a.frombytes(roh)
    return a


def schreiben(a, ziel):
    ziel.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-',
                    '-c:a', 'libopus', '-b:a', '96k',
                    # bitgenau: gleiche Eingabe gibt die gleiche Datei – ein erneuter Lauf erzeugt keine Scheinänderungen in Git
                    '-fflags', '+bitexact', '-flags:a', '+bitexact', str(ziel)], input=a.tobytes(), check=True)


def pegel(a, rahmen):
    """Lautstärke (RMS) je Rahmen"""
    return [math.sqrt(sum(x * x for x in a[i:i + rahmen]) / rahmen) for i in range(0, len(a) - rahmen + 1, rahmen)]


def normieren(a, spitze=0.89, mittel=0):
    """Auf gleichen Spitzenpegel – oder, mit „mittel“, auf gleiche mittlere Lautstärke (für Schleifen, die
    gleichmäßig klingen sollen), ohne dabei die Spitzen zu übersteuern"""
    m = max((abs(x) for x in a), default=0)
    if m > 0:
        k = spitze / m
        if mittel:
            rms = math.sqrt(sum(x * x for x in a) / len(a))
            k = min(mittel / rms, 0.98 / m)
        for i in range(len(a)):
            a[i] *= k
    return a


def blenden(a, rein=0.004, raus=0.03):
    n1, n2 = int(rein * RATE), min(len(a) // 2, int(raus * RATE))
    for i in range(min(n1, len(a))):
        a[i] *= i / n1
    for i in range(n2):
        a[len(a) - 1 - i] *= i / n2
    return a


def stuecke(a, schwelle_db=-32, pause=0.12, min_dauer=0.08, max_dauer=2.5):
    """Zerlegt an Pausen: Bereiche, in denen der Pegel über der Schwelle liegt (relativ zur lautesten Stelle)"""
    rahmen = RATE // 100
    p = pegel(a, rahmen)
    if not p:
        return []
    grenze = max(p) * 10 ** (schwelle_db / 20)
    teile, start, still = [], None, 0
    for i, v in enumerate(p):
        if v >= grenze:
            if start is None:
                start = i
            still = 0
        elif start is not None:
            still += 1
            if still * rahmen >= pause * RATE:
                teile.append((start, i - still + 1))
                start = None
    if start is not None:
        teile.append((start, len(p)))
    aus = []
    for s, e in teile:
        a0, a1 = max(0, s * rahmen - rahmen), min(len(a), e * rahmen + 4 * rahmen)
        if (a1 - a0) / RATE >= min_dauer:
            aus.append(a[a0:min(a1, a0 + int(max_dauer * RATE))])
    return aus


def schleife(a, von, bis, blende=0.25):
    """Nahtlose Schleife: das Ende wird in den Anfang hineingeblendet"""
    s, e, b = int(von * RATE), int(bis * RATE), int(blende * RATE)
    e = min(e, len(a))
    s = min(s, max(0, e - 3 * b))
    teil = a[s:e]
    n = len(teil) - b
    aus = teil[:n]
    for i in range(b):
        w = i / b
        aus[i] = teil[n + i] * (1 - w) + aus[i] * w
    return aus


def main():
    if not NEU.exists():
        sys.exit(f'Ordner {NEU} fehlt – Originale dort ablegen (siehe geraeusche/QUELLEN.md).')
    dateien = sorted(p for p in NEU.rglob('*') if p.suffix.lower() in ENDUNGEN)
    liste, gefunden, zaehler = {}, set(), {}
    # alte Schnipsel weg, damit nichts Verwaistes liegen bleibt – außer den Hallen-Atmosphären von ElevenLabs
    # (publikum_<art>_<halle>, werkzeug/geraeusche/atmosphaere-elevenlabs.mjs), die hier nicht entstehen
    for alt in ZIEL.glob('*/*.opus'):
        if 'neu' not in alt.parts and not alt.parent.name.endswith(HALLEN):
            alt.unlink()
    for muster, art, wie, opt in QUELLEN:
        for p in dateien:
            if not re.search(muster, p.name):
                continue
            gefunden.add(muster)
            a = lesen(p)
            if wie == 'schleife':
                teile = [schleife(a, opt['von'], opt['bis'], opt.get('blende', 0.25))]
            elif wie == 'stueck':
                teile = [blenden(a[int(opt['von'] * RATE):int(opt['bis'] * RATE)], rein=0.3, raus=1.5)]
            else:
                teile = stuecke(a, max_dauer=opt.get('lang', 2.5))
                if wie == 'ganz':
                    teile = [max(teile, key=len)] if teile else []
                else:
                    teile = teile[:opt.get('max', 8)]
            for t in teile:
                t = normieren(t, mittel=0.14 if wie == 'schleife' else 0)
                if wie in ('ganz', 'einzeln'):
                    t = blenden(t, raus=opt.get('raus', 0.03))
                n = zaehler[art] = zaehler.get(art, 0) + 1
                ziel = ZIEL / art / f'{art}_{n:02d}.opus'
                schreiben(t, ziel)
                liste.setdefault(art, []).append({'datei': f'geraeusche/{art}/{ziel.name}', 'dauer': round(len(t) / RATE, 3),
                                                  'schleife': wie == 'schleife', 'quelle': p.name})
            print(f'{p.name[:60]:60} → {art}: {len(teile)} Schnipsel')
    try:
        alt = json.loads((ZIEL / 'liste.json').read_text())
        liste.update({k: v for k, v in alt.items() if k.endswith(HALLEN)})
    except (OSError, ValueError):
        pass
    (ZIEL / 'liste.json').write_text(json.dumps(liste, indent=1, ensure_ascii=False) + '\n')
    # Eigene Publikums-Dateien (publikum_…) sind freiwillig – die fehlen nicht
    fehlt = [m for m, *_ in QUELLEN if m not in gefunden and not m.startswith('^publikum_')]
    print(f'\n{sum(len(v) for v in liste.values())} Schnipsel in {len(liste)} Arten → geraeusche/liste.json')
    if fehlt:
        print('Nicht gefunden (wird im Spiel vom Synthesizer ersetzt):\n  ' + '\n  '.join(fehlt))


main()
