// Ruhige Fotostudio-Bühne: ein großes helles Papier als Boden und Hintergrund, weiches Licht von der Seite.
import * as THREE from '../three.module.min.js';
import { LICHT } from './papier.js';
export function buehne(leinwand) {
  const klein = matchMedia('(pointer: coarse)').matches;
  const r = new THREE.WebGLRenderer({ canvas: leinwand, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.VSMShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
  const s = new THREE.Scene(), GRUND = '#c9cac6'; s.background = new THREE.Color(GRUND); s.fog = new THREE.Fog(GRUND, 6, 15);
  // Umgebungslicht aus zwei Softboxen und einer dunklen Decke
  const raum = new THREE.Scene(), kasten = (w, h, x, y, z, f, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(f).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); raum.add(m); }; raum.background = new THREE.Color('#7b7f80'); kasten(7, 7, 5, 6, 5, '#fff4e6', 5); kasten(5, 8, -8, 3, 2, '#dbe8f5', 1.6); kasten(30, 30, 0, -5, 0, '#cfc8bd', 1.5);
  const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(raum, .04).texture;
  const l = new THREE.DirectionalLight('#fff1df', 2.5); l.position.set(3.2, 5.2, 3.4); l.castShadow = true; l.shadow.mapSize.setScalar(klein ? 1024 : 2048); Object.assign(l.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 14 }); l.shadow.radius = klein ? 2.5 : 4; l.shadow.blurSamples = klein ? 7 : 10; l.shadow.bias = -.0004; l.shadow.normalBias = .006; s.add(l, l.target);
  const boden = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: '#b9bbb8', roughness: 1, envMapIntensity: .75 })); boden.rotation.x = -Math.PI / 2; boden.receiveShadow = true; s.add(boden);
  const k = new THREE.PerspectiveCamera(24, 1, .1, 60), v = new THREE.Vector3(); return { r, s, k, l, boden, male() { v.copy(l.position).sub(l.target.position).normalize().transformDirection(k.matrixWorldInverse); LICHT.value.copy(v); r.render(s, k); } };
}
