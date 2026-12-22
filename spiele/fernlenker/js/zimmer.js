// Lädt ein Zimmer aus Blender (zimmer/<id>.glb) und macht es spielbereit: Eckpunkt-Materialien (muster.js), wenige Zeichenaufrufe,
// Wände einzeln (sie werden zur Kamera hin ausgeblendet) und alles Lebendige als eigene Objekte (leben.js).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MUSTER, musterMaterial, zeit } from './muster.js';
import { Leben } from './leben.js';
import { mitSchnitt, schnittSchatten } from './freiesicht.js';

const KACHEL = 110; // Kantenlänge der Blöcke, in die Festes zusammengefasst wird (fürs Weglassen außerhalb des Bildes)
const WAND = /^(wand_[nswo]|decke)$/;

export function umbauen(geo, mat, m4, welt) {
  const g = new THREE.BufferGeometry(), P = geo.attributes.position, N = geo.attributes.normal, C = geo.attributes.color, n = P.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), f1 = new Uint16Array(n * 3), f2 = new Uint16Array(n * 3), wt = new Uint8Array(n * 4), ruhe = new Float32Array(n * 3);
  const v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m4), wm = welt || m4;
  // Farben linear in 16 Bit: 8 Bit würden dunkle Töne stufig machen
  const a = mat.color, b = new THREE.Color(mat.userData.f2 || a), art = Math.max(0, MUSTER.indexOf(mat.userData.mu || ''));
  if (!mat.userData.f2) b.copy(a);
  const e = mat.emissive ? Math.max(mat.emissive.r, mat.emissive.g, mat.emissive.b) * (mat.emissiveIntensity || 1) : 0;
  const F = e > 0.01 ? mat.emissive.clone().multiplyScalar(1 / Math.max(mat.emissive.r, mat.emissive.g, mat.emissive.b)) : a;
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(P, i).applyMatrix4(m4); pos.set([v.x, v.y, v.z], i * 3);
    v.fromBufferAttribute(P, i).applyMatrix4(wm); ruhe.set([v.x, v.y, v.z], i * 3);
    v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.set([v.x, v.y, v.z], i * 3);
    const ao = C ? C.getX(i) : 1;
    f1.set([F.r * ao * 65535, F.g * ao * 65535, F.b * ao * 65535], i * 3); f2.set([b.r * ao * 65535, b.g * ao * 65535, b.b * ao * 65535], i * 3);
    wt.set([mat.roughness * 255, mat.metalness * 255, art, Math.min(1, e / 4) * 255], i * 4);
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('ruhe', new THREE.BufferAttribute(ruhe, 3));
  g.setAttribute('color', new THREE.BufferAttribute(f1, 3, true)); g.setAttribute('farbe2', new THREE.BufferAttribute(f2, 3, true)); g.setAttribute('werte', new THREE.BufferAttribute(wt, 4, true));
  g.setIndex(geo.index ? Array.from(geo.index.array) : Array.from({ length: n }, (_, i) => i));
  return g;
}

export async function ladeZimmer(url, { grafik = 2 } = {}) {
  const lader = new GLTFLoader(); lader.setMeshoptDecoder(MeshoptDecoder);
  const { scene } = await lader.loadAsync(url); scene.updateMatrixWorld(true);
  const wurzel = new THREE.Group(); wurzel.name = 'zimmer';
  const fest = musterMaterial({}, grafik), beid = musterMaterial({ side: THREE.DoubleSide }, grafik), glas = new Map();
  for (const m of [fest, beid]) { m.userData.spiegelt = true; m.envMapIntensity = 0.45; }
  const toepfe = new Map(), waende = {}, I = new THREE.Matrix4();
  const topf = (k, name) => { if (!toepfe.has(k)) toepfe.set(k, { name, geos: [], beid: k.endsWith('|2') }); return toepfe.get(k).geos; };
  const klar = (m) => { if (!glas.has(m.name)) glas.set(m.name, mitSchnitt(new THREE.MeshStandardMaterial({ name: m.name, color: m.color, roughness: m.roughness, metalness: m.metalness, transparent: true, opacity: m.opacity, side: m.side, depthWrite: false, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity, userData: { spiegelt: true } }))); return glas.get(m.name); };
  const lebend = (o) => { for (let p = o; p; p = p.parent) if (p.userData.leben) return p; return null; };
  const kopien = new Map(); // lebendes Original → Kopie
  const kopie = (o) => {
    if (kopien.has(o)) return kopien.get(o);
    const k = new THREE.Group(); k.name = o.name; k.userData.leben = o.userData.leben; kopien.set(o, k);
    const el = o.parent && lebend(o.parent), e = el ? kopie(el) : wurzel;
    const m = o.matrixWorld.clone(); if (el) m.premultiply(el.matrixWorld.clone().invert());
    m.decompose(k.position, k.quaternion, k.scale); e.add(k); return k;
  };
  scene.traverse((o) => { if (o.userData.leben) kopie(o); });
  let dreiecke = 0;
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const mat = o.material, l = lebend(o), name = (function n(p) { return !p ? '' : WAND.test(p.name) ? p.name : n(p.parent); })(o);
    dreiecke += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
    const relativ = l ? new THREE.Matrix4().copy(l.matrixWorld).invert().multiply(o.matrixWorld) : o.matrixWorld;
    if (mat.transparent && mat.opacity < 0.99) { const g = o.geometry.clone().applyMatrix4(relativ), me = new THREE.Mesh(g, klar(mat)); me.renderOrder = 2; (l ? kopien.get(l) : name ? (waende[name] ||= []) : wurzel)[name && !l ? 'push' : 'add'](me); if (name && !l) wurzel.add(me); return; }
    const g = umbauen(o.geometry, mat, relativ, l ? relativ : null), zwei = mat.side === THREE.DoubleSide ? '|2' : '|1';
    if (l) { topf('L' + l.uuid + zwei, l).push(g); return; }
    if (name) { topf('W' + name + zwei, name).push(g); return; }
    g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3());
    topf(`F${Math.floor(c.x / KACHEL)},${Math.floor(c.z / KACHEL)}${zwei}`, 'fest').push(g);
  });
  for (const [k, { name, geos, beid: zwei }] of toepfe) {
    const g = geos.length > 1 ? mergeGeometries(geos) : geos[0], me = new THREE.Mesh(g, zwei ? beid : fest);
    me.receiveShadow = true; me.customDepthMaterial = schnittSchatten;
    if (k[0] === 'L') { me.castShadow = grafik > 0; kopien.get(name).add(me); }
    else if (k[0] === 'W') { me.name = name; me.castShadow = false; (waende[name] ||= []).push(me); wurzel.add(me); }
    else { me.name = 'fest'; me.castShadow = grafik > 0; me.matrixAutoUpdate = false; wurzel.add(me); }
  }
  const leben = new Leben(wurzel, { grafik });
  wurzel.add(leben.szene);
  // Lebendiges an einer Wand (Uhrzeiger, Lichterkette, hängende Kellen) gehört zu ihr und verschwindet mit ihr
  const raumBox = new THREE.Box3(); for (const l of Object.values(waende)) for (const me of l) raumBox.expandByObject(me);
  const anWand = (p) => (p.z < 7 ? 'wand_n' : p.x < 7 ? 'wand_w' : raumBox.max.x > 0 && p.x > raumBox.max.x - 12 ? 'wand_o' : raumBox.max.z > 0 && p.z > raumBox.max.z - 12 ? 'wand_s' : null);
  for (const d of leben.dinge) {
    if (d.L.some((l) => l.art === 'bahn') || kopien.has(d.o.parent) || d.o.parent !== wurzel) continue; const w = anWand(d.welt); if (!w || !waende[w]) continue;
    waende[w].push(d.o); for (const l of d.L) for (const x of [l.sprite, l.mesh]) if (x) waende[w].push(x);
  }
  const mitte = new THREE.Box3().setFromObject(wurzel).getCenter(new THREE.Vector3());
  return {
    gruppe: wurzel, waende, leben, dreiecke, material: fest,
    aktualisieren(dt, autos) { zeit.value += dt; leben.aktualisieren(dt, autos); },
    // Puppenhaus: Wände, hinter denen die Kamera steht, verschwinden
    blickfrei(kamera, B, T, H) {
      leben.blick(kamera);
      const p = kamera.position, aus = { wand_n: p.z < 0, wand_s: p.z > T, wand_w: p.x < 0, wand_o: p.x > B, decke: p.y > H - 1 };
      for (const [n, l] of Object.entries(waende)) for (const me of l) me.visible = !aus[n];
    },
    entsorgen() { wurzel.traverse((o) => { o.geometry?.dispose(); if (o.material && o.material !== fest && o.material !== beid) o.material.dispose(); }); fest.dispose(); beid.dispose(); }, mitte,
  };
}
