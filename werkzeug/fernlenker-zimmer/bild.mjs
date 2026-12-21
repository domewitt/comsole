// Macht aus den Plänen (<zimmer>.svg) Bilder (<zimmer>.png), damit man sie ansehen kann.
// Aufruf: node werkzeug/fernlenker-zimmer/bild.mjs wohnzimmer [weitere …]
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const HIER = dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch();
for (const n of process.argv.slice(2)) {
  const svg = readFileSync(join(HIER, `${n}.svg`), 'utf8');
  const [, w, h] = svg.match(/width="([\d.]+)" height="([\d.]+)"/);
  const page = await browser.newPage({ viewport: { width: Math.ceil(+w), height: Math.ceil(+h) } });
  await page.setContent(`<body style="margin:0">${svg}</body>`);
  await page.screenshot({ path: join(HIER, `${n}.png`) });
  await page.close();
  console.log(join(HIER, `${n}.png`));
}
await browser.close();
