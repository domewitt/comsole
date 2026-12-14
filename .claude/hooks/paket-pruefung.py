#!/usr/bin/env python3
"""Paket-Prüfung für Claude Code (PreToolUse-Hook auf Bash, eingetragen in .claude/settings.json).

Bevor Claude ein Paket installiert oder ausführt (npm install/i/add, npx, yarn/pnpm/bun add, pnpm dlx, bunx,
pip/pip3 install, python -m pip install, uv add, uv pip install, pipx install/run, brew install), schaut dieses
Skript jedes genannte Paket nach und warnt:

  stark (Claude muss nachfragen, der Mensch entscheidet):
    - das Paket gibt es gar nicht (Tippfehler oder ausgedachter Name, „Slopsquatting“)
    - bekannte Schwachstellen in der Version laut OSV (osv.dev)
    - der Name ähnelt einem bekannten Paket, ist es aber nicht (Typosquatting)
    - das Paket ist jünger als 30 Tage
  schwach (nur Hinweis):
    - die neueste Version ist jünger als 3 Tage
    - wenige Downloads (npm: unter 1000 pro Woche)
    - das npm-Paket führt beim Installieren Skripte aus (preinstall/install/postinstall)
    - Pakete aus Dateien (-r requirements.txt) oder URLs, die nicht geprüft werden konnten

Es gibt nie „allow“ zurück, kann also keine Rückfrage und keine Berechtigung überspringen. Ohne Netz, bei
Zeitüberschreitung oder Fehlern schweigt es (der Befehl läuft dann wie ohne Hook durch die normale Berechtigung).
Nur Python-Standardbibliothek. Abfragen gehen nur an registry.npmjs.org, api.npmjs.org, pypi.org,
formulae.brew.sh und api.osv.dev, und enthalten nur Paketnamen und Versionen.
Ausprobieren: echo '{"tool_input":{"command":"npm i lodahs"}}' | python3 .claude/hooks/paket-pruefung.py
"""
import json
import re
import os
import shlex
import ssl
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

ZEIT = 5  # Sekunden je Abfrage
NEU_TAGE, FRISCH_TAGE, WENIG_DOWNLOADS = 30, 3, 1000

BEKANNT = {
  'npm': ['react', 'react-dom', 'lodash', 'express', 'axios', 'chalk', 'commander', 'debug', 'esbuild', 'typescript',
          'webpack', 'vite', 'three', 'eslint', 'prettier', 'jest', 'vitest', 'moment', 'dayjs', 'uuid', 'dotenv',
          'request', 'yargs', 'inquirer', 'ws', 'socket.io', 'next', 'vue', 'svelte', 'wrangler', 'playwright',
          'puppeteer', 'sharp', 'nodemon', 'rimraf', 'glob', 'minimist', 'semver', 'cross-env', 'body-parser',
          'cors', 'jsonwebtoken', 'bcrypt', 'mongoose', 'redis', 'pg', 'mysql', 'tailwindcss', 'postcss',
          'autoprefixer', 'babel-core', 'rollup', 'serve', 'http-server', 'colors', 'node-fetch', 'zod', 'qrcode'],
  'PyPI': ['requests', 'numpy', 'pandas', 'pillow', 'cryptography', 'flask', 'django', 'urllib3', 'setuptools',
           'pyyaml', 'boto3', 'matplotlib', 'scipy', 'beautifulsoup4', 'selenium', 'pytest', 'certifi', 'idna',
           'six', 'python-dateutil', 'jinja2', 'click', 'rich', 'httpx', 'pydantic', 'fastapi', 'uvicorn', 'openai',
           'anthropic', 'opencv-python', 'scikit-learn', 'torch', 'tensorflow', 'pyqrcode', 'qrcode', 'colorama'],
}


# Zertifikate: die des Systems dazu (Python von python.org bringt oft keine mit). Die Prüfung bleibt immer an.
TLS = ssl.create_default_context()
for _datei in ('/etc/ssl/cert.pem', '/opt/homebrew/etc/ca-certificates/cert.pem', '/usr/local/etc/ca-certificates/cert.pem'):
  if os.path.exists(_datei):
    try: TLS.load_verify_locations(_datei)
    except Exception: pass
OFFLINE = []  # Abfragen, die gar nicht ankamen


def hole(url, daten=None):
  kopf = {'User-Agent': 'paket-pruefung', 'Accept': 'application/json'}
  if daten is not None:
    kopf['Content-Type'] = 'application/json'
    daten = json.dumps(daten).encode()
  try:
    with urllib.request.urlopen(urllib.request.Request(url, data=daten, headers=kopf), timeout=ZEIT, context=TLS) as a:
      return a.status, json.loads(a.read().decode('utf-8', 'replace'))
  except urllib.error.HTTPError as f:
    return f.code, None
  except Exception:
    OFFLINE.append(url)
    return None, None


def tage_her(zeit):
  try:
    return (datetime.now(timezone.utc) - datetime.fromisoformat(zeit.replace('Z', '+00:00'))).days
  except Exception:
    return None


def abstand(a, b):  # Damerau-Levenshtein, reicht für kurze Namen
  d = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
  for i in range(len(a) + 1): d[i][0] = i
  for j in range(len(b) + 1): d[0][j] = j
  for i in range(1, len(a) + 1):
    for j in range(1, len(b) + 1):
      d[i][j] = min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] != b[j - 1]))
      if i > 1 and j > 1 and a[i - 1] == b[j - 2] and a[i - 2] == b[j - 1]:
        d[i][j] = min(d[i][j], d[i - 2][j - 2] + 1)
  return d[-1][-1]


def aehnelt(name, welt):
  n = name.lower().split('/')[-1]
  if name.lower() in BEKANNT[welt]: return None
  for b in BEKANNT[welt]:
    grenze = 1 if len(b) <= 5 else 2
    if n != b and abs(len(n) - len(b)) <= grenze and abstand(n, b) <= grenze:
      return b
  return None


def osv(welt, name, version):
  if not version: return []
  s, d = hole('https://api.osv.dev/v1/query', {'package': {'name': name, 'ecosystem': welt}, 'version': version})
  if s != 200 or not d: return []
  return [v.get('id', '?') for v in d.get('vulns', [])]


# ---------- Befehle zerlegen ----------
def teilbefehle(befehl):
  # an ; && || | und Zeilenumbrüchen trennen (grob, reicht für Installationsbefehle)
  for teil in re.split(r'&&|\|\||[;|\n]', befehl):
    try:
      w = shlex.split(teil)
    except ValueError:
      w = teil.split()
    while w and re.match(r'^\w+=', w[0]): w = w[1:]  # FOO=bar npm i …
    while w and w[0] in ('sudo', 'command', 'exec', 'time', 'env'): w = w[1:]
    if w: yield w


MIT_WERT = {'--prefix', '-w', '--workspace', '--registry', '--cache', '-C', '--dir', '--index-url', '-i',
            '--extra-index-url', '--target', '-t', '--python', '-p', '--package', '--tag', '--cwd', '--filter'}


def namen(args):
  raus, weiter = [], False
  for a in args:
    if weiter: weiter = False; continue
    if a in MIT_WERT: weiter = True; continue
    if a.startswith('-'): continue
    raus.append(a)
  return raus


def finde(w):
  """Liefert [(welt, spec)] und Hinweise für nicht prüfbare Angaben."""
  cmd, rest, funde, hinweise = w[0].split('/')[-1], w[1:], [], []
  if cmd in ('python', 'python3') and rest[:2] == ['-m', 'pip']: cmd, rest = 'pip', rest[2:]
  if cmd == 'uv' and rest[:1] == ['pip']: cmd, rest = 'pip', rest[1:]
  if cmd in ('npm', 'pnpm', 'yarn', 'bun'):
    if rest[:1] and rest[0] in ('install', 'i', 'add', 'isntall', 'in') and namen(rest[1:]):
      funde = [('npm', s) for s in namen(rest[1:])]
    elif cmd == 'npm' and rest[:1] == ['exec']:
      funde = [('npm', s) for s in namen(rest[1:])[:1]]
    elif cmd in ('pnpm', 'yarn') and rest[:1] == ['dlx']:
      funde = [('npm', s) for s in namen(rest[1:])[:1]]
  elif cmd in ('npx', 'bunx'):
    p = [a for a in rest if a.startswith('--package=')]
    funde = [('npm', p[0].split('=', 1)[1])] if p else [('npm', s) for s in namen(rest)[:1]]
  elif cmd in ('pip', 'pip3'):
    if rest[:1] == ['install']:
      for i, a in enumerate(rest):
        if a in ('-r', '--requirement', '-c', '--constraint') and i + 1 < len(rest):
          hinweise.append(f'Pakete aus {rest[i + 1]} wurden nicht einzeln geprüft.')
      args = [a for i, a in enumerate(rest[1:], 1) if rest[i - 1] not in ('-r', '--requirement', '-c', '--constraint', '-e', '--editable')]
      funde = [('PyPI', s) for s in namen(args)]
  elif cmd == 'uv' and rest[:1] == ['add']:
    funde = [('PyPI', s) for s in namen(rest[1:])]
  elif cmd == 'pipx' and rest[:1] in (['install'], ['run']):
    funde = [('PyPI', s) for s in namen(rest[1:])[:1]]
  elif cmd == 'brew' and rest[:1] in (['install'], ['reinstall']):
    art = 'cask' if '--cask' in rest else 'formula'
    funde = [('brew-' + art, s) for s in namen(rest[1:])]
  geprueft = []
  for welt, s in funde:
    if re.match(r'^(\.|/|~|https?:|git\+|git:|file:|github:)', s) or s.endswith(('.tgz', '.tar.gz', '.whl', '.zip')):
      hinweise.append(f'„{s}“ ist eine Datei, ein Ordner oder eine URL und wurde nicht geprüft.')
    else:
      geprueft.append((welt, s))
  return geprueft, hinweise


# ---------- Prüfungen je Welt ----------
def pruefe_npm(spec):
  m = re.match(r'^(@[^/@]+/[^@]+|[^@]+)(?:@(.+))?$', spec)
  if not m: return [], []
  name, wunsch = m.group(1), m.group(2)
  stark, schwach = [], []
  s, d = hole('https://registry.npmjs.org/' + urllib.parse.quote(name, safe='@'))
  if s == 404: return [f'npm-Paket „{name}“ gibt es nicht (Tippfehler oder ausgedachter Name?).'], []
  if s != 200 or not d: return [], []
  if aehn := aehnelt(name, 'npm'): stark.append(f'„{name}“ ähnelt dem bekannten Paket „{aehn}“. Tippfehler oder Nachahmung?')
  zeiten = d.get('time', {})
  alter = tage_her(zeiten.get('created', ''))
  if alter is not None and alter < NEU_TAGE: stark.append(f'„{name}“ gibt es erst seit {alter} Tagen.')
  version = wunsch if wunsch and wunsch in d.get('versions', {}) else d.get('dist-tags', {}).get('latest')
  frisch = tage_her(zeiten.get(version or '', ''))
  if frisch is not None and frisch < FRISCH_TAGE and (alter or 0) >= NEU_TAGE:
    schwach.append(f'„{name}@{version}“ ist erst {frisch} Tage alt (frische Versionen sind öfter gekapert).')
  skripte = (d.get('versions', {}).get(version or '', {}) or {}).get('scripts', {}) or {}
  laeuft = [k for k in ('preinstall', 'install', 'postinstall') if k in skripte]
  if laeuft: schwach.append(f'„{name}“ führt beim Installieren Skripte aus ({", ".join(laeuft)}).')
  s2, dl = hole('https://api.npmjs.org/downloads/point/last-week/' + urllib.parse.quote(name, safe='@'))
  if s2 == 200 and dl and dl.get('downloads', 0) < WENIG_DOWNLOADS:
    schwach.append(f'„{name}“ hat nur {dl.get("downloads", 0)} Downloads pro Woche.')
  if luecken := osv('npm', name, version):
    stark.append(f'„{name}@{version}“ hat bekannte Schwachstellen: {", ".join(luecken[:5])}.')
  return stark, schwach


def pruefe_pypi(spec):
  m = re.match(r'^([A-Za-z0-9][A-Za-z0-9._-]*)(?:\[[^\]]*\])?\s*(?:==\s*([^,;\s]+))?', spec)
  if not m: return [], []
  name, wunsch = m.group(1), m.group(2)
  stark, schwach = [], []
  s, d = hole(f'https://pypi.org/pypi/{urllib.parse.quote(name)}/json')
  if s == 404: return [f'PyPI-Paket „{name}“ gibt es nicht (Tippfehler oder ausgedachter Name?).'], []
  if s != 200 or not d: return [], []
  if aehn := aehnelt(name, 'PyPI'): stark.append(f'„{name}“ ähnelt dem bekannten Paket „{aehn}“. Tippfehler oder Nachahmung?')
  erste = [f.get('upload_time_iso_8601', '') for fs in d.get('releases', {}).values() for f in fs]
  erste = min([e for e in erste if e], default='')
  alter = tage_her(erste) if erste else None
  if alter is not None and alter < NEU_TAGE: stark.append(f'„{name}“ gibt es erst seit {alter} Tagen.')
  version = wunsch or d.get('info', {}).get('version')
  dateien = d.get('releases', {}).get(version or '', [])
  frisch = min([t for t in (tage_her(f.get('upload_time_iso_8601', '')) for f in dateien) if t is not None], default=None)
  if frisch is not None and frisch < FRISCH_TAGE and (alter or 0) >= NEU_TAGE:
    schwach.append(f'„{name}=={version}“ ist erst {frisch} Tage alt.')
  if luecken := osv('PyPI', name, version):
    stark.append(f'„{name}=={version}“ hat bekannte Schwachstellen: {", ".join(luecken[:5])}.')
  return stark, schwach


def pruefe_brew(art, name):
  name = name.split('/')[-1]  # tap/name
  s, d = hole(f'https://formulae.brew.sh/api/{art}/{urllib.parse.quote(name)}.json')
  if s == 404: return [f'Homebrew-{"Cask" if art == "cask" else "Formel"} „{name}“ gibt es nicht (oder nur in einem fremden Tap).'], []
  if s != 200 or not d: return [], []
  n = ((d.get('analytics') or {}).get('install') or {}).get('30d') or {}
  zahl = sum(n.values()) if isinstance(n, dict) else 0
  return [], ([f'„{name}“ wurde in 30 Tagen nur {zahl}-mal über Homebrew installiert.'] if zahl and zahl < 100 else [])


def pruefe(welt, spec):
  try:
    if welt == 'npm': return pruefe_npm(spec)
    if welt == 'PyPI': return pruefe_pypi(spec)
    return pruefe_brew(welt.split('-')[1], spec)
  except Exception:
    return [], []


def main():
  try:
    befehl = json.load(sys.stdin).get('tool_input', {}).get('command', '')
  except Exception:
    return
  if not isinstance(befehl, str) or not re.search(r'\b(npm|npx|pnpm|yarn|bun|bunx|pip3?|pipx|uv|brew|python3?)\b', befehl):
    return
  funde, hinweise = [], []
  for w in teilbefehle(befehl):
    f, h = finde(w)
    funde += f; hinweise += h
  funde = list(dict.fromkeys(funde))[:15]
  if not funde and not hinweise: return
  stark, schwach = [], list(hinweise)
  with ThreadPoolExecutor(max_workers=8) as pool:
    for st, sw in pool.map(lambda x: pruefe(*x), funde):
      stark += st; schwach += sw
  if OFFLINE and len(OFFLINE) >= len(funde):
    schwach.append('Die Paket-Registries waren nicht erreichbar, die Pakete sind ungeprüft.')
  if not stark and not schwach: return
  text = 'Paket-Prüfung: ' + ' '.join(stark + schwach)
  aus = {'systemMessage': text, 'hookSpecificOutput': {'hookEventName': 'PreToolUse', 'additionalContext': text}}
  if stark:  # nie „allow“: höchstens zur Rückfrage zwingen
    aus['hookSpecificOutput'].update({'permissionDecision': 'ask', 'permissionDecisionReason': text})
  print(json.dumps(aus, ensure_ascii=False))


if __name__ == '__main__':
  main()
