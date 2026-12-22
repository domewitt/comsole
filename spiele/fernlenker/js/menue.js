// Bausteine der Menüs: Streckenpläne, Autobilder, Steller, Wahlbänder und die Bedienung mit Steuerkreuz, Maus und Finger.
// Welche Seite was zeigt, steht in main.js (zeigeMenue). Aussehen: menue.css.
import * as THREE from 'three';
import { baueModell } from './auto.js';
import { ohneSchnitt } from './freiesicht.js';

// ---------- Streckenplan: die Linie von oben, je höher desto heller ----------
const plaene = new Map();
export function plan(def) {
  const id = def.thema + def.id; if (plaene.has(id)) return plaene.get(id);
  const P = def.punkte, xs = P.map((p) => p[0]), zs = P.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), g = Math.max(x1 - x0, z1 - z0), s = 88 / g;
  const Q = P.map((p) => [(6 + (88 - (x1 - x0) * s) / 2 + (p[0] - x0) * s).toFixed(1), (6 + (88 - (z1 - z0) * s) / 2 + (p[1] - z0) * s).toFixed(1)]), hoch = Math.max(...P.map((p) => p[2])), tief = Math.min(...P.map((p) => p[2]));
  const linie = Q.map((q, i) => (i ? 'L' : 'M') + q.join(' ')).join('') + 'Z'; let oben = '';
  if (hoch - tief > 8) for (let i = 0, an = false; i < P.length; i++) { const h = P[i][2] > tief + (hoch - tief) * 0.5; if (h) oben += (an ? 'L' : 'M') + Q[i].join(' '); an = h; }
  const svg = `<svg class="plan" viewBox="0 0 100 100" aria-hidden="true"><path class="p-rand" d="${linie}"/><path class="p-bahn" d="${linie}"/>${oben ? `<path class="p-hoch" d="${oben}"/>` : ''}<circle class="p-start" cx="${Q[0][0]}" cy="${Q[0][1]}" r="4.6"/></svg>`;
  plaene.set(id, svg); return svg;
}

// ---------- Autobild: das echte Modell in der Farbe des Fahrers, einmal aufgenommen ----------
const bilder = new Map(); let studio = null;
export function autoBild(renderer, umgebung, typ, farbe, nummer) {
  const k = typ.id + farbe + nummer; if (bilder.has(k)) return bilder.get(k);
  try {
    const B = 480, H = 300;
    if (!studio) { const s = new THREE.Scene(), l = new THREE.DirectionalLight('#fff3dc', 2.1), r = new THREE.DirectionalLight('#9fc4ff', 0.9); l.position.set(4, 7, 5); r.position.set(-5, 3, -4); s.add(new THREE.HemisphereLight('#ffffff', '#7a5a40', 0.85), l, r);
      const kam = new THREE.PerspectiveCamera(20, B / H, 0.1, 60); kam.position.set(5.4, 3.5, 7.2); kam.lookAt(0, 0.72, 0); studio = { s, kam }; }
    const m = baueModell(farbe, nummer, 1, typ, false), ziel = new THREE.WebGLRenderTarget(B, H, { samples: 4 }), alt = renderer.getRenderTarget(), schatten = renderer.shadowMap.enabled, ton = renderer.toneMapping;
    m.wurzel.traverse((o) => { if (o.material?.userData?.spiegelt) o.material.envMap = umgebung || null; }); studio.s.add(m.wurzel);
    renderer.shadowMap.enabled = false; renderer.toneMapping = THREE.NoToneMapping; renderer.setRenderTarget(ziel); const cf = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(); renderer.setClearColor(0, 0); renderer.clear(); ohneSchnitt(() => renderer.render(studio.s, studio.kam));
    const roh = new Uint8Array(B * H * 4); renderer.readRenderTargetPixels(ziel, 0, 0, B, H, roh);
    renderer.setRenderTarget(alt); renderer.shadowMap.enabled = schatten; renderer.toneMapping = ton; renderer.setClearColor(cf, ca); studio.s.remove(m.wurzel); ziel.dispose();
    const c = document.createElement('canvas'); c.width = B; c.height = H; const x = c.getContext('2d'), d = x.createImageData(B, H);
    for (let y = 0; y < H; y++) for (let i = 0; i < B; i++) { const a = ((H - 1 - y) * B + i) * 4, b = (y * B + i) * 4; for (let n = 0; n < 3; n++) { const v = roh[a + n] / 255; d.data[b + n] = 255 * Math.pow(Math.min(1, v), 1 / 2.2); } d.data[b + 3] = roh[a + 3]; }
    x.putImageData(d, 0, 0); const url = c.toDataURL(); bilder.set(k, url); return url;
  } catch (e) { console.warn('Autobild', e); return ''; }
}

// ---------- Bausteine ----------
export const taste = (t, pad = true) => `<kbd class="${pad ? 't-' + t : ''}">${t}</kbd>`;
export const steller = (label, wert, klein = '') => `<span class="s-name">${label}${klein ? `<small>${klein}</small>` : ''}</span><span class="s-wert"><b data-r="-1" aria-label="weniger">‹</b><i>${wert}</i><b data-r="1" aria-label="mehr">›</b></span>`;
export const wahlband = (label, namen, an) => `<span class="s-name">${label}</span><span class="band">${namen.map((n, i) => `<i data-o="${i}" class="${i === an ? 'an' : ''}">${n}</i>`).join('')}</span>`;
export const regler = (label, v, von = 10) => `<span class="s-name">${label}</span><span class="s-wert regler"><b data-r="-1" aria-label="leiser">‹</b><i>${Array.from({ length: von }, (_, i) => `<u class="${i < v ? 'an' : ''}"></u>`).join('')}</i><b data-r="1" aria-label="lauter">›</b></span>`;

// ---------- Bedienung ----------
// Das nächste Feld in dieser Richtung: So geht das Steuerkreuz in jeder Anordnung dorthin, wo man hinschaut (hochkant wie quer)
export function nachbar(el, k, richtung, geht) {
  const f = [...el.querySelectorAll('[data-k]')], jetzt = f.find((e) => +e.dataset.k === k); if (!jetzt) return k;
  const a = jetzt.getBoundingClientRect(), senk = richtung === 'hoch' || richtung === 'runter', vor = richtung === 'runter' || richtung === 'rechts' ? 1 : -1; let best = k, bw = 1e9;
  for (const e of f) { const n = +e.dataset.k; if (n === k || !geht(n)) continue; const b = e.getBoundingClientRect();
    const weg = senk ? (vor > 0 ? b.top - a.bottom : a.top - b.bottom) : vor > 0 ? b.left - a.right : a.left - b.right; if (weg < -6) continue;
    const luecke = senk ? Math.max(0, b.left - a.right, a.left - b.right) : Math.max(0, b.top - a.bottom, a.top - b.bottom); if (!senk && luecke > 0) continue;
    const mitte = senk ? Math.abs(b.left + b.width / 2 - a.left - a.width / 2) : Math.abs(b.top + b.height / 2 - a.top - a.height / 2), w = weg + luecke * 3 + mitte * 0.15 + (senk ? b.left * 0.004 : 0); if (w < bw) { bw = w; best = n; } }
  return best;
}
// Setzt neuen Inhalt ein, ohne dass die Liste springt. seite: nur ein Seitenwechsel wird eingeblendet
export function einsetzen(el, html, seite, folgen) {
  const alt = el.querySelector('.rolle')?.scrollTop || 0, quer = el.querySelector('.karten')?.scrollLeft || 0, neu = el.dataset.seite !== seite; el.dataset.seite = seite; el.innerHTML = html; el.classList.toggle('neu', neu);
  const r = el.querySelector('.rolle'), q = el.querySelector('.karten'); if (r && !neu) r.scrollTop = alt; if (q && !neu) q.scrollLeft = quer;
  if (folgen || neu) { const a = el.querySelector('.an[data-k]'), im = (kasten, x) => { if (!kasten?.contains(a)) return; const A = a.getBoundingClientRect(), K = kasten.getBoundingClientRect(); if (x) kasten.scrollLeft += A.left + A.width / 2 - K.left - K.width / 2; else if (A.top < K.top + 8) kasten.scrollTop -= K.top + 8 - A.top; else if (A.bottom > K.bottom - 8) kasten.scrollTop += A.bottom - K.bottom + 8; }; if (a) { im(q, true); im(r, false); } }
}
