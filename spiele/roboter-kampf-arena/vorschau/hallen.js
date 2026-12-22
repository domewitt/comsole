// Entwicklerhilfe: alle Hallen der Ligen auf einem Blatt. Im laufenden Spiel in die Konsole:
//   (await import('./vorschau/hallen.js')).blatt({ von: 0, bis: 10 })
// Zeigt jede Halle aus der Kampfkamera, aus Augenhöhe und vom Beginn der Einlauffahrt.
import * as THREE from 'three';
import { LIGA_STILE } from '../src/ligen.js';

export async function blatt({ von = 0, bis = 10, posen = ['kampf', 'tief', 'einlauf'], breite = 460, hoehe = 250 } = {}) {
  const app = window.botschmiede, a = app.arena, R = a.grafik.renderer, box = document.createElement('div'), info = [];
  document.getElementById('hallenblatt')?.remove();
  box.id = 'hallenblatt';
  box.style.cssText = `position:fixed;inset:0;z-index:99999;background:#111;display:grid;grid-template-columns:repeat(${posen.length},1fr);gap:2px;overflow:auto;align-content:start;font:11px system-ui;color:#fff`;
  const k0 = { p: a.kamera.position.clone(), q: a.kamera.quaternion.clone(), f: a.kamera.fov, as: a.kamera.aspect, far: a.kamera.far }, liga0 = a.liga;
  const g0 = R.getSize(new THREE.Vector2()), pix = R.getPixelRatio();
  for (let i = von; i <= bis; i++) {
    const t0 = performance.now(), L = LIGA_STILE[i];
    a.liga = { stufe: i, titel: L.name, unter: `Stufe ${i * 10 + 1}`, kapitel: i + 1 };
    a.baueArenaOptik();
    const bau = Math.round(performance.now() - t0);
    for (const pose of posen) {
      const K = a.kamera, I = L.intro;
      if (pose === 'kampf') { K.position.set(0.5, 1.75, 3.3); K.lookAt(0, 0.05, -0.15); }
      else if (pose === 'tief') { K.position.set(1.1, 0.75, 2.5); K.lookAt(-0.4, 0.75, -2.5); }
      else { K.position.set(Math.sin(I.schwenk) * I.r, I.h, Math.cos(I.schwenk) * I.r); K.lookAt(0, I.blickH, 0); }
      K.aspect = breite / hoehe; K.updateProjectionMatrix(); K.updateMatrixWorld();
      for (let n = 0; n < 3; n++) a.umgebung.update(0.3, 12 + n, { jubel: pose === 'einlauf' ? 0.7 : 0.2, feuerwerk: pose === 'einlauf', kamera: K });
      R.setPixelRatio(1); R.setSize(breite, hoehe, false); a.grafik.groesse(breite, hoehe, 1);
      R.info.autoReset = false; R.info.reset();
      a.grafik.render(0.016, 0, false);
      const f = document.createElement('div'), b = new Image();
      b.src = R.domElement.toDataURL('image/jpeg', 0.9); b.style.cssText = 'width:100%;display:block';
      f.append(b, `${i} ${L.name} · ${pose} · ${bau} ms · ${R.info.render.calls} Aufrufe · ${Math.round(R.info.render.triangles / 1000)}k Dreiecke`);
      R.info.autoReset = true;
      info.push(`${i}/${pose}: ${bau} ms, ${R.info.render.calls}`);
      box.append(f);
    }
    await new Promise((r) => setTimeout(r, 0));
  }
  a.liga = liga0; a.baueArenaOptik();
  a.kamera.position.copy(k0.p); a.kamera.quaternion.copy(k0.q); a.kamera.aspect = k0.as; a.kamera.updateProjectionMatrix();
  R.setPixelRatio(pix); R.setSize(g0.x, g0.y, false); a.grafik.groesse(g0.x, g0.y, pix);
  document.body.append(box);
  return info;
}
