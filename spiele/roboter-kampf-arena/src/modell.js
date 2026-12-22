// Kleine 3D-Modelle eines Bots. Überall, wo man den Bot sieht (Aufstellung, Schadensanzeige im Kampf, Befund, Mehrspieler),
// zeigt er sich in seinen echten Farben, Materialien und Farbverläufen – genau so wie in der Arena. Die einfarbige
// Sektionsdarstellung (baueModell) bleibt nur für technische Zeichnungen (Forschung, Turnierbaum).
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PIXEL_MAX } from './touch.js';
import { buildPartObject, verlaeufeMalen } from './meshes.js';
import { ZONEN_IDS } from './zonen.js';

export const ZUSTAND = ['#6f9478', '#c79a48', '#bf4a3a']; // heil, angeschlagen, kritisch
export const PANZERFARBE = ['#2c5378', '#6d9ac6', '#b3d0ea', '#f4f9fd']; // Panzerstufe 0–3: je heller, desto dicker
export const zustandFarbe3d = (anteil) => (anteil > 0.66 ? ZUSTAND[0] : anteil > 0.33 ? ZUSTAND[1] : ZUSTAND[2]);

// Baut das Modell mittig um den Ursprung, größte Ausdehnung = `groesse`. Der Deckel ist durchsichtig, damit man das Innenleben sieht.
export function baueModell(bp, kat, groesse = 1.45) {
  const gruppe = new THREE.Group(), innen = new THREE.Group();
  gruppe.add(innen);
  const mats = Object.fromEntries(ZONEN_IDS.map((z) => [z, new THREE.MeshLambertMaterial({ color: ZUSTAND[0], transparent: z === 'deckel', opacity: z === 'deckel' ? 0.38 : 1, depthWrite: z !== 'deckel' })]));
  const neutral = new THREE.MeshLambertMaterial({ color: '#1f3f5e' });
  const teile = new Map();
  for (const p of bp.parts) {
    const o = buildPartObject(p, kat);
    // Deko (Zierteile, Grundformen, Rad- und Waffenschmuck, Tattoos) behält ihr echtes Aussehen und sitzt auf den einfarbigen Sektionen
    const zier = p.art === 'deko';
    o.traverse((m) => {
      if (m.isInstancedMesh) m.visible = false;
      else if (m.isMesh && !m.userData.kontur) {
        m.castShadow = m.receiveShadow = false;
        if (!zier && !m.userData.deko) m.material = mats[p.zone] || neutral;
        else if (m.material.map && m.material.transparent) m.userData.aufkleber = true;
      }
    });
    innen.add(o);
    teile.set(p.id, o);
  }
  const box = new THREE.Box3().setFromObject(innen);
  const g = box.getSize(new THREE.Vector3());
  innen.position.copy(box.getCenter(new THREE.Vector3())).negate();
  gruppe.scale.setScalar(groesse / Math.max(g.x, g.z, g.y * 1.6));
  return { gruppe, mats, teile };
}

// Der Bot so gebaut wie in der Arena (bot.js): echte Teile, danach die Farbverläufe über den ganzen Bot.
// Mittig um den Ursprung, größte Ausdehnung = `groesse`. teile: Teil-ID → Objekt.
function echtGruppe(bp, kat, groesse = 1.6) {
  const gruppe = new THREE.Group(), innen = new THREE.Group(), teile = new Map();
  for (const p of bp.parts) { const o = buildPartObject(p, kat); innen.add(o); teile.set(p.id, o); }
  verlaeufeMalen(innen, bp.parts);
  const kasten = new THREE.Box3().setFromObject(innen), g = kasten.getSize(new THREE.Vector3());
  innen.position.copy(kasten.getCenter(new THREE.Vector3())).negate();
  gruppe.add(innen);
  gruppe.scale.setScalar(groesse / Math.max(g.x, g.z, g.y * 1.6));
  return { gruppe, teile };
}

// Schadensanzeige im Kampf: der Bot in echten Farben. Jede Sektion bekommt eigene Materialkopien, damit sie bei einem
// Treffer kurz aufglühen kann, ohne den Bot in der Arena mitzufärben. gluehen(zone, stärke 0..1), weg() gibt alles frei.
export function baueEchtModell(bp, kat, groesse = 1.45) {
  const { gruppe, teile } = echtGruppe(bp, kat, groesse);
  const zoneVon = new Map(bp.parts.map((p) => [p.id, p.zone]));
  const kopien = new Map(), zonenMats = {};
  for (const [id, o] of teile) {
    const z = zoneVon.get(id);
    o.traverse((m) => {
      if (!m.isMesh || !m.material || Array.isArray(m.material)) return;
      m.castShadow = m.receiveShadow = false;
      if (!m.material.emissive || !z) return;
      if (!kopien.has(m.material)) kopien.set(m.material, new Map());
      const jeZone = kopien.get(m.material);
      if (!jeZone.has(z)) { const k = m.material.clone(); k.userData.emissiv0 = k.emissive.clone(); jeZone.set(z, k); (zonenMats[z] ||= []).push(k); }
      m.material = jeZone.get(z);
    });
  }
  const glut = new THREE.Color('#ff6a3d');
  const gluehen = (z, staerke) => {
    for (const k of zonenMats[z] || []) k.emissive.copy(k.userData.emissiv0).lerp(glut, Math.min(1, staerke));
  };
  const weg = () => {
    gruppe.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose(); });
    for (const liste of Object.values(zonenMats)) for (const k of liste) k.dispose();
  };
  return { gruppe, teile, gluehen, weg };
}

// Umgebung für Spiegelungen: ohne sie wirken Chrom und blankes Metall schwarz (wie in Arena und Garage, 0.04 = weich)
export function modellUmgebung(szene, renderer) {
  szene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), 0.04).texture;
}

export function modellLicht(szene) {
  // Wenig Grundlicht, ein klarer Hauptstrahler von vorn, eine kühle Kante von hinten: satte Farben und lesbare Formen
  szene.add(new THREE.HemisphereLight('#f2f6ff', '#3a3f4a', 0.85));
  const l = new THREE.DirectionalLight('#fff4e2', 2.1);
  l.position.set(1, 2, 1.5);
  const kante = new THREE.DirectionalLight('#8fc4ff', 1.6);
  kante.position.set(-1.4, 1.1, -1.8);
  szene.add(l, kante);
}

// Standbild für die Menüs: farbe(zone) liefert die Farbe je Sektion, sichtbar(teilId) blendet verlorene Teile aus
let r = null, szene = null, kamera = null;
// geist(teilId): verlorene Teile bleiben als roter, durchscheinender Umriss stehen; kanten: Körperkanten wie in einer Zeichnung
function buehne() {
  if (r) return;
  r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(2);
  szene = new THREE.Scene();
  modellLicht(szene);
  modellUmgebung(szene, r);
  kamera = new THREE.PerspectiveCamera(28, 1, 0.1, 20);
  kamera.position.set(1.3, 1.9, 2.2);
  kamera.lookAt(0, 0, 0);
}

// Standbild in den echten Farben und Materialien – so, wie der Bot in der Arena aussieht (Tutorial-Leihbot)
export function echtBild(bp, kat, { groesse = 1.6, drehung = 0.6, neigung = 0, breite = 200, hoehe = 150, titel = '' } = {}) {
  buehne();
  const { gruppe } = echtGruppe(bp, kat, groesse);
  gruppe.rotation.set(neigung, drehung, 0);
  const bild = new Image();
  bild.className = 'modell-bild';
  bild.alt = '';
  if (titel) bild.title = titel;
  const zeichne = () => {
    r.setSize(breite, hoehe, false);
    kamera.aspect = breite / hoehe;
    kamera.updateProjectionMatrix();
    szene.add(gruppe);
    r.render(szene, kamera);
    bild.src = r.domElement.toDataURL('image/png');
    szene.remove(gruppe);
  };
  const aufraeumen = () => gruppe.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose(); });
  zeichne();
  // Eigene Sticker laden ihr Bild nach: sobald es da ist, noch einmal zeichnen (bild.nachgemalt meldet das)
  const offen = new Set();
  gruppe.traverse((o) => { const t = o.isMesh && o.material?.map; if (t && t.userData.gemalt && !t.userData.fertig) offen.add(t.userData.gemalt); });
  if (offen.size) bild.nachgemalt = Promise.all(offen).then(() => { zeichne(); aufraeumen(); });
  else aufraeumen();
  return bild;
}

// Standbild für die Menüs. Ohne `farbe` zeigt es den Bot in seinen echten Farben und Verläufen; geist(teilId) lässt
// verlorene Teile als roten, durchscheinenden Umriss stehen. Mit `farbe(zone)` wird es eine einfarbige Zeichnung je
// Sektion (Turnierbaum), kanten zieht dort die Körperkanten nach.
export function modellBild(bp, kat, { farbe = null, sichtbar = () => true, geist = () => false, kanten = false, groesse = 1.6, drehung = 0.6, breite = 200, hoehe = 150, titel = '' } = {}) {
  buehne();
  const m = farbe ? baueModell(bp, kat, groesse) : { ...echtGruppe(bp, kat, groesse), mats: {} };
  if (farbe) for (const z of ZONEN_IDS) m.mats[z].color.set(farbe(z));
  for (const [id, o] of m.teile) o.visible = sichtbar(id);
  const extra = [];
  if (!farbe) {
    // Echte Farben: nur verlorene Teile werden zum roten Umriss
    const rot = new THREE.LineBasicMaterial({ color: '#b3372b' });
    const hauch = new THREE.MeshBasicMaterial({ color: '#b3372b', transparent: true, opacity: 0.14, depthWrite: false });
    extra.push(rot, hauch);
    for (const [id, o] of m.teile) {
      if (!geist(id)) continue;
      const netze = [];
      o.traverse((x) => { if (x.isMesh && !x.isInstancedMesh && x.visible) netze.push(x); else if (x.isInstancedMesh) x.visible = false; });
      for (const x of netze) {
        if (x.material?.map && x.material.transparent) { x.visible = false; continue; } // Aufkleber gehen mit ihrem Teil
        const geo = new THREE.EdgesGeometry(x.geometry, 28);
        extra.push(geo);
        x.add(new THREE.LineSegments(geo, rot));
        x.material = hauch;
      }
    }
  } else if (kanten) {
    const strich = new THREE.LineBasicMaterial({ color: '#17365c' }), rot = new THREE.LineBasicMaterial({ color: '#b3372b' });
    const hauch = new THREE.MeshBasicMaterial({ color: '#b3372b', transparent: true, opacity: 0.14, depthWrite: false });
    extra.push(strich, rot, hauch);
    for (const [id, o] of m.teile) {
      const weg = geist(id), netze = [];
      o.traverse((x) => { if (x.isMesh && !x.isInstancedMesh && x.visible) netze.push(x); });
      for (const x of netze) {
        // Aufkleber haben keine Körperkanten; mit ihrem Teil sind sie weg
        if (x.userData.aufkleber) { x.visible = !weg; continue; }
        const geo = new THREE.EdgesGeometry(x.geometry, 28);
        extra.push(geo);
        x.add(new THREE.LineSegments(geo, weg ? rot : strich));
        if (weg) x.material = hauch;
      }
    }
  }
  m.gruppe.rotation.y = drehung;
  const bild = new Image();
  bild.className = 'modell-bild';
  bild.alt = '';
  if (titel) bild.title = titel;
  const zeichne = () => {
    r.setSize(breite, hoehe, false);
    kamera.aspect = breite / hoehe;
    kamera.updateProjectionMatrix();
    szene.add(m.gruppe);
    r.render(szene, kamera);
    bild.src = r.domElement.toDataURL('image/png');
    szene.remove(m.gruppe);
  };
  // Geometrien dieses Standbilds wieder freigeben (die Nieten teilen sich eine Geometrie und bleiben)
  const aufraeumen = () => {
    m.gruppe.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose(); });
    for (const mat of Object.values(m.mats)) mat.dispose();
    for (const x of extra) x.dispose();
  };
  zeichne();
  // Eigene Sticker laden ihr Bild nach: sobald es da ist, das Standbild noch einmal zeichnen (bild.nachgemalt meldet das)
  const offen = new Set();
  m.gruppe.traverse((o) => { const t = o.isMesh && o.material?.map; if (t && t.userData.gemalt && !t.userData.fertig) offen.add(t.userData.gemalt); });
  if (offen.size) bild.nachgemalt = Promise.all(offen).then(() => { zeichne(); aufraeumen(); });
  else aufraeumen();
  return bild;
}

// Drehscheibe unter dem Bot: dunkler Teller mit leuchtendem Rand, darauf ein echter Schatten
function drehscheibe(r, szene, dreh) {
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  dreh.traverse((o) => { if (o.isMesh && !o.userData.kontur && !o.material?.transparent) o.castShadow = o.receiveShadow = true; });
  const unten = new THREE.Box3().setFromObject(dreh).min.y;
  const teller = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.2, 0.09, 72), new THREE.MeshStandardMaterial({ color: '#26486b', metalness: 0.35, roughness: 0.6, envMapIntensity: 0.5 }));
  teller.position.y = unten - 0.046;
  teller.receiveShadow = true;
  const rand = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.011, 8, 96), new THREE.MeshBasicMaterial({ color: '#ffb81c' }));
  rand.rotation.x = Math.PI / 2;
  rand.position.y = unten;
  const linie = new THREE.Mesh(new THREE.RingGeometry(0.985, 0.995, 96), new THREE.MeshBasicMaterial({ color: '#8fb0cf', transparent: true, opacity: 0.6 }));
  linie.rotation.x = -Math.PI / 2;
  linie.position.y = unten + 0.002;
  dreh.add(teller, rand, linie);
  // Teilstriche wie an einem Messteller: Daran sieht man, dass er sich dreht
  const strichGeo = new THREE.PlaneGeometry(0.008, 0.06), strichMat = new THREE.MeshBasicMaterial({ color: '#dbe8f5', transparent: true, opacity: 0.7 });
  for (let i = 0; i < 36; i++) {
    const w = i * Math.PI / 18, s = new THREE.Mesh(strichGeo, strichMat);
    s.rotation.set(-Math.PI / 2, 0, -w);
    s.position.set(Math.sin(w) * 1.05, unten + 0.002, Math.cos(w) * 1.05);
    s.scale.y = i % 9 ? 0.6 : 1.4;
    dreh.add(s);
  }
  const l = szene.children.find((o) => o.isDirectionalLight);
  l.castShadow = true;
  l.shadow.mapSize.set(1024, 1024);
  l.shadow.radius = 4;
  l.shadow.normalBias = 0.01;
  Object.assign(l.shadow.camera, { left: -1.4, right: 1.4, top: 1.4, bottom: -1.4, near: 0.5, far: 6 });
}

// Drehbare 3D-Ansicht für die Aufstellung: ziehen dreht, das Mausrad zoomt. Der Bot zeigt sich in seinen echten Farben und
// Verläufen, so wie er in der Arena aussieht. Dreht sich langsam von selbst, bis man sie anfasst. Gibt ihren Grafikspeicher
// frei, sobald sie aus der Seite verschwindet.
// buehne: für den Startbildschirm – der Bot steht mit Schatten auf einer Drehscheibe und die Ansicht füllt ihren Kasten.
export function modellAnsicht(bp, kat, { drehung = 0.6, hoehe = 230, buehne = false } = {}) {
  const box = document.createElement('div');
  box.className = 'modell-ansicht';
  box.title = 'Ziehen: drehen · Mausrad: zoomen';
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(PIXEL_MAX, window.devicePixelRatio || 1));
  const szene = new THREE.Scene();
  modellLicht(szene);
  modellUmgebung(szene, r);
  const kamera = new THREE.PerspectiveCamera(28, 1, 0.1, 20);
  const dreh = new THREE.Group();
  dreh.add(echtGruppe(bp, kat, 1.6).gruppe);
  szene.add(dreh);
  if (buehne) drehscheibe(r, szene, dreh);
  let yaw = drehung, pitch = buehne ? 0.36 : 0.55, zoom = 1, angefasst = false, zieht = null, breite = 0, hoch = 0;
  const zeichne = () => {
    const w = box.clientWidth || 300;
    if (buehne) hoehe = box.clientHeight || 300;
    if (w !== breite || hoehe !== hoch) { breite = w; hoch = hoehe; r.setSize(w, hoehe, false); kamera.aspect = w / hoehe; kamera.updateProjectionMatrix(); }
    // Bühne: Im schmalen Kasten rückt die Kamera zurück, damit die Scheibe seitlich nicht abgeschnitten wird
    const d = (buehne ? 4.1 * Math.max(1, 1.3 / kamera.aspect) : 3.3) / zoom;
    kamera.position.set(0, Math.sin(pitch) * d, Math.cos(pitch) * d);
    kamera.lookAt(0, buehne ? -0.08 : 0, 0);
    dreh.rotation.y = yaw;
    r.render(szene, kamera);
  };
  const c = r.domElement;
  c.addEventListener('pointerdown', (e) => { zieht = { x: e.clientX, y: e.clientY }; angefasst = true; c.setPointerCapture?.(e.pointerId); c.classList.add('zieht'); });
  c.addEventListener('pointermove', (e) => {
    if (!zieht) return;
    yaw += (e.clientX - zieht.x) * 0.012;
    pitch = Math.max(-0.7, Math.min(1.5, pitch + (e.clientY - zieht.y) * 0.009));
    zieht = { x: e.clientX, y: e.clientY };
  });
  const los = () => { zieht = null; c.classList.remove('zieht'); };
  c.addEventListener('pointerup', los);
  c.addEventListener('pointercancel', los);
  c.addEventListener('wheel', (e) => { e.preventDefault(); angefasst = true; zoom = Math.max(0.6, Math.min(2.6, zoom * (e.deltaY < 0 ? 1.1 : 0.9))); }, { passive: false });
  c.style.height = buehne ? '100%' : `${hoehe}px`;
  box.append(c);
  let war = false, zuletzt = performance.now();
  const lauf = (jetzt) => {
    if (!box.isConnected) {
      if (war) { // aus der Seite entfernt: aufräumen
        dreh.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose(); });
        szene.environment?.dispose();
        r.dispose();
        r.forceContextLoss?.();
        return;
      }
    } else if (box.offsetParent !== null) { // nur zeichnen, solange sichtbar – im Kampf liegt das Setup versteckt im DOM
      war = true;
      if (!angefasst) yaw += (jetzt - zuletzt) * 0.00025;
      zeichne();
    }
    zuletzt = jetzt;
    requestAnimationFrame(lauf);
  };
  requestAnimationFrame(lauf);
  return box;
}

// Explosionszeichnung für die Forschung: Die Sektionen des Bots sind auseinandergezogen. Liefert das Bild und je Sektion
// den Punkt im Bild (0..1), an dem ihre Hinweislinie ansetzt.
const EXPLOSION = { waffe: [0, 12, -95], front: [0, -14, -55], links: [-70, 0, 0], rechts: [70, 0, 0], heck: [0, 0, 60], deckel: [0, 70, 0], akku: [-12, 38, 14], steuerung: [14, 38, 22] };
export function explosionsBild(bp, kat, { breite = 460, hoehe = 400, farbe = '#cfe0f3' } = {}) {
  const r2 = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r2.setPixelRatio(2);
  r2.setSize(breite, hoehe, false);
  const sz = new THREE.Scene();
  modellLicht(sz);
  const kam = new THREE.PerspectiveCamera(26, breite / hoehe, 0.1, 20);
  kam.position.set(1.7, 2.0, 2.6);
  kam.lookAt(0, 0.05, 0);
  const m = baueModell(bp, kat, 1.0);
  for (const z of ZONEN_IDS) m.mats[z].color.set(z === 'akku' ? '#ffc857' : z === 'steuerung' ? '#9fd8b4' : farbe);
  const zoneVon = new Map(bp.parts.map((p) => [p.id, p.zone]));
  for (const [id, o] of m.teile) {
    const v = EXPLOSION[zoneVon.get(id)];
    if (v) o.position.add(new THREE.Vector3(...v).multiplyScalar(0.001)); // Versatz in mm, das Modell rechnet in Metern
  }
  // nach dem Auseinanderziehen neu einpassen
  m.gruppe.scale.setScalar(1);
  m.gruppe.updateMatrixWorld(true);
  const kasten = new THREE.Box3().setFromObject(m.gruppe), g = kasten.getSize(new THREE.Vector3()), mitte = kasten.getCenter(new THREE.Vector3());
  const s = 1.75 / Math.max(g.x, g.z, g.y * 1.4);
  m.gruppe.scale.setScalar(s);
  m.gruppe.position.copy(mitte).multiplyScalar(-s);
  m.gruppe.rotation.y = 0;
  sz.add(m.gruppe);
  sz.updateMatrixWorld(true);
  kam.updateMatrixWorld(true);
  r2.render(sz, kam);
  const anker = {};
  for (const z of ZONEN_IDS) {
    const b = new THREE.Box3();
    for (const [id, o] of m.teile) if (zoneVon.get(id) === z) b.expandByObject(o);
    if (b.isEmpty()) continue;
    const p = b.getCenter(new THREE.Vector3()).project(kam);
    anker[z] = [(p.x + 1) / 2, (1 - p.y) / 2];
  }
  const bild = new Image();
  bild.src = r2.domElement.toDataURL('image/png');
  bild.className = 'explosions-bild';
  bild.alt = 'Explosionszeichnung deines Bots';
  m.gruppe.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.geometry.dispose(); });
  for (const mat of Object.values(m.mats)) mat.dispose();
  r2.dispose();
  r2.forceContextLoss?.();
  return { bild, anker };
}
