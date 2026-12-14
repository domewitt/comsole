#!/bin/sh
# Baut die 3D-Drehansicht als eine einzige HTML-Datei (ohne Server, ohne Internet): werkzeug/galerie/gegner-3d.html
cd "$(dirname "$0")/../.." || exit 1
THREE=werkzeug/versand/node_modules/three
ESBUILD=${ESBUILD:-$(command -v esbuild || echo "$HOME/.phaina-demo-tools/node_modules/.bin/esbuild")}
"$ESBUILD" werkzeug/galerie/dreh.js --bundle --format=esm --minify --log-level=warning \
  --alias:three/addons=./$THREE/examples/jsm --alias:three=./$THREE/build/three.module.js --outfile=/tmp/dreh-bundle.js || exit 1
python3 - <<'PY'
s = open('werkzeug/galerie/dreh.html').read()
import re
s = re.sub(r'<script type="importmap">.*?</script>\n', '', s, flags=re.S)
js = open('/tmp/dreh-bundle.js').read().replace('</script', '<\\/script')
s = s.replace('<script type="module" src="./dreh.js"></script>', '<script type="module">' + js + '</script>')
open('werkzeug/galerie/gegner-3d.html', 'w').write(s)
print('gegner-3d.html', round(len(s) / 1e6, 1), 'MB')
PY
