// 3D-Drehansicht aller Leiter-Gegner: links die Liste, rechts der Bot zum Drehen (Maus ziehen, Mausrad zoomt).
// Im Arbeitsordner: /werkzeug/galerie/dreh.html. Als eine einzige Datei zum Weitergeben: werkzeug/galerie/baue-dreh.sh
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { KAT } from '../../src/module.js';
import { buildPartObject, verlaeufeMalen } from '../../src/meshes.js';
import { modellLicht, modellUmgebung } from '../../src/modell.js';
import { gegnerFuerStufe } from '../../src/leiter.js';
import { KAMPFWEISEN } from '../../src/besetzung.js';

const liste = document.getElementById('liste'), info = document.getElementById('info'), buehne = document.getElementById('buehne');
const r = new THREE.WebGLRenderer({ antialias: true });
r.setPixelRatio(Math.min(2, devicePixelRatio));
r.toneMapping = THREE.ACESFilmicToneMapping;
buehne.append(r.domElement);
const szene = new THREE.Scene();
szene.background = new THREE.Color('#1d3b5f');
modellLicht(szene);
modellUmgebung(szene, r);
const boden = new THREE.GridHelper(4, 20, '#3d6a99', '#2a4f78');
boden.position.y = -0.0;
szene.add(boden);
const kamera = new THREE.PerspectiveCamera(32, 1, 0.01, 50);
kamera.position.set(0.9, 0.7, -1.1); // schräg von vorn (die Front zeigt nach −z)
const steuer = new OrbitControls(kamera, r.domElement);
steuer.enableDamping = true;
steuer.autoRotate = true;
steuer.autoRotateSpeed = 1.2;
steuer.minDistance = 0.25; steuer.maxDistance = 4;
r.domElement.addEventListener('pointerdown', () => { steuer.autoRotate = false; document.getElementById('dreh').checked = false; });
document.getElementById('dreh').addEventListener('change', (e) => { steuer.autoRotate = e.target.checked; });

const groesse = () => { const w = buehne.clientWidth, h = buehne.clientHeight; r.setSize(w, h); kamera.aspect = w / h; kamera.updateProjectionMatrix(); };
addEventListener('resize', groesse);
groesse();

let aktuell = null, stufe = 1;
const gegner = [];
for (let n = 1; n <= 150; n++) gegner.push(gegnerFuerStufe(n));

function zeige(n) {
  stufe = n;
  const g = gegner[n - 1];
  if (aktuell) { szene.remove(aktuell); aktuell.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose(); }); }
  const innen = new THREE.Group();
  for (const p of g.bp.parts) innen.add(buildPartObject(p, KAT));
  verlaeufeMalen(innen, g.bp.parts);
  const kasten = new THREE.Box3().setFromObject(innen), s = kasten.getSize(new THREE.Vector3()), m = kasten.getCenter(new THREE.Vector3());
  innen.position.set(-m.x, -kasten.min.y, -m.z);
  aktuell = new THREE.Group();
  aktuell.add(innen);
  aktuell.scale.setScalar(0.6 / Math.max(s.x, s.z));
  szene.add(aktuell);
  steuer.target.set(0, (s.y * 0.6 / Math.max(s.x, s.z)) * 0.45, 0);
  for (const el of liste.children) el.classList.toggle('an', +el.dataset.n === n);
  liste.querySelector('.an')?.scrollIntoView({ block: 'nearest' });
  info.innerHTML = `<small>Stufe ${n}${g.boss ? (g.legende ? ' · Legende' : ' · Boss') : ''}</small><b>${g.name}</b>`
    + `<span>${g.stil}${g.charakter ? ` · ${g.charakter}` : ''}</span>${g.art && KAMPFWEISEN[g.art] ? `<span>Kampfweise: ${KAMPFWEISEN[g.art]}</span>` : ''}`;
  location.hash = n;
  notizZeigen();
}

// Feedback je Bot: Haken „passt“ oder „überarbeiten“ plus freier Text. Bleibt im Browser gespeichert (localStorage)
// und lässt sich als Markdown-Datei speichern oder kopieren, um es weiterzugeben.
// Runde 5 (Tiere als ganzer Bot, nichts schwebt mehr, 08.12.2026): eigener Speicher, damit die Kommentare der Vorrunden nicht wieder auftauchen
const SPEICHER = 'botschmiede-gegner-feedback-runde5';
const notizen = (() => { try { return JSON.parse(localStorage.getItem(SPEICHER)) || {}; } catch { return {}; } })();
const textFeld = document.getElementById('text'), stand = document.getElementById('stand');
const wahlKnoepfe = [...document.querySelectorAll('#notiz .wahl button')];
function sichern() {
  try { localStorage.setItem(SPEICHER, JSON.stringify(notizen)); } catch { /* privates Fenster: dann nur bis zum Schließen */ }
  for (const el of liste.children) {
    const e = notizen[el.dataset.n];
    el.classList.toggle('ok', e?.s === 'ok'); el.classList.toggle('aendern', e?.s === 'aendern'); el.classList.toggle('notiz', !!e?.t);
  }
  const alle = Object.values(notizen).filter((e) => e.s || e.t);
  stand.textContent = `${alle.length} von 150 kommentiert · ${alle.filter((e) => e.s === 'ok').length} passt · ${alle.filter((e) => e.s === 'aendern').length} überarbeiten`;
}
function notizZeigen() {
  const e = notizen[stufe] || {};
  textFeld.value = e.t || '';
  for (const k of wahlKnoepfe) k.classList.toggle('an', e.s === k.dataset.s);
}
function eintrag() {
  const g = gegner[stufe - 1];
  return (notizen[stufe] ||= { name: g.name });
}
textFeld.addEventListener('input', () => { const e = eintrag(); e.t = textFeld.value.trim() ? textFeld.value : ''; e.name = gegner[stufe - 1].name; sichern(); });
for (const k of wahlKnoepfe) k.onclick = () => { const e = eintrag(); e.s = e.s === k.dataset.s ? '' : k.dataset.s; notizZeigen(); sichern(); };
function alsText() {
  const zeilen = [`# Feedback zu den Leiter-Gegnern – Runde 5 (${new Date().toLocaleString('de-DE')})`, '', stand.textContent, ''];
  for (const g of gegner) {
    const e = notizen[g.stufe];
    if (!e || (!e.s && !e.t)) continue;
    const s = e.s === 'ok' ? '✓ passt' : e.s === 'aendern' ? '✎ überarbeiten' : '';
    zeilen.push(`## ${g.stufe} · ${g.name}${s ? ` — ${s}` : ''}`, `${g.stil}${g.charakter ? ` · ${g.charakter}` : ''}${g.art ? ` · ${g.art}` : ''}`);
    if (e.t) zeilen.push('', e.t.trim());
    zeilen.push('');
  }
  return zeilen.join('\n');
}
document.getElementById('export').onclick = () => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([alsText()], { type: 'text/markdown' }));
  a.download = `gegner-feedback-runde5-${new Date().toISOString().slice(0, 10)}.md`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
document.getElementById('kopie').onclick = async (ev) => {
  try { await navigator.clipboard.writeText(alsText()); ev.target.textContent = 'Kopiert ✓'; } catch { ev.target.textContent = 'Geht nicht – bitte Datei'; }
  setTimeout(() => { ev.target.textContent = 'Kopieren'; }, 1800);
};

for (const g of gegner) {
  const z = document.createElement('div');
  z.dataset.n = g.stufe;
  z.className = g.boss ? 'boss' : '';
  z.innerHTML = `<i>${g.stufe}</i>${g.name}`;
  z.onclick = () => zeige(g.stufe);
  liste.append(z);
}
addEventListener('keydown', (e) => {
  if (e.target === textFeld) return; // beim Schreiben keine Bot-Wechsel
  if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { zeige(Math.min(150, stufe + 1)); e.preventDefault(); }
  if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { zeige(Math.max(1, stufe - 1)); e.preventDefault(); }
});
sichern();
zeige(+location.hash.slice(1) || 1);
r.setAnimationLoop(() => { steuer.update(); r.render(szene, kamera); });
