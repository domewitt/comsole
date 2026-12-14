// Finisher: pro Waffe eine feste Choreografie in drei Takten – packen, bearbeiten, Schluss.
// Beide Bots werden dabei geführt (kinematisch), der Gegner ist nur noch Puppe. Zerstörung ist sichtbar:
// Teile reißen ab, der Bot wird mit Schnittebenen wirklich durchtrennt, gestaucht oder aufgefressen.
// Wer in der Arbeitsphase die Leertaste hämmert, treibt den Overkill hoch: mehr Takte, mehr Wucht, größerer Schluss.
import * as THREE from 'three';
import { SLOTS, FINISHER } from './module.js';
import { el } from './ui.js';
import { ton } from './sound.js';
import { kommentar } from './kommentar.js';

const V = THREE.Vector3, Q = THREE.Quaternion;
const HOCH = new V(0, 1, 0), QUER = new V(1, 0, 0);
const TMP = new V(), TMPF = new THREE.Color();
const G = 9.81;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const weich = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const z = () => Math.random() - 0.5;
const zitter = (a) => new V(z() * a, z() * a * 0.5, z() * a);
const qY = (w) => new Q().setFromAxisAngle(HOCH, w);
const nick = (w) => new Q().setFromAxisAngle(QUER, w); // positiv = Bug hebt sich
const ebene = (normale, punkt) => new THREE.Plane().setFromNormalAndCoplanarPoint(normale.clone().normalize(), punkt);
const hoch = (y) => new V(0, y, 0);

// Erdkugel für den Flipper-Finisher: Ozeane, Kontinente, Polkappen, Wolken, Nachtseite und ein Schimmer Atmosphäre.
// Die Karte wird einmal auf eine Leinwand gemalt (fester Zufall, damit die Erde immer gleich aussieht).
let erdTextur = null;
function erdKarte() {
  if (erdTextur) return erdTextur;
  const W = 1024, H = 512, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  let saat = 7;
  const rnd = () => { saat = (saat * 16807) % 2147483647; return saat / 2147483647; };
  const meer = g.createLinearGradient(0, 0, 0, H);
  meer.addColorStop(0, '#163f7a'); meer.addColorStop(0.5, '#1f5fa8'); meer.addColorStop(1, '#163f7a');
  g.fillStyle = meer; g.fillRect(0, 0, W, H);
  // Kontinente als Haufen weicher Flecken, links und rechts umlaufend gemalt
  const fleck = (x, y, r, farbe) => {
    for (const dx of [-W, 0, W]) { g.fillStyle = farbe; g.beginPath(); g.ellipse(x + dx, y, r * 1.4, r, 0, 0, Math.PI * 2); g.fill(); }
  };
  const kontinente = [[180, 170, 70], [250, 330, 55], [520, 160, 80], [560, 300, 65], [760, 150, 95], [830, 360, 45], [380, 120, 35]];
  for (const [kx, ky, kr] of kontinente) {
    for (let i = 0; i < 40; i++) {
      const w = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * kr;
      const y = ky + Math.sin(w) * d * 0.8, x = kx + Math.cos(w) * d * 1.3;
      const trocken = Math.abs(y - H / 2) < 70 && rnd() < 0.4;
      fleck(x, y, 10 + rnd() * 22, trocken ? '#b59a5e' : rnd() < 0.5 ? '#3f7d3a' : '#4f8f45');
    }
  }
  // Polkappen
  for (const [y0, y1] of [[0, 34], [H - 40, H]]) { g.fillStyle = '#eef4f8'; g.fillRect(0, y0, W, y1 - y0); }
  for (let i = 0; i < 60; i++) fleck(rnd() * W, rnd() < 0.5 ? 30 + rnd() * 14 : H - 36 - rnd() * 14, 8 + rnd() * 14, '#eef4f8');
  // Wolkenbänder
  for (let i = 0; i < 170; i++) {
    const x = rnd() * W, y = H * (0.12 + rnd() * 0.76), r = 5 + rnd() * 20;
    g.fillStyle = `rgba(255,255,255,${0.2 + rnd() * 0.4})`;
    for (const dx of [-W, 0, W]) { g.beginPath(); g.ellipse(x + dx, y, r * 2.2, r * 0.7, 0, 0, Math.PI * 2); g.fill(); }
  }
  erdTextur = new THREE.CanvasTexture(c);
  erdTextur.colorSpace = THREE.SRGBColorSpace;
  return erdTextur;
}
function erdkugel() {
  const karte = erdKarte();
  const gruppe = new THREE.Group();
  const boden = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.MeshBasicMaterial({ map: karte, fog: false, transparent: true }));
  // Atmosphäre: ein blauer Schimmer am Rand
  const luft = new THREE.Mesh(new THREE.SphereGeometry(1.06, 48, 32), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
    uniforms: { opacity: { value: 1 } },
    vertexShader: 'varying vec3 n; varying vec3 v; void main(){ n = normalize(normalMatrix * normal); vec4 p = modelViewMatrix * vec4(position,1.0); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float opacity; varying vec3 n; varying vec3 v; void main(){ float k = pow(clamp(1.0 + dot(n, v) * 1.0, 0.0, 1.0), 3.0); gl_FragColor = vec4(0.35, 0.65, 1.0, k * opacity); }',
  }));
  // Tag-Nacht-Schatten: eine dunkle Halbkugel-Kappe, leicht schräg
  const nacht = new THREE.Mesh(new THREE.SphereGeometry(1.015, 48, 32, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#000814', fog: false, transparent: true, depthWrite: false }));
  nacht.userData.deckung = 0.55;
  nacht.rotation.set(0.4, 0, 2.2);
  gruppe.add(boden, nacht, luft);
  gruppe.renderOrder = -1;
  return gruppe;
}
const VOR = 1.2, AB = 3.8; // Abspann; spricht der Kommentar noch, wartet er länger (siehe finisherSchritt)

// Größe eines Bots in seinem eigenen Koordinatensystem (vorne = −z)
function kasten(obj) {
  const p = obj.position.clone(), q = obj.quaternion.clone(), s = obj.scale.clone();
  obj.position.set(0, 0, 0); obj.quaternion.identity(); obj.scale.set(1, 1, 1);
  obj.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(obj);
  obj.position.copy(p); obj.quaternion.copy(q); obj.scale.copy(s);
  obj.updateMatrixWorld(true);
  return b;
}

// Alles, was vom Gegner noch dran ist, fliegt als echtes Trümmerteil davon
function zerlegen(a, F, richtung) {
  const ge = a.gegner, m = ge.pose().pos;
  for (const rt of ge.teile) {
    if (!rt.alive) continue;
    const r = ge.teilWelt(rt).sub(m);
    if (r.lengthSq() < 1e-6) r.set(z(), 0.5, z());
    ge.zerstoere(rt, richtung(r.normalize()), 'zerstoert', false);
  }
  F.teile = [];
  a.fWeg(F);
}

// Einschlag der Flipperkugel (Horizontal- und Vertikalspinner): Funken, Splitter, Lautwort; beim letzten zerlegt es den Gegner
function einschlag(a, F, ort, normale) {
  const K = F.kugel;
  K.rest--;
  a.funkenSchauer(ort, 26, 3.5);
  a.splitter(ort, 6, 2.5, normale.clone().multiplyScalar(-1.5), { farbe: F.farbe });
  if (ort.y < 0.3) a.brandfleck(ort.clone().setY(0), 0.18);
  a.wackeln = Math.max(a.wackeln, 0.045);
  a.rumble(100, 0.8, 0.5);
  const licht = a.blitze[0];
  licht.position.copy(ort);
  licht.intensity = Math.max(licht.intensity, 3);
  if (K.rest > 0) {
    a.comic(ort, F.def.worte[K.rest % F.def.worte.length], 1, true);
    if (K.rest % 2) ton.zerstoert(); else ton.ramm(2);
    a.fAbriss(F, Math.ceil(F.teile.length / (K.rest + 1)), (r) => r.multiplyScalar(1.5).addScaledVector(normale, -1.5).add(hoch(1)));
    return;
  }
  a.explosion(ort, 1.1 + F.ok);
  zerlegen(a, F, (r) => r.multiplyScalar(1.2).addScaledVector(normale, -2.5).add(hoch(1.2)));
  a.comic(ort, 'KAWUMM!', 1.5, true);
  ton.krit();
  F.kugelAus = F.t;
  F.ort = ort.clone().setY(0);
}

// ---------- Spänehaufen ----------
// Was die Trommel vorn frisst, wirft sie hinten wieder aus. Die Stücke stapeln sich auf einem Höhenfeld: Grobes bleibt
// als Brocken liegen, Feines rieselt zu einem Kegel zusammen. Alle Stücke sind Instanzen eines Würfels (ein Zeichenaufruf).
const HF_N = 64, HF_C = 0.011, HF_MAX = 7000; // Raster 64 × 64 Zellen zu 11 mm
const HF_VOL = 0.0008;                        // so viel Material steckt in einem Gegner (m³)
const HF_GROB = 0.02, HF_FEIN = 0.013;        // ab dieser Kantenlänge Brocken bzw. darunter Granulat
const HF_NACHBARN = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
const M4 = new THREE.Matrix4(), Q1 = new Q();
// Kantenlänge der Stücke: ohne Hämmern faustgroße Brocken, bei vollem Hämmern Granulat
const korn = (fein) => 0.046 * Math.pow(0.006 / 0.046, clamp(fein, 0, 1));

class Haufen {
  constructor(szene, mitte, farben) {
    this.mitte = mitte.clone().setY(0);
    this.x0 = mitte.x - HF_N * HF_C / 2;
    this.z0 = mitte.z - HF_N * HF_C / 2;
    this.h = new Float32Array(HF_N * HF_N);    // Oberkante je Zelle
    this.fein = new Float32Array(HF_N * HF_N); // Oberkante des Granulats – daraus wird der Kern des Haufens
    this.farben = farben;
    this.aktiv = [];
    this.n = 0;
    this.gipfel = 0;
    this.teile = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ metalness: 0.7, roughness: 0.42 }), HF_MAX);
    this.teile.count = 0;
    this.teile.castShadow = this.teile.receiveShadow = true;
    this.teile.frustumCulled = false;
    // Kern: dunkle Fläche knapp unter den obersten Körnern, damit man nicht durch den Haufen hindurchsieht
    const ort = new Float32Array(HF_N * HF_N * 3);
    for (let i = 0; i < HF_N; i++) for (let j = 0; j < HF_N; j++) {
      const n = i * HF_N + j;
      ort[n * 3] = this.x0 + (i + 0.5) * HF_C; ort[n * 3 + 2] = this.z0 + (j + 0.5) * HF_C;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(ort, 3));
    geo.setIndex(new THREE.BufferAttribute(new Uint16Array((HF_N - 1) * (HF_N - 1) * 6), 1)); // Dreiecke kommen erst, wo Granulat liegt
    geo.setDrawRange(0, 0);
    this.kern = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: farben[0].clone().multiplyScalar(0.34), metalness: 0.5, roughness: 0.75 }));
    this.kern.receiveShadow = true;
    this.kern.frustumCulled = false;
    this.kernAlt = false;
    szene.add(this.teile, this.kern);
  }

  weg() {
    for (const m of [this.teile, this.kern]) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); }
    this.teile.dispose();
  }

  zelle(x, z) {
    const i = Math.floor((x - this.x0) / HF_C), j = Math.floor((z - this.z0) / HF_C);
    return i < 0 || j < 0 || i >= HF_N || j >= HF_N ? -1 : i * HF_N + j;
  }

  hoehe(x, z) {
    const n = this.zelle(x, z);
    return n < 0 ? 0 : this.h[n];
  }

  hIJ(i, j) {
    return i < 0 || j < 0 || i >= HF_N || j >= HF_N ? 0 : this.h[i * HF_N + j];
  }

  // Ein Stück fliegt im Bogen von „von“ auf den Haufen
  wirf(von, kante) {
    if (this.n >= HF_MAX) return 0;
    const grob = kante >= HF_GROB;
    const s = new V(kante * (0.7 + Math.random() * 0.6), kante * (grob ? 0.55 + Math.random() * 0.45 : 0.3 + Math.random() * 0.6), kante * (0.7 + Math.random() * 0.6));
    const streu = 0.028 + kante * 1.1;
    const ziel = this.mitte.clone().add(new V((z() + z()) * streu, 0, (z() + z()) * streu));
    const T = 0.3 + Math.random() * 0.18;
    const v = ziel.clone().sub(von).divideScalar(T);
    v.y = (this.hoehe(ziel.x, ziel.z) - von.y) / T + 0.5 * G * T;
    const i = this.n++;
    this.teile.count = this.n;
    this.teile.setColorAt(i, TMPF.copy(this.farben[Math.floor(Math.random() * this.farben.length)]).multiplyScalar(0.55 + Math.random() * 0.55));
    this.teile.instanceColor.needsUpdate = true;
    this.aktiv.push({
      i, p: von.clone(), v, s, kante, grob, t: -1,
      q: new Q().setFromEuler(new THREE.Euler(Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28)),
      w: new V(z(), z(), z()).multiplyScalar(grob ? 18 : 34),
    });
    return s.x * s.y * s.z;
  }

  // Aufgekommen: den Hang hinunterrutschen, bis es hält, und dort Platz im Höhenfeld belegen
  lande(t) {
    t.t = 0;
    t.von = t.p.clone();
    t.q0 = t.q.clone();
    let i = Math.floor((t.p.x - this.x0) / HF_C), j = Math.floor((t.p.z - this.z0) / HF_C);
    const draussen = i < 0 || j < 0 || i >= HF_N || j >= HF_N;
    const steil = (t.grob ? 0.95 : 0.72) * HF_C;
    for (let n = 0; n < 90 && !draussen; n++) {
      const h0 = this.hIJ(i, j);
      let best = null, gef = steil;
      for (const nb of HF_NACHBARN) {
        const g = (h0 - this.hIJ(i + nb[0], j + nb[1])) / nb[2] * (0.8 + Math.random() * 0.4);
        if (g > gef) { gef = g; best = nb; }
      }
      if (!best) break;
      i += best[0]; j += best[1];
    }
    const rc = t.kante < HF_FEIN ? 0 : Math.max(1, Math.round(t.kante / 2 / HF_C));
    // Auflage: bei Brocken zählt nur die Mitte, sonst schweben sie über fremden Kanten
    let basis = 0;
    const kern = Math.max(0, rc - 1);
    for (let di = -kern; di <= kern; di++) for (let dj = -kern; dj <= kern; dj++) basis = Math.max(basis, this.hIJ(i + di, j + dj));
    const rutsch = draussen ? t.p.clone() : new V(this.x0 + (i + 0.5 + z() * 0.9) * HF_C, 0, this.z0 + (j + 0.5 + z() * 0.9) * HF_C);
    t.nach = rutsch.setY(basis + (t.grob ? t.s.y / 2 : t.kante * 0.4));
    t.dauer = 0.06 + Math.min(0.3, t.von.distanceTo(t.nach) * 1.6);
    // Brocken liegen flach (auf dem Haufen leicht gekippt), Körner bleiben, wie sie gefallen sind
    t.q1 = t.grob
      ? qY(Math.random() * 6.28).multiply(new Q().setFromAxisAngle(new V(z(), 0, z()).normalize(), basis > 0.004 ? z() * 0.7 : 0))
      : t.q.clone();
    if (draussen) return;
    const oben = rc ? basis + t.s.y * 0.85 : basis + Math.min(t.s.y * 0.9, t.s.x * t.s.y * t.s.z * 1.5 / (HF_C * HF_C));
    const r2 = (rc + 0.4) ** 2;
    for (let di = -rc; di <= rc; di++) for (let dj = -rc; dj <= rc; dj++) {
      const a = i + di, b = j + dj;
      if (di * di + dj * dj > r2 || a < 0 || b < 0 || a >= HF_N || b >= HF_N) continue;
      const n = a * HF_N + b;
      if (this.h[n] < oben) this.h[n] = oben;
      if (!rc) { this.fein[n] = this.h[n]; this.kernAlt = true; }
    }
    if (oben > this.gipfel) this.gipfel = oben;
  }

  schritt(dt, a) {
    if (!this.aktiv.length) return;
    let fertig = false;
    for (const t of this.aktiv) {
      if (t.t < 0) { // im Flug
        t.v.y -= G * dt;
        t.p.addScaledVector(t.v, dt);
        const wl = t.w.length();
        if (wl > 0.01) t.q.premultiply(Q1.setFromAxisAngle(TMP.copy(t.w).divideScalar(wl), wl * dt));
        const boden = this.hoehe(t.p.x, t.p.z) + t.s.y / 2;
        if (t.v.y < 0 && t.p.y <= boden) {
          t.p.y = boden;
          if (t.grob && !t.huepf && t.v.y < -1.2) { // Brocken springen einmal auf
            t.huepf = true;
            t.v.y *= -0.3; t.v.x *= 0.4; t.v.z *= 0.4;
            t.w.multiplyScalar(0.5);
            a.funkenSchauer(t.p, 4, 1.4);
          } else this.lande(t);
        }
      } else { // rutscht an seinen Platz
        t.t += dt;
        const k = Math.min(1, t.t / t.dauer), kk = k * (2 - k);
        t.p.lerpVectors(t.von, t.nach, kk);
        t.q.slerpQuaternions(t.q0, t.q1, kk);
        if (k >= 1) t.fertig = fertig = true;
      }
      this.teile.setMatrixAt(t.i, M4.compose(t.p, t.q, t.s));
    }
    if (fertig) this.aktiv = this.aktiv.filter((t) => !t.fertig);
    this.teile.instanceMatrix.needsUpdate = true;
    if (this.kernAlt) {
      this.kernAlt = false;
      const geo = this.kern.geometry, ort = geo.attributes.position, f = this.fein, idx = geo.index.array;
      for (let n = 0; n < f.length; n++) ort.array[n * 3 + 1] = f[n] - 0.004;
      let m = 0;
      for (let i = 0; i < HF_N - 1; i++) for (let j = 0; j < HF_N - 1; j++) {
        const n = i * HF_N + j;
        if (!(f[n] > 0 && f[n + 1] > 0 && f[n + HF_N] > 0 && f[n + HF_N + 1] > 0)) continue;
        idx[m++] = n; idx[m++] = n + 1; idx[m++] = n + HF_N; idx[m++] = n + HF_N; idx[m++] = n + 1; idx[m++] = n + HF_N + 1;
      }
      ort.needsUpdate = geo.index.needsUpdate = true;
      geo.setDrawRange(0, m);
      geo.computeVertexNormals();
    }
  }
}

// ---------- Die acht Abläufe ----------
// lauf() setzt in jedem Bild beide Bots; takt() kommt einmal je Arbeitstakt; kam() liefert Kameraort und Blickziel.
const CHOREO = {
  // Kreissäge als Kappsäge: Das Blatt fährt am Ausleger über den Gegner und senkt sich immer tiefer hinein.
  // Wie tief, entscheidet das Hämmern – erst bei genug Kraft ist er ganz durch und fällt auseinander.
  schnitt: {
    ausrichtung: 'quer', schluss: 2.4,
    wert: (F) => ['Schnitttiefe', `${Math.round(Math.min(1, F.tief) * 100)} %`],
    schnittY: (F) => F.hoeheG - Math.min(1, F.tief) * (F.hoeheG - 0.004),
    packStart(a, F) {
      const o = F.wRt.obj, sp = a.spieler;
      F.blattR = (sp.waffen.find((W) => W.rt === F.wRt)?.radiusMm || 50) / 1000;
      F.obj0 = o.position.clone();
      F.ausleger = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 1), new THREE.MeshStandardMaterial({ color: '#2b2f36', metalness: 0.8, roughness: 0.4 }));
      sp.root.add(F.ausleger);
      a.fDanach.push(() => { o.position.copy(F.obj0); F.ausleger.removeFromParent(); });
    },
    // Blatt (im Koordinatensystem des eigenen Bots) dorthin setzen; aus = 0 Ruhelage … 1 über dem Gegner
    blatt(a, F, aus) {
      const o = F.wRt.obj, sp = a.spieler;
      const ziel = new V(F.obj0.x, this.schnittY(F) + F.blattR + 0.01 - F.P.y, -F.d0);
      o.position.copy(F.obj0).lerp(ziel, aus);
      const fuss = F.obj0.clone().add(new V(0, 0.01, 0.02));
      F.ausleger.position.copy(fuss).lerp(o.position, 0.5);
      F.ausleger.scale.z = Math.max(0.001, fuss.distanceTo(o.position));
      sp.root.updateMatrixWorld(true);
      F.ausleger.lookAt(sp.root.localToWorld(o.position.clone()));
      F.ausleger.visible = aus > 0.02;
    },
    arbeitStart(a, F) {
      const ge = a.gegner, k = 0.004;
      F.haelften = [1, -1].map((sg) => a.fStueck(ge.root, { ebenen: [ebene(F.q.clone().multiplyScalar(sg), F.E0.clone().addScaledVector(F.q, sg * k))], mitte: F.E0.clone().setY(0), frei: false, bodenY: 0.04 }));
      // der noch nicht durchtrennte Rest unter dem Blatt
      F.bruecke = a.fStueck(ge.root, { ebenen: [ebene(F.q, F.E0.clone().addScaledVector(F.q, -k)), ebene(F.q.clone().negate(), F.E0.clone().addScaledVector(F.q, k)), new THREE.Plane(new V(0, -1, 0), 99)], mitte: F.E0.clone(), frei: false });
      a.fWeg(F);
    },
    lauf(a, F, ph, k, pt, dt) {
      a.fS(F, 0, ph === 'arbeit' ? 0.001 + 0.003 * F.kraft : 0);
      if (ph === 'vor') { a.fG(F, F.E0, F.qG); return; }
      if (ph === 'pack') { a.fG(F, F.E0, F.qG); this.blatt(a, F, weich(k)); return; }
      const fuge = F.E0.clone().setY(this.schnittY(F));
      if (ph === 'arbeit') {
        const vorher = F.tief;
        F.tief = Math.min(1, F.tief + dt * (0.05 + 0.3 * F.kraft));
        this.blatt(a, F, 1);
        F.haelften.forEach((st) => st.g.position.copy(F.E0).setY(0).add(zitter(0.001 + 0.003 * F.kraft)));
        if (!F.bruecke.weg) F.bruecke.lokal[2].constant = this.schnittY(F) - F.E0.y;
        if (F.tief < 1) {
          a.funkenSchauer(fuge, 1 + Math.round(4 * F.kraft), 3);
          if (Math.random() < 0.2 + 0.6 * F.kraft) a.splitter(fuge, 1, 1.5, F.w.clone().multiplyScalar(-1.5).add(new V(z() * 2, 1.5 + Math.random() * 1.5, z() * 2)), { farbe: F.farbe, gross: 1 + F.kraft });
          if (Math.random() < 0.06) a.qualm(fuge, '#3a3633', 0.4);
        } else if (vorher < 1) {
          a.fEntferne(F.bruecke);
          a.comic(fuge, 'DURCH!', 1.3, true);
          a.funkenSchauer(fuge, 40, 4);
          a.wackeln = Math.max(a.wackeln, 0.05);
          ton.krit();
        }
        return;
      }
      this.blatt(a, F, 1 - weich(pt / 0.6)); // Blatt fährt zurück
      if (F.tief < 1) {
        // nicht durch: Die Hälften sacken an der Kerbe zusammen
        const sack = 0.16 * weich(pt / 0.7) * (0.3 + F.tief);
        F.haelften.forEach((st, i) => st.g.quaternion.setFromAxisAngle(F.w, (i ? 1 : -1) * sack));
        if (pt < 1.2 && Math.random() < 0.3) a.qualm(fuge.clone().add(zitter(0.03)), '#1b1917', 0.5);
      }
    },
    takt(a, F) {
      const fuge = F.E0.clone().setY(this.schnittY(F));
      a.fTakt(F, fuge);
      if (F.tief < 1) a.splitter(fuge, 4, 2.5, F.w.clone().multiplyScalar(-1).add(hoch(2)), { farbe: F.farbe, gross: 2 });
    },
    schlussStart(a, F) {
      if (F.tief < 1) return;
      F.haelften = F.haelften.map((st, i) => {
        const sg = i ? -1 : 1;
        a.fSync(st);
        const neu = a.fStueck(st.g.children[0], { ebenen: st.welt.map((e) => e.clone()), mitte: F.E0.clone().addScaledVector(F.q, sg * F.bG * 0.5), v: F.q.clone().multiplyScalar(sg * 0.9).add(hoch(1.2)), w: F.w.clone().multiplyScalar(sg * 5), bodenY: 0.04 });
        a.fEntferne(st);
        return neu;
      });
      a.comic(F.E0, 'KRACK!', 1.2, true);
      a.funkenSchauer(F.E0, 30, 3);
    },
    kam(a, F, ph) {
      const weit = ph === 'schluss' ? 1.25 : 1;
      return { pos: F.E0.clone().addScaledVector(F.q, 0.5 * weit).addScaledVector(F.w, 0.42 * weit).add(hoch(0.36 * weit)), ziel: F.E0.clone().add(hoch(F.hoeheG * 0.5)) };
    },
  },

  // Trommel: frisst den Gegner von vorn nach hinten auf und wirft ihn hinten als Späne auf einen Haufen –
  // je mehr gehämmert wird, desto feiner: ohne Hämmern ein paar Brocken, mit vollem Hämmern ein Kegel aus Granulat
  mahlen: {
    schluss: 2.6,
    wert: (F) => ['Körnung', `${(0.5 + 60 * (1 - F.ok) ** 2).toFixed(F.ok > 0.7 ? 1 : 0).replace('.', ',')} mm`],
    haufenOrt: (F) => F.P.clone().addScaledVector(F.w, -(F.hS + 0.21)).setY(0), // hinter dem eigenen Bot
    arbeitStart(a, F) {
      const wo = a.finisherWaffenOrt(F);
      const dW = wo.clone().sub(F.P).dot(F.w);
      F.maul = F.P.clone().addScaledVector(F.w, dW).setY(wo.y);
      F.fressWeg = F.d0 + F.gB - dW + 0.03;
      // Der Haufen trägt die Farben des Gegners: zur Hälfte seine Lackfarbe, sonst alles, was an ihm verbaut ist
      const farben = [];
      a.gegner.root.traverse((o) => { if (o.isMesh && !o.userData.kontur && o.material?.color && farben.length < 16) farben.push(o.material.color.clone()); });
      for (let i = farben.length || 1; i > 0; i--) farben.unshift(F.farbe);
      F.haufen = a.fHaufen = new Haufen(a.szene, this.haufenOrt(F), farben);
      F.feinheit = Math.min(1, F.kraft / 0.7);
      F.vorrat = 0;
      F.kAlt = 0;
      a.fClipRoot(F, [ebene(F.w, F.maul)]);
    },
    // Wirft aus, was sich angesammelt hat – in der Körnung, die gerade gehämmert wird
    auswurf(F, von, fein, schub) {
      for (let n = 0; n < schub; n++) {
        F.wurf ??= 0.75 + Math.random() * 0.5;
        const kante = korn(fein) * F.wurf;
        if (F.vorrat < kante ** 3 * 0.6) return;
        const vol = F.haufen.wirf(von.clone().add(zitter(0.02)), kante);
        if (!vol) { F.vorrat = 0; return; }
        F.vorrat -= vol;
        F.wurf = null;
      }
    },
    lauf(a, F, ph, k, pt, dt) {
      const ruck = F.kraft;
      if (ph === 'vor') { a.fS(F, 0); a.fG(F, F.E0, F.qG); return; }
      if (ph === 'pack') { a.fS(F, 0); a.fG(F, F.E0.clone().add(hoch(0.01 * weich(k))).add(zitter(0.003)), F.qG.clone().multiply(nick(0.12 * weich(k)))); return; }
      const hinten = F.P.clone().addScaledVector(F.w, -F.hS * 0.6).setY(F.topS);
      const H = F.haufen;
      if (ph === 'arbeit') {
        a.fS(F, 0, 0.002 + 0.005 * ruck);
        a.fG(F, F.E0.clone().addScaledVector(F.w, -k * F.fressWeg).add(hoch(0.01 + 0.02 * k)).add(zitter(0.003 + 0.007 * ruck)), F.qG.clone().multiply(nick(0.12 + 0.2 * k + z() * 0.06 * ruck)));
        // Die Körnung folgt dem Hämmern mit kurzer Verzögerung; vier Fünftel des Gegners kommen schon jetzt heraus
        F.feinheit += (Math.min(1, ruck / 0.7) - F.feinheit) * Math.min(1, dt * 5);
        F.vorrat += (k - F.kAlt) * HF_VOL * 0.8;
        F.kAlt = k;
        this.auswurf(F, hinten, F.feinheit, 60);
        if (F.feinheit > 0.6 && Math.random() < 0.1) a.qualm(H.mitte.clone().add(zitter(0.1)).setY(H.gipfel * 0.6), '#8d8a85', 0.22); // feiner Staub über dem Haufen
        if (Math.random() < 0.4 + 0.6 * ruck) a.funkenSchauer(F.maul, 1 + Math.round(2 * ruck), 2.2);
        return;
      }
      a.fS(F, 0, pt < 0.6 ? 0.008 * (1 - pt / 0.6) : 0);
      if (!F.ruelps && pt >= 0.65) {
        F.ruelps = true;
        // Der Rest kommt mit einem Rülpser hinterher – so fein, wie insgesamt gehämmert wurde
        F.vorrat = Math.max(0, F.vorrat) + HF_VOL * 0.2;
        const raus = F.P.clone().addScaledVector(F.w, -F.hS - 0.02).setY(F.topS * 0.7);
        if (F.ok > 0.55) for (let i = 0; i < 10; i++) a.qualm(H.mitte.clone().add(zitter(0.16)).setY(H.gipfel * 0.5), '#8d8a85', 0.4); // ganz fein: dazu eine Staubwolke
        a.comic(raus, 'RÜLPS!', 1.3, true);
        for (let i = 0; i < 5; i++) a.qualm(raus.clone().add(zitter(0.05)), '#3a3633', 0.5);
        a.funkenSchauer(raus, 20, 2.5);
        a.wackeln = Math.max(a.wackeln, 0.05);
        ton.ramm(2);
        F.ort = H.mitte.clone().addScaledVector(F.w, 0.1);
        F.abHoehe = 1.0;
      }
      this.auswurf(F, hinten, F.ruelps ? F.ok : F.feinheit, F.ruelps ? 90 : 60);
    },
    takt(a, F) { a.fTakt(F, F.maul); },
    schlussStart(a, F) { a.fWeg(F); },
    kam(a, F, ph, k) {
      const H = this.haufenOrt(F);
      if (ph === 'schluss') return { pos: H.clone().addScaledVector(F.w, 0.16).addScaledVector(F.q, 0.7).add(hoch(0.3)), ziel: H.clone().addScaledVector(F.w, 0.08).add(hoch(0.04)) };
      // Erst das Fressen im Bild, dann wandert der Blick zügig nach hinten, bis Maul und Haufen beide zu sehen sind
      const mitte = F.d0 * 0.4 + (-0.12 - F.d0 * 0.4) * weich(ph === 'arbeit' ? Math.min(1, k * 1.8) : 0);
      return { pos: F.P.clone().addScaledVector(F.w, mitte + 0.12).addScaledVector(F.q, 0.72).add(hoch(0.32)), ziel: F.P.clone().addScaledVector(F.w, mitte).add(hoch(0.05)) };
    },
  },

  // Crusher als Skorpion: Aus der Backe fährt ein Stachel und sticht wieder und wieder zu – je mehr gehämmert wird, desto
  // öfter. Jeder Stich hinterlässt eine glühende Einstichstelle. Zum Schluss senkt sich der Stachel in Zeitlupe mitten in den
  // Gegner, bleibt stecken und saugt ihm die Energie ab, bis er dunkel und leer zurückbleibt.
  quetsch: {
    ausrichtung: 'quer', schluss: 5.4, DORN: 0.052,
    wert: (F, ph) => (ph === 'schluss' && F.sog != null ? ['Energie Gegner', `${Math.round((1 - F.sog) * 100)} %`] : ['Stiche', `${F.zahl || 0}`]),
    // Punkte am Stachel in Weltkoordinaten: s = 0 Ansatz … 1 Spitze
    dorn(F, s) {
      const X = F.backeArm;
      X.gruppe.updateMatrixWorld(true);
      return X.gruppe.localToWorld(new V(0, -0.004 - this.DORN * s, F.dornZ));
    },
    packStart(a, F) {
      const sp = a.spieler, ge = a.gegner;
      const X = F.backeArm = sp.arme.find((x) => x.rt === F.wRt) || sp.arme.find((x) => !x.heck && x.body);
      F.dornZ = -X.sgn * ((X.rt.part.dims.laenge || 85) / 1000) * 0.92;
      const dorn = F.dornMesh = new THREE.Mesh(new THREE.ConeGeometry(0.008, this.DORN, 14), new THREE.MeshStandardMaterial({ color: '#c9ced6', metalness: 0.95, roughness: 0.18, emissive: '#3aa0ff', emissiveIntensity: 0 }));
      dorn.rotation.x = Math.PI; // Spitze nach unten
      dorn.position.set(0, -0.004 - this.DORN / 2, F.dornZ);
      dorn.scale.set(1, 0.01, 1);
      dorn.castShadow = true;
      X.gruppe.add(dorn);
      F.backe = 0.1;
      X.zielFest = X.ruhe + F.backe * (X.schlag - X.ruhe);
      const licht = a.blitze[1], lichtFarbe = licht.color.clone();
      a.fDanach.push(() => { dorn.removeFromParent(); X.zielFest = undefined; licht.color.copy(lichtFarbe); for (const m of F.funkeln || []) m.removeFromParent(); });
      // Oberseite des Gegners: dort landen die Stiche. Der letzte geht mitten in die Elektronik zwischen Steuerung und Akku.
      const m = ge.zonen.steuerung.mitte.clone().add(ge.zonen.akku.mitte).multiplyScalar(0.5);
      F.herz = new V(m.x, 0, m.z);
      F.kernLokal = F.herz.clone();
      F.deckelY = ge.zonenInfo.oben * 0.001;
      F.gPos = F.E0.clone();
      F.loecher = [];
      a.comic(this.dorn(F, 0), 'KLICK!', 0.9, true);
    },
    // Backe so nachführen, dass die Stachelspitze auf der gewünschten Höhe steht; tempo = wie schnell sie darf
    fuehre(F, wunschY, dt, tempo = 3) {
      const X = F.backeArm;
      F.backe = clamp(F.backe + clamp((this.dorn(F, 1).y - wunschY) * 30, -tempo, tempo) * dt, 0, 1);
      X.zielFest = X.ruhe + F.backe * (X.schlag - X.ruhe);
    },
    // Der Gegner sitzt mit dem Zielpunkt genau unter der Spitze
    unterDorn(a, F, dt, flink = 12) {
      const soll = this.dorn(F, 1).sub(F.kernLokal.clone().applyQuaternion(F.qG)).setY(F.E0.y);
      F.gPos.lerp(soll, Math.min(1, dt * flink));
      return F.gPos.clone();
    },
    // Einstichstelle: schwarzes Loch mit glühendem Rand auf der Oberseite des Gegners
    loch(a, F, lokal, gross = 1) {
      const g = new THREE.Group();
      const rand = new THREE.Mesh(new THREE.RingGeometry(0.0055 * gross, 0.0105 * gross, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 1.6, 0.25), transparent: true, opacity: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
      const mitte = new THREE.Mesh(new THREE.CircleGeometry(0.0062 * gross, 18), new THREE.MeshBasicMaterial({ color: '#020203', polygonOffset: true, polygonOffsetFactor: -5 }));
      // Risse rund ums Loch
      for (let i = 0; i < 5; i++) {
        const w = Math.random() * Math.PI * 2, l = (0.008 + Math.random() * 0.014) * gross;
        const riss = new THREE.Mesh(new THREE.PlaneGeometry(l, 0.0012 * gross), mitte.material);
        riss.position.set(Math.cos(w) * (0.006 * gross + l / 2), Math.sin(w) * (0.006 * gross + l / 2), 0);
        riss.rotation.z = w;
        g.add(riss);
      }
      g.add(rand, mitte);
      g.rotation.x = -Math.PI / 2;
      g.position.set(lokal.x, F.deckelY + 0.0012, lokal.z);
      a.gegner.root.add(g);
      F.loecher.push({ rand, t: F.t });
      return g;
    },
    lauf(a, F, ph, k, pt, dt) {
      const ge = a.gegner;
      a.fS(F, 0, ph === 'arbeit' ? 0.001 + 0.002 * F.kraft : 0);
      if (ph === 'vor') { a.fG(F, F.E0, F.qG); return; }
      // die Ränder der Einstichstellen glühen aus
      for (const l of F.loecher) l.rand.material.opacity = Math.max(0.28, 1 - (F.t - l.t) * 0.8);
      const oben = F.E0.y + F.deckelY;
      if (ph === 'pack') {
        F.dornMesh.scale.y = Math.max(0.01, weich(k * 1.4)); // der Stachel fährt aus
        this.fuehre(F, oben + 0.05, dt);
        a.fG(F, this.unterDorn(a, F, dt), F.qG);
        return;
      }
      if (ph === 'arbeit') {
        // Stich: hoch ausholen, zustoßen, kurz stecken bleiben, wieder heraus
        const st = F.stich, alter = st ? F.t - st.t : 9;
        const unten = st && alter > 0.1 && alter < 0.27;
        this.fuehre(F, unten ? oben - 0.022 : oben + 0.05, dt, unten ? 9 : 5);
        const kipp = st && alter < 0.5 ? (1 - alter / 0.5) * 0.09 : 0; // der Gegner knickt zur Einstichstelle hin ein
        const neig = st ? new Q().setFromAxisAngle(new V(st.lokal.z, 0, -st.lokal.x).normalize(), kipp) : new Q();
        a.fG(F, this.unterDorn(a, F, dt, unten ? 2 : 14).add(zitter(0.001 + 0.002 * F.kraft)).add(hoch(-kipp * 0.03)), F.qG.clone().multiply(neig));
        if (st && !st.sitzt && alter > 0.17) {
          st.sitzt = true;
          F.zahl++;
          this.loch(a, F, st.lokal);
          const spitze = this.dorn(F, 1);
          a.funkenSchauer(spitze, Math.round(10 + 10 * F.kraft), 2.2);
          a.splitter(spitze, 3 + Math.round(3 * F.kraft), 1.6, null, { farbe: F.farbe, gross: 0.6 });
          a.comic(spitze, ['STICH!', 'ZACK!', 'PIEKS!'][F.zahl % 3], 0.7 + 0.4 * F.kraft, true);
          a.wackeln = Math.max(a.wackeln, 0.02 + 0.02 * F.kraft);
          F.puls = 1;
          if (F.zahl % 2) ton.treffer(6, 'schnitt'); else ton.zerstoert();
          a.rumble(100, 0.5 + 0.5 * F.kraft, 0.4);
        }
        F.dornMesh.material.emissiveIntensity = 0.2 + 0.5 * F.kraft;
        return;
      }
      // ---------- Schluss: der letzte Stich in Zeitlupe, dann wird die Energie abgesaugt ----------
      const tief = pt >= 0.55, saugt = pt >= 1.7 && pt < 4.4, raus = pt >= 4.4;
      F.kernLokal = F.herz;
      this.fuehre(F, raus ? oben + 0.05 : tief ? Math.max(0.012, oben - 0.045) : oben + 0.06, dt, tief && !raus ? 0.9 : 4);
      const zittern = saugt ? 0.004 * (1 - F.sog) : 0;
      a.fG(F, this.unterDorn(a, F, dt, tief ? 3 : 10).add(zitter(zittern)).add(hoch(raus ? -0.006 * weich((pt - 4.4) / 0.6) : 0)), F.qG.clone().multiply(nick(raus ? 0.07 * weich((pt - 4.4) / 0.6) : 0)));
      const spitze = this.dorn(F, 1), licht = a.blitze[1];
      if (!F.drin && tief && spitze.y < oben - 0.004) {
        F.drin = true;
        this.loch(a, F, F.herz, 1.9);
        a.funkenSchauer(spitze, 30, 2.4);
        a.splitter(spitze, 10, 1.8, null, { farbe: F.farbe, gross: 0.7 });
        a.comic(spitze, 'ZZZING!', 1.4, true);
        a.wackeln = Math.max(a.wackeln, 0.06);
        ton.krit();
        a.rumble(500, 1, 1);
      }
      if (saugt) {
        if (F.sog == null) {
          F.sog = 0;
          licht.color.set('#59b0ff');
          // Energieperlen, die vom Gegner den Stachel hinauf in den eigenen Bot wandern
          const geo = new THREE.SphereGeometry(0.0045, 8, 6);
          F.funkeln = Array.from({ length: 14 }, (_, i) => {
            const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 3.2, 7), transparent: true, depthWrite: false }));
            m.userData.phase = i / 14;
            a.szene.add(m);
            return m;
          });
          // Farben des Gegners merken, damit er sichtbar ausbleicht
          F.farben = [];
          ge.root.traverse((o) => { if (o.isMesh && !o.userData.kontur && o.material?.color && o.material !== F.loecher[0]?.rand.material) F.farben.push([o.material, o.material.color.clone()]); });
        }
        F.sog = clamp((pt - 1.7) / 2.6, 0, 1);
        const grau = new THREE.Color('#1c1e22');
        for (const [m, f0] of F.farben) { if (m.type === 'MeshBasicMaterial') continue; m.color.copy(f0).lerp(grau, F.sog * 0.9); m.emissive?.setScalar(0); }
        // Weg der Perlen: Einstich → Stachelansatz → Gelenk der Backe → Mitte des eigenen Bots
        const X = F.backeArm, gel = X.body.translation();
        const weg = [spitze, this.dorn(F, 0), new V(gel.x, gel.y, gel.z), a.spieler.pose().pos.add(hoch(0.02))];
        for (const m of F.funkeln) {
          const u = (m.userData.phase + F.t * 0.9) % 1, i = Math.min(2, Math.floor(u * 3)), f = u * 3 - i;
          m.position.copy(weg[i]).lerp(weg[i + 1], f).add(zitter(0.003));
          m.material.opacity = (1 - F.sog * 0.6) * Math.sin(Math.PI * u) ** 0.5;
          m.scale.setScalar(1.3 - u * 0.6);
        }
        licht.position.copy(spitze).add(hoch(0.03));
        licht.intensity = Math.max(licht.intensity, (1.6 + Math.random() * 1.6) * (1 - F.sog * 0.7));
        F.dornMesh.material.emissiveIntensity = 2.2 * (1 - F.sog * 0.5) * (0.7 + 0.3 * Math.sin(F.t * 30));
        if (Math.random() < 0.35 * (1 - F.sog)) a.funkenSchauer(spitze, 1, 1);
        a.wackeln = Math.max(a.wackeln, 0.006 * (1 - F.sog));
      } else if (F.funkeln) for (const m of F.funkeln) m.visible = false;
      if (raus && !F.leer) {
        F.leer = true;
        F.sog = 1;
        const ort = ge.pose().pos.add(hoch(F.deckelY));
        for (let i = 0; i < 6; i++) a.qualm(ort.clone().add(zitter(0.05)), '#2a2927', 0.5);
        a.comic(ort, 'LEER!', 1.2, true);
        F.dornMesh.material.emissiveIntensity = 0.3;
        ton.ramm(2);
        F.ort = ge.pose().pos.setY(0);
      }
      if (raus && Math.random() < 0.12) a.qualm(ge.pose().pos.add(hoch(F.deckelY)), '#3a3633', 0.4);
    },
    // Jeder Takt ist ein Stich an einer neuen Stelle der Oberseite
    takt(a, F) {
      const bb = F.bbG, rx = Math.min(-bb.min.x, bb.max.x) * 0.62, rz = Math.min(-bb.min.z, bb.max.z) * 0.62;
      const lokal = new V(z() * 2 * rx, 0, z() * 2 * rz);
      F.kernLokal = lokal;
      F.stich = { t: F.t, lokal, sitzt: false };
    },
    schlussStart(a, F) {
      F.lupeBis = F.t + 1.9;
      F.stich = null;
      ton.zaehlen(true);
    },
    kam(a, F, ph, k, pt) {
      const spitze = this.dorn(F, 1), m = (F.gPos || F.E0).clone();
      if (ph === 'schluss') {
        // dicht dran, langsam um die Einstichstelle herum
        const w = 0.5 + pt * 0.16, d = 0.36;
        return { pos: m.clone().addScaledVector(F.q, Math.cos(w) * d).addScaledVector(F.w, Math.sin(w) * d).setY(0.2), ziel: spitze.clone().setY(Math.max(0.04, spitze.y - 0.01)) };
      }
      // schräg von vorn oben: man sieht die Oberseite mit allen Einstichen und den ausholenden Stachel
      const d = 0.56;
      return { pos: m.clone().addScaledVector(F.q, d * 0.75).addScaledVector(F.w, d * 0.6).setY(0.36), ziel: m.clone().setY(0.07) };
    },
  },

  // Axt: hackt den Gegner wie eine Pizza in Stücke – der Teller dreht nach jedem Hieb weiter. Der letzte Schlag
  // lässt alle Stücke wie Splitter in die Banden fliegen, wo sie stecken bleiben.
  schlag: {
    ausrichtung: 'quer', schluss: 1.6, schlussFertig: (F) => F.wegT != null && F.t > F.wegT + 2.6,
    winkel: [0, 90, 45, 135, 22.5, 67.5, 112.5, 157.5], // so steht der Teller vor dem n-ten Hieb
    wert: (F) => ['Stücke', `${F.zahl || 1}`],
    // Ein Hieb entlang der Axtebene: teilt jedes Stück, durch das die Linie läuft
    schneide(a, F) {
      const ge = a.gegner, zwei = Math.PI * 2;
      if (!F.pizza) {
        F.teller = new THREE.Group();
        F.teller.position.copy(F.E0);
        a.szene.add(F.teller);
        a.fDanach.push(() => F.teller.removeFromParent());
        F.pizza = [];
      }
      F.teller.updateMatrixWorld(true);
      const lokal = F.w.clone().applyQuaternion(F.teller.quaternion.clone().invert());
      const th = ((Math.atan2(lokal.z, lokal.x) % zwei) + zwei) % zwei;
      const stueck = (quelle, ebenen, a0, a1) => {
        const mitte = (a0 + a1) / 2;
        const welt = new V(Math.cos(mitte), 0, Math.sin(mitte)).applyQuaternion(F.teller.quaternion);
        const sg = welt.dot(F.q) >= 0 ? 1 : -1;
        const st = a.fStueck(quelle, { ebenen: [...ebenen, ebene(F.q.clone().multiplyScalar(sg), F.E0)], mitte: F.E0.clone(), frei: false, bodenY: 0.05 });
        F.teller.attach(st.g);
        st.a0 = a0; st.a1 = a1;
        return st;
      };
      if (!F.pizza.length) {
        F.pizza = [stueck(ge.root, [], th, th + Math.PI), stueck(ge.root, [], th + Math.PI, th + zwei)];
        a.fWeg(F);
      } else {
        const neu = [];
        for (const st of F.pizza) {
          const breite = st.a1 - st.a0;
          const d = [th, th + Math.PI].map((x) => (((x - st.a0) % zwei) + zwei) % zwei).find((x) => x > 0.03 && x < breite - 0.03);
          if (d === undefined) { neu.push(st); continue; }
          a.fSync(st);
          const klon = st.g.children[0], alt = st.welt.map((e) => e.clone());
          neu.push(stueck(klon, alt, st.a0, st.a0 + d), stueck(klon, alt, st.a0 + d, st.a1));
          a.fEntferne(st);
        }
        F.pizza = neu;
      }
      F.zahl = F.pizza.length;
    },
    lauf(a, F, ph, k, pt, dt) {
      a.fS(F, 0);
      if (ph === 'vor' || ph === 'pack') { a.fG(F, F.E0, F.qG); return; }
      F.hupf = Math.max(0, (F.hupf || 0) - dt * 5);
      if (F.pizza && !F.wegT) {
        F.tellerIst += (F.tellerSoll - F.tellerIst) * Math.min(1, dt * 14);
        F.teller.rotation.y = F.tellerIst;
        F.teller.position.y = F.E0.y + 0.02 * F.hupf;
        const spalt = 0.004 + 0.0025 * F.schnitte + 0.012 * F.hupf;
        for (const st of F.pizza) { const m = (st.a0 + st.a1) / 2; st.g.position.set(Math.cos(m) * spalt, 0, Math.sin(m) * spalt); }
      } else if (!F.geWeg) a.fG(F, F.E0, F.qG);
      if (ph !== 'schluss') return;
      if (!F.hieb && pt >= 0.5) { F.hieb = true; F.armBis = F.t + 0.25; }
      if (F.wegT == null && pt >= 0.62) {
        if (!F.pizza) this.schneide(a, F);
        F.wegT = F.t;
        F.lupeBis = F.t + 1.7; // die Stücke fliegen in Zeitlupe auseinander
        F.teller.updateMatrixWorld(true);
        // Alle Stücke fliegen waagerecht nach außen und bleiben in der Bande stecken
        for (const st of F.pizza) {
          const m = (st.a0 + st.a1) / 2;
          const raus = new V(Math.cos(m), 0, Math.sin(m)).applyQuaternion(F.teller.quaternion);
          a.szene.attach(st.g);
          st.g.position.y += 0.14 + Math.random() * 0.25;
          st.frei = true; st.schwer = false;
          st.v = raus.multiplyScalar(5 + 3 * F.ok + Math.random());
          st.w = new V();
          st.beiWand = (x) => {
            x.frei = false;
            a.funkenSchauer(x.g.position, 14, 3);
            a.splitter(x.g.position, 4, 2, x.v.clone().multiplyScalar(-0.2), { farbe: F.farbe });
            if (Math.random() < 0.4) a.comic(x.g.position, 'TSCHAK!', 0.9, true);
            ton.treffer(5, 'schnitt');
          };
        }
        a.explosion(F.E0.clone().setY(0.06), 0.9);
        a.welle(F.E0.clone().setY(0.02), 1.6);
        for (let i = 0; i < 5; i++) a.brandfleck(F.E0.clone().add(zitter(0.4)), 0.35);
        a.comic(F.E0, 'WUMMS!', 1.5, true);
        a.wackeln = 0.1;
        F.abHoehe = 3.6;
        ton.krit();
      }
    },
    takt(a, F, n) {
      F.armBis = F.t + 0.2;
      F.verz.push({ t: F.t + 0.1, fn: () => {
        if (F.wegT != null) return;
        if (F.schnitte < this.winkel.length) {
          this.schneide(a, F);
          F.schnitte++;
          F.tellerSoll = (this.winkel[Math.min(F.schnitte, this.winkel.length - 1)] * Math.PI) / 180; // für den nächsten Hieb weiterdrehen
        }
        F.hupf = 1;
        a.fTakt(F, F.E0.clone().setY(F.hoeheG));
        a.splitter(F.E0.clone().setY(F.hoeheG), 6, 2.5, null, { farbe: F.farbe, gross: 1.6 });
        a.welle(F.E0.clone().setY(0.02), 0.6 + 0.4 * F.kraft);
        a.wackeln = Math.max(a.wackeln, 0.04 + 0.03 * F.kraft);
      } });
    },
    kam(a, F, ph, k, pt) {
      if (ph === 'schluss' && pt >= 0.62) return { pos: F.E0.clone().addScaledVector(F.w, -0.8).add(hoch(3.4)), ziel: F.E0.clone(), schnitt: 'weit' };
      return { pos: F.E0.clone().addScaledVector(F.w, -0.42).addScaledVector(F.q, 0.12).add(hoch(0.8)), ziel: F.E0.clone().addScaledVector(F.w, -0.04) };
    },
  },

  // Flipper: Der Gaszylinder wird freigelegt und aufgepumpt – je mehr gehämmert wird, desto dicker.
  // Dann der Schuss: an die Decke, in den Himmel, in die Stratosphäre oder ins All bis zur geostationären Bahn.
  raus: {
    schluss: 2.2, schlussFertig: (F) => F.flugEnde != null && F.t > F.flugEnde,
    // Flughöhe in km je Rang und Flugfortschritt u (0 … 1)
    hoeheKm(F, u) {
      if (F.rang === 1) return (8 + u * u * 4000) / 1000;
      if (F.rang === 2) return 0.1 + u * u * 42;
      return 10 ** (4.556 * u ** 1.3); // bis rund 36.000 km (geostationäre Bahn) – die Erde bleibt als Kugel sichtbar
    },
    wert(F, ph, pt) {
      const zahl = (x, n) => x.toLocaleString('de-DE', { minimumFractionDigits: n, maximumFractionDigits: n });
      if (ph === 'schluss' && !F.rang && F.flugPos) return ['Höhe', `${zahl(Math.max(0, F.flugPos.y - F.E0.y), 2)} m`];
      if (ph !== 'schluss' || !F.rang) return ['Druck', `${zahl(12 + 988 * F.ok ** 1.5, 1)} bar`];
      const km = this.hoeheKm(F, clamp((pt - 0.2) / F.flugDauer, 0, 1));
      if (km < 10) return ['Höhe', `${zahl(km * 1000, 1)} m`];
      return ['Höhe', `${zahl(km, 3)} km`];
    },
    packStart(a, F) {
      const sp = a.spieler;
      F.tankMat = new THREE.MeshStandardMaterial({ color: '#aab2bb', metalness: 0.85, roughness: 0.3 });
      const tank = F.tank = new THREE.Group();
      const zyl = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.07, 24), F.tankMat);
      zyl.rotation.z = Math.PI / 2;
      tank.add(zyl);
      for (const sg of [1, -1]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.02, 18, 12), F.tankMat); k.position.x = sg * 0.035; tank.add(k); }
      const ventil = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.016, 0.012), new THREE.MeshStandardMaterial({ color: '#d9a13a', metalness: 0.9, roughness: 0.3 }));
      ventil.position.set(0.02, 0.024, 0);
      tank.add(ventil);
      tank.traverse((o) => { o.castShadow = true; });
      tank.position.set(0, F.bbS.max.y + 0.03, F.bbS.max.z * 0.35);
      tank.scale.setScalar(0.01);
      sp.root.add(tank);
      a.fDanach.push(() => tank.removeFromParent());
      // die Abdeckung fliegt weg
      const ort = sp.root.localToWorld(tank.position.clone());
      const klappe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.004, 0.06), new THREE.MeshStandardMaterial({ color: F.farbeS || '#c0392b', metalness: 0.5, roughness: 0.5 }));
      klappe.position.copy(ort);
      a.szene.add(klappe);
      a.fStueck(klappe, { eigen: true, v: F.w.clone().multiplyScalar(-1.2).add(new V(z(), 2.4, z())), w: new V(z() * 12, z() * 12, z() * 12), bodenY: 0.005 });
      for (let i = 0; i < 4; i++) a.qualm(ort.clone().add(zitter(0.04)), '#cfd4da', 0.5);
      a.comic(ort, 'KLACK!', 0.9, true);
    },
    lauf(a, F, ph, k, pt, dt) {
      const ge = a.gegner;
      a.fS(F, 0, ph === 'arbeit' ? 0.001 + 0.004 * F.kraft : 0);
      if (F.tank) {
        // der Zylinder bläht sich mit dem Druck auf, wird rot und zittert
        const da = ph === 'pack' ? weich(k) : ph === 'schluss' ? Math.max(0.35, 1 - pt * 3) : 1;
        const dick = (1 + 2.3 * F.ok * (ph === 'schluss' ? Math.max(0, 1 - pt * 4) : 1) + 0.1 * Math.sin(F.t * 34) * F.kraft) * da;
        F.tank.scale.set((1 + 0.5 * F.ok) * da, dick, dick);
        F.tankMat.color.set('#aab2bb').lerp(new THREE.Color('#ff3020'), F.ok);
        F.tankMat.emissive.set('#ff2a10').multiplyScalar(0.5 * F.ok * F.ok);
        if (ph === 'arbeit' && F.ok > 0.5 && Math.random() < F.ok * 0.4) a.qualm(a.spieler.root.localToWorld(F.tank.position.clone()).add(zitter(0.05)), '#e6eaee', 0.35);
      }
      if (ph !== 'schluss') { a.fG(F, F.E0.clone().add(zitter(ph === 'arbeit' ? 0.002 * F.kraft : 0)), F.qG); return; }
      if (F.geWeg) return;
      if (!F.rang) {
        // an die Decke – und wieder herunter
        const H = 1.25 - F.radG;
        let y;
        if (F.deckeT == null) {
          y = F.E0.y + 6.5 * pt - 0.5 * G * pt * pt;
          if (y >= H) {
            F.deckeT = F.t;
            const ort = F.E0.clone().setY(1.25);
            a.funkenSchauer(ort, 40, 3.5);
            a.splitter(ort, 10, 2, hoch(-1), { farbe: F.farbe });
            a.comic(ort, 'DONG!', 1.4, true);
            a.wackeln = 0.07;
            ton.ramm(3);
            a.fAbriss(F, Math.ceil(F.teile.length * 0.3), (r) => r.multiplyScalar(1.5).add(hoch(-0.5)));
          }
        }
        if (F.deckeT != null) { const tf = F.t - F.deckeT; y = H - 0.5 * G * tf * tf; }
        F.flugPos = F.E0.clone().setY(Math.max(F.E0.y, y));
        a.fG(F, F.flugPos, F.qG.clone().multiply(nick(pt * 9)));
        if (F.deckeT != null && y <= F.E0.y) {
          a.explosion(F.E0.clone().setY(0.06), 0.9);
          a.welle(F.E0.clone().setY(0.02), 1.2);
          zerlegen(a, F, (r) => r.multiplyScalar(2).add(hoch(1.5)));
          a.comic(F.E0, 'KRACH!', 1.4, true);
          a.wackeln = 0.09;
          ton.krit();
          F.flugEnde = F.t + 1.3;
        }
        return;
      }
      // hinaus: Die Halle bleibt zurück, der Himmel wechselt die Farbe
      const u = clamp((pt - 0.2) / F.flugDauer, 0, 1);
      F.flugPos = F.E0.clone().setY(F.E0.y + (10 + 8 * F.rang) * pt * (0.5 + pt * 1.5));
      ge.root.scale.setScalar(u > 0.8 ? Math.max(0.03, 1 - (u - 0.8) / 0.2) : 1);
      a.fG(F, F.flugPos, F.qG.clone().multiply(nick(pt * 12)).multiply(qY(pt * 5)));
      const farben = [null, [[0, '#0f1114'], [0.25, '#5aa0e6'], [1, '#8cc3f5']], [[0, '#0f1114'], [0.25, '#5aa0e6'], [0.6, '#16306e'], [1, '#050a24']], [[0, '#0f1114'], [0.2, '#5aa0e6'], [0.4, '#16306e'], [0.6, '#02030c'], [1, '#000000']]][F.rang];
      let i = 0;
      while (i < farben.length - 2 && u > farben[i + 1][0]) i++;
      const mix = clamp((u - farben[i][0]) / (farben[i + 1][0] - farben[i][0]), 0, 1);
      a.szene.background.set(farben[i][1]).lerp(new THREE.Color(farben[i + 1][1]), mix);
      a.szene.fog.color.copy(a.szene.background);
      // Die Erde unter dem Bot: so groß, wie sie aus dieser Höhe wirklich erscheint (Erdradius 6371 km)
      if (F.erde) {
        const km = this.hoeheKm(F, u), RE = 6371, D = 20;
        const r = D * RE / (RE + km);
        // in Blickrichtung der Kamera hinter den Bot: Er fliegt vor der Kugel davon
        const blick = F.q.clone().multiplyScalar(-0.9).addScaledVector(F.w, 0.3).add(hoch(-0.6)).normalize();
        F.erde.position.copy(F.flugPos).addScaledVector(blick, D);
        // Nordpol zur Bildoberkante gekippt, damit man auf Kontinente schaut statt aufs Eis
        const pol = hoch(1).addScaledVector(blick, -blick.y).normalize().addScaledVector(blick, -0.35).normalize();
        F.erde.quaternion.setFromUnitVectors(hoch(1), pol);
        F.erde.scale.setScalar(r);
        F.erde.children[0].rotation.y += dt * 0.08;
        const sicht = clamp((km - 15) / 25, 0, 1) * (r > 0.03 ? 1 : 0);
        F.erde.visible = sicht > 0;
        F.erde.traverse((o) => {
          if (!o.material) return;
          if (o.material.uniforms?.opacity) o.material.uniforms.opacity.value = sicht;
          else o.material.opacity = sicht * (o.userData.deckung ?? 1);
        });
      }
      if (F.sterne) {
        F.sterne.position.copy(F.flugPos);
        F.sterne.rotation.x += dt * 0.25 * F.rang;
        F.sterne.material.opacity = clamp((u - (F.rang === 3 ? 0.4 : 0.6)) * 4, 0, 1);
      }
      // Fahrtwind: Leuchtspuren ziehen nach unten vorbei
      for (let n = 0; n < 3; n++) {
        const f = a.funken.find((x) => x.leben <= 0);
        if (!f) break;
        f.m.position.copy(F.flugPos).add(new V(z() * 1.6, 0.5 + Math.random() * 0.9, z() * 1.6));
        f.v.set(0, -(10 + 5 * F.rang), 0);
        f.leben = 0.18;
        f.m.visible = true;
      }
      if (u >= 1) {
        const licht = a.blitze[0];
        licht.position.copy(F.flugPos);
        licht.intensity = 6;
        a.fWeg(F);
        F.flugEnde = F.t + 0.6;
      }
    },
    takt(a, F) {
      const ort = a.spieler.root.localToWorld(F.tank.position.clone());
      a.funkenSchauer(ort, 4 + Math.round(8 * F.kraft), 1.6);
      a.comic(ort, ['PFFT!', 'ZISCH!', 'PUMP!'][F.takte % 3], 0.6 + 0.4 * F.kraft, true);
      a.wackeln = Math.max(a.wackeln, 0.01 + 0.02 * F.kraft);
      ton.treffer(3, 'wucht');
    },
    schlussStart(a, F) {
      F.urteilNr = Math.round(F.ok * 4);
      F.rang = [0, 1, 2, 2, 3][F.urteilNr]; // Decke, Himmel, Stratosphäre (zwei Sätze), Weltall
      F.flugDauer = [0, 1.8, 2.6, 4.4][F.rang];
      F.flugPos = F.E0.clone();
      F.armBis = F.t + 0.3;
      F.himmelAus = () => {
        a.szene.background.set('#0f1114');
        a.szene.fog.color.set('#0f1114');
        F.sterne?.removeFromParent();
        F.erde?.removeFromParent();
        a.gegner.root.scale.set(1, 1, 1);
      };
      if (F.rang >= 2) { F.erde = erdkugel(); F.erde.visible = false; a.szene.add(F.erde); }
      a.fDanach.push(F.himmelAus);
      if (F.rang >= 2) {
        const orte = [];
        for (let i = 0; i < 500; i++) { const r = new V(z(), z(), z()).normalize().multiplyScalar(9 + Math.random() * 9); orte.push(r.x, r.y, r.z); }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(orte, 3));
        F.sterne = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffffff', size: 0.07, transparent: true, opacity: 0, fog: false, depthWrite: false }));
        a.szene.add(F.sterne);
      }
      a.comic(F.E0, 'WUSCH!', 1.5, true);
      a.funkenSchauer(F.E0, 40 + 40 * F.ok, 4);
      a.welle(F.E0.clone().setY(0.02), 1 + F.ok);
      for (let i = 0; i < 6; i++) a.qualm(F.E0.clone().add(zitter(0.2)), '#e6eaee', 0.5);
      a.wackeln = 0.06 + 0.06 * F.ok;
      ton.krit();
    },
    abStart(a, F) { F.himmelAus?.(); },
    kam(a, F, ph, k, pt) {
      if (ph === 'schluss' && F.rang >= 2 && pt > 0.2 && !F.geWeg && this.hoeheKm(F, clamp((pt - 0.2) / F.flugDauer, 0, 1)) > 12) {
        return { pos: F.flugPos.clone().addScaledVector(F.q, 0.9).addScaledVector(F.w, -0.3).add(hoch(0.35)), ziel: F.flugPos.clone().add(hoch(-0.25)), hart: true, schnitt: 'erde' };
      }
      if (ph === 'schluss' && F.rang && pt > 0.2 && !F.geWeg) return { pos: F.flugPos.clone().addScaledVector(F.q, 0.75).addScaledVector(F.w, -0.2).add(hoch(-0.3)), ziel: F.flugPos.clone(), hart: true, schnitt: 'flug' };
      if (ph === 'schluss') return { pos: F.E0.clone().addScaledVector(F.q, 1.5).addScaledVector(F.w, -0.2).setY(0.6), ziel: F.E0.clone().setY(0.55) };
      return { pos: F.P.clone().addScaledVector(F.w, -0.22).addScaledVector(F.q, 0.5).add(hoch(0.3)), ziel: F.P.clone().addScaledVector(F.w, 0.08).add(hoch(0.07)) };
    },
  },

  // Vertikalspinner: zieht den Gegner auf wie ein Rad und schickt ihn dann auf Runden über Wand, Decke, Wand und Boden
  hoch: {
    schluss: 1.2, schlussFertig: (F) => F.kugelAus != null && F.t > F.kugelAus + 1.1,
    wert: (F, ph) => (ph === 'schluss' && F.kugel ? ['Einschläge', `${F.zahl - Math.max(0, F.kugel.rest)} / ${F.zahl}`] : ['Drehzahl', `${Math.round(F.drehV * 0.955) * 10} U/min`]),
    sitz(F) { return F.P.clone().addScaledVector(F.w, F.fS + F.radG * 0.7).setY(F.radG + 0.02 + 0.03 * F.ok); },
    lauf(a, F, ph, k, pt, dt) {
      a.fS(F, 0, ph === 'arbeit' ? 0.002 + 0.003 * F.kraft : 0);
      if (ph === 'vor') { a.fG(F, F.E0, F.qG); return; }
      const rad = () => new Q().setFromAxisAngle(F.q, -F.dreh).multiply(F.qG);
      const sitz = this.sitz(F);
      if (ph === 'pack' || ph === 'arbeit') {
        F.drehV = ph === 'pack' ? 6 * k : 6 + 50 * F.ok + 14 * F.kraft;
        F.dreh += F.drehV * dt;
        a.fG(F, (ph === 'pack' ? F.E0.clone().lerp(sitz, weich(k)) : sitz).add(zitter(0.002 + 0.004 * F.kraft)), rad());
        if (ph === 'arbeit' && Math.random() < 0.4 + 0.6 * F.kraft) a.funkenSchauer(sitz.clone().addScaledVector(F.w, -F.radG * 0.5).add(hoch(-F.radG * 0.7)), 1 + Math.round(2 * F.kraft), 2.6);
        return;
      }
      if (!F.kugel) {
        F.dreh += F.drehV * dt;
        a.fG(F, sitz.add(zitter(0.006)), rad());
        if (pt < 0.4) return;
        const v = 5 + 5 * F.ok;
        F.zahl = 3 + Math.round(F.ok * 10);
        F.kugel = { p: this.sitz(F), sH: 1, vH: v * 0.8, vY: v * 0.62, rest: F.zahl };
        F.rest = 0;
        a.comic(F.kugel.p, 'HUI!', 1.4, true);
        a.funkenSchauer(F.kugel.p, 40, 4);
        a.wackeln = 0.07;
        ton.krit();
      }
      if (F.geWeg) return;
      const K = F.kugel, R = F.A - F.radG, H = 1.3;
      F.dreh += 45 * dt;
      K.p.addScaledVector(F.w, K.sH * K.vH * dt);
      K.p.y += K.vY * dt;
      let ort = null, n = null;
      if (Math.abs(K.p.x) > R || Math.abs(K.p.z) > R) {
        K.p.addScaledVector(F.w, -K.sH * K.vH * dt);
        n = F.w.clone().multiplyScalar(K.sH);
        ort = K.p.clone().addScaledVector(n, F.radG);
        K.sH *= -1;
      } else if (K.p.y > H - F.radG) { K.p.y = H - F.radG; K.vY = -Math.abs(K.vY); n = hoch(1); ort = K.p.clone().add(hoch(F.radG)); }
      else if (K.p.y < F.radG) { K.p.y = F.radG; K.vY = Math.abs(K.vY); n = hoch(-1); ort = K.p.clone().setY(0.03); a.welle(ort.clone().setY(0.02), 0.7); }
      a.fG(F, K.p, rad());
      if (Math.random() < 0.5) a.funkenSchauer(K.p, 1, 1.5);
      if (ort) einschlag(a, F, ort, n);
    },
    takt(a, F) {
      const p = this.sitz(F).add(hoch(-F.radG * 0.7));
      a.fTakt(F, p);
      a.fAbriss(F, 1, () => F.w.clone().multiplyScalar(-0.7).add(new V(z() * 1.5, 3.5 + 2 * F.kraft, z() * 1.5)));
    },
    kam(a, F, ph) {
      if (ph === 'schluss' && F.kugel) {
        // Die Kamera fährt seitlich neben der Flugbahn mit
        const K = F.kugel.p, seite = F.P.dot(F.q) > 0 ? -1 : 1, g = F.A - 0.1;
        const pos = K.clone().addScaledVector(F.q, seite * 1.7);
        pos.set(clamp(pos.x, -g, g), 0.7, clamp(pos.z, -g, g));
        return { pos, ziel: K.clone().setY(0.25 + K.y * 0.6), schnitt: 'runde', hart: true }; // fest mitführen, sonst hängt die Kamera hinterher
      }
      const s = this.sitz(F);
      return { pos: s.clone().addScaledVector(F.q, 0.85).addScaledVector(F.w, -0.15).setY(0.3), ziel: s.clone().addScaledVector(F.w, -0.08) };
    },
  },

  // Horizontalspinner: zieht den Gegner auf wie einen Kreisel und lässt ihn dann durch die Banden flippern
  bande: {
    schluss: 1.2, schlussFertig: (F) => F.kugelAus != null && F.t > F.kugelAus + 1.1,
    wert: (F, ph) => (ph === 'schluss' && F.kugel ? ['Banden', `${F.zahl - Math.max(0, F.kugel.rest)} / ${F.zahl}`] : ['Drehzahl', `${Math.round(F.drehV * 0.955) * 10} U/min`]),
    lauf(a, F, ph, k, pt, dt) {
      a.fS(F, 0, ph === 'arbeit' ? 0.002 + 0.004 * F.kraft : 0);
      if (ph === 'vor') { a.fG(F, F.E0, F.qG); return; }
      if (ph === 'pack' || ph === 'arbeit') {
        F.drehV = ph === 'pack' ? 6 * k : 6 + 50 * F.ok + 14 * F.kraft;
        F.dreh += F.drehV * dt;
        a.fG(F, F.E0.clone().add(hoch(0.008 + 0.03 * F.ok)).add(zitter(0.002 + 0.004 * F.kraft)), qY(F.dreh).multiply(nick(0.05 + 0.06 * F.kraft)).multiply(F.qG));
        if (ph === 'arbeit' && Math.random() < 0.4 + 0.6 * F.kraft) a.funkenSchauer(a.finisherWaffenOrt(F), 1 + Math.round(2 * F.kraft), 2.4);
        return;
      }
      if (!F.kugel) {
        F.dreh += F.drehV * dt;
        a.fG(F, F.E0.clone().add(hoch(0.04)).add(zitter(0.006)), qY(F.dreh).multiply(F.qG));
        if (pt < 0.4) return;
        const w0 = Math.atan2(F.w.z, F.w.x) + (Math.random() < 0.5 ? 0.6 : -0.6);
        F.zahl = 2 + Math.round(F.ok * 10);
        F.kugel = { p: F.E0.clone().add(hoch(0.03)), d: new V(Math.cos(w0), 0, Math.sin(w0)), v: 5 + 5 * F.ok, rest: F.zahl };
        F.rest = 0;
        a.comic(F.E0, 'PENG!', 1.4, true);
        a.funkenSchauer(F.E0, 40, 4);
        a.wackeln = 0.07;
        ton.krit();
      }
      if (F.geWeg) return;
      const K = F.kugel, R = F.A - F.radG;
      K.p.addScaledVector(K.d, K.v * dt);
      F.dreh += 45 * dt;
      let wand = null;
      if (Math.abs(K.p.x) > R) { wand = new V(Math.sign(K.p.x), 0, 0); K.p.x = wand.x * R; K.d.x *= -1; }
      if (Math.abs(K.p.z) > R) { wand = new V(0, 0, Math.sign(K.p.z)); K.p.z = wand.z * R; K.d.z *= -1; }
      a.fG(F, K.p, qY(F.dreh).multiply(F.qG));
      if (Math.random() < 0.5) a.funkenSchauer(K.p, 1, 1.5);
      if (!wand) return;
      // nach jeder Bande etwas anders weiter, nie fast parallel zur Wand
      K.d.applyAxisAngle(HOCH, z() * 0.5);
      for (const achse of ['x', 'z']) if (Math.abs(K.d[achse]) < 0.3) K.d[achse] = 0.3 * (Math.sign(K.d[achse]) || 1);
      if (K.d.dot(wand) > 0) K.d.addScaledVector(wand, -2 * K.d.dot(wand));
      K.d.normalize();
      einschlag(a, F, K.p.clone().addScaledVector(wand, F.radG).setY(0.08), wand);
    },
    takt(a, F) {
      a.fTakt(F, a.finisherWaffenOrt(F));
      a.fAbriss(F, 1, (r) => r.multiplyScalar(3).add(hoch(0.6))); // die Fliehkraft schleudert Teile weg
    },
    kam(a, F, ph) {
      if (ph === 'schluss' && F.kugel) return { pos: new V(0, 4.4, 0.7), ziel: new V(0, 0, 0), schnitt: 'tisch' };
      return { pos: F.E0.clone().addScaledVector(F.q, 0.75).addScaledVector(F.w, -0.2).add(hoch(0.4)), ziel: F.E0.clone().addScaledVector(F.w, -0.12).add(hoch(F.hoeheG * 0.5)) };
    },
  },

  // Ohne Waffe: schiebt den Gegner quer durch die Arena an die Bande und rammt ihn dort zum Poster
  walze: {
    pack: 1.3, schluss: 2.4,
    arbeitStart(a, F) {
      const p = F.Ew.clone().addScaledVector(F.w, -F.gA).setY(0.08);
      a.explosion(p, 0.6);
      a.comic(p, 'RUMMS!', 1.4, true);
      a.wackeln = 0.09;
      ton.ramm(3);
    },
    nah(F) { // Lage des gestauchten Gegners an der Bande und seine dem Spieler zugewandte Seite
      const p = F.platt, sz = 1 - 0.88 * p, sq = 1 + 0.25 * p;
      const mitte = F.wandPkt.clone().addScaledVector(F.w, -F.gB * sz).setY(-F.bbG.min.y * sq);
      return { sz, sq, mitte, nah: mitte.clone().addScaledVector(F.w, -F.gA * sz) };
    },
    lauf(a, F, ph, k, pt, dt) {
      const ge = a.gegner;
      if (ph === 'vor') { a.fS(F, 0); a.fG(F, F.E0, F.qG); return; }
      if (ph === 'pack') {
        const s = F.schubWeg * k * k;
        a.fS(F, s);
        a.fG(F, F.E0.clone().addScaledVector(F.w, s), F.qG);
        if (Math.random() < 0.6) a.funkenSchauer(F.P.clone().addScaledVector(F.w, s + F.fS).setY(0.02), 2, 1.5);
        return;
      }
      if (ph === 'arbeit') F.platt += (Math.min(1, F.takte / 9 + 0.2 * k) - F.platt) * Math.min(1, dt * 12);
      const L = this.nah(F);
      ge.root.scale.set(L.sq, L.sq, L.sz);
      const kontakt = L.nah.clone().sub(F.P).dot(F.w) - F.fS - 0.01;
      if (ph === 'arbeit') {
        a.fG(F, L.mitte.add(zitter(0.002 * F.kraft)), F.qG);
        a.fS(F, kontakt - 0.2 * Math.sin(Math.PI * (F.arbeit % 1)));
        return;
      }
      a.fS(F, kontakt - 0.5 * weich(pt / 0.5));
      const kf = clamp((pt - 0.65) / 0.45, 0, 1), dreh = new Q().setFromAxisAngle(F.q, kf * kf * Math.PI / 2);
      const fuss = L.nah.clone().setY(0);
      a.fG(F, fuss.clone().add(L.mitte.clone().sub(fuss).applyQuaternion(dreh)), dreh.multiply(F.qG));
      if (kf >= 1 && !F.klatsch) {
        F.klatsch = true;
        const p = fuss.clone().addScaledVector(F.w, -0.12).setY(0.03);
        a.comic(p, 'KLATSCH!', 1.5, true);
        a.welle(p, 1.2);
        for (let i = 0; i < 8; i++) a.qualm(p.clone().add(zitter(0.25)), '#6b6660', 0.45);
        a.splitter(p, 20 + Math.round(20 * F.ok), 2.5, null, { farbe: F.farbe });
        a.funkenSchauer(p, 30, 3);
        a.wackeln = 0.08;
        ton.ramm(3);
        F.ort = p.clone().setY(0);
      }
    },
    takt(a, F) {
      const L = this.nah(F);
      a.fTakt(F, L.nah.clone().setY(0.07));
      a.fAbriss(F, F.jeTakt, (r) => r.multiplyScalar(1.8).add(hoch(1.6)));
    },
    kam(a, F, ph, k) {
      if (ph === 'pack') { const s = F.schubWeg * k * k; return { pos: F.P.clone().addScaledVector(F.w, s + F.d0 * 0.5).addScaledVector(F.q, 1.0).add(hoch(0.38)), ziel: F.P.clone().addScaledVector(F.w, s + F.d0 * 0.5).add(hoch(0.06)) }; }
      const m = F.Ew.clone().addScaledVector(F.w, -F.d0 * 0.5);
      return { pos: m.clone().addScaledVector(F.q, ph === 'schluss' ? 0.9 : 0.7).addScaledVector(F.w, -0.3).add(hoch(ph === 'schluss' ? 0.45 : 0.3)), ziel: m.clone().add(hoch(0.07)) };
    },
  },
};

// cfg.A: halbe Arenagröße – wächst mit der Zahl der Bots, daher bei jedem Zugriff neu lesen
export function finisherMixin(cfg) {
  return {
    // ---------- Bausteine ----------
    fFuehre(bot, pos, quat) {
      bot.body.setNextKinematicTranslation(pos);
      bot.body.setNextKinematicRotation(quat);
    },
    // Der eigene Bot: entlang der Blickrichtung versetzt, auf Wunsch zitternd
    fS(F, versatz, beben = 0) {
      this.fFuehre(this.spieler, F.P.clone().addScaledVector(F.w, versatz).add(beben ? zitter(beben) : TMP.set(0, 0, 0)), F.qS);
    },
    fG(F, pos, quat) {
      if (!F.geWeg) this.fFuehre(this.gegner, pos, quat);
    },
    // Sofort versetzen; Gelenkarme wandern starr mit
    fVersetze(bot, pos, quat) {
      const alt = bot.pose(), dq = quat.clone().multiply(alt.quat.clone().invert());
      for (const X of bot.arme) {
        if (!X.body) continue;
        const t = X.body.translation(), r = X.body.rotation();
        X.body.setTranslation(new V(t.x, t.y, t.z).sub(alt.pos).applyQuaternion(dq).add(pos), true);
        X.body.setRotation(dq.clone().multiply(new Q(r.x, r.y, r.z, r.w)), true);
        X.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        X.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      }
      bot.body.setTranslation(pos, true);
      bot.body.setRotation(quat, true);
    },
    // Der Gegner verschwindet (sein Bild haben jetzt die Stücke übernommen)
    fWeg(F) {
      F.geWeg = true;
      this.gegner.root.visible = false;
      this.gegner.body.setNextKinematicTranslation({ x: 0, y: -4, z: 0 });
    },
    // Schnittebenen (Weltkoordinaten) auf den ganzen Gegner legen
    fClipRoot(F, ebenen) {
      this.gegner.root.traverse((o) => {
        if (!o.material) return;
        const kl = (m) => { const n = m.clone(); n.clippingPlanes = ebenen; n.clipShadows = true; if (n.side === THREE.FrontSide) n.side = THREE.DoubleSide; return n; };
        o.material = Array.isArray(o.material) ? o.material.map(kl) : kl(o.material);
      });
    },
    // Ein Stück: Abbild der Quelle, beschnitten durch Ebenen, das frei fliegt oder von der Choreografie bewegt wird
    fStueck(quelle, { ebenen = [], mitte = null, v = new V(), w = new V(), frei = true, beiWand = null, bodenY = 0.03, gleiter = false, eigen = false, schwer = true } = {}) {
      quelle.updateWorldMatrix(true, true);
      const klon = eigen ? quelle : quelle.clone(true);
      klon.visible = true;
      if (!eigen) quelle.matrixWorld.decompose(klon.position, klon.quaternion, klon.scale);
      const g = new THREE.Group();
      g.position.copy(mitte || klon.position);
      this.szene.add(g);
      if (!eigen) this.szene.add(klon);
      g.updateMatrixWorld(true);
      klon.updateMatrixWorld(true);
      g.attach(klon);
      const inv = g.matrixWorld.clone().invert();
      const lokal = ebenen.map((e) => e.clone().applyMatrix4(inv));
      const welt = ebenen.map((e) => e.clone());
      if (welt.length) {
        const kl = (m) => { const n = m.clone(); n.clippingPlanes = welt; n.clipShadows = true; if (n.side === THREE.FrontSide) n.side = THREE.DoubleSide; return n; };
        klon.traverse((o) => { if (o.material) o.material = Array.isArray(o.material) ? o.material.map(kl) : kl(o.material); });
      }
      const st = { g, lokal, welt, v, w, frei, beiWand, bodenY, gleiter, schwer, ruhe: false, weg: false };
      this.fStuecke.push(st);
      return st;
    },
    // Ein Stück an einer Ebene in zwei teilen
    fTeile(st, e, schub) {
      const klon = st.g.children[0];
      const neu = [1, -1].map((sg) => this.fStueck(klon, {
        ebenen: [...st.welt.map((x) => x.clone()), sg > 0 ? e.clone() : e.clone().negate()],
        mitte: st.g.position.clone().addScaledVector(e.normal, sg * 0.03),
        v: st.v.clone().addScaledVector(e.normal, sg * schub).add(hoch(1.4)), w: st.w.clone().add(new V(z() * 6, z() * 6, z() * 6)), bodenY: st.bodenY,
      }));
      this.fEntferne(st);
      return neu;
    },
    // Schnittebenen eines Stücks sofort an seine Lage anpassen (sonst erst im nächsten Bild)
    fSync(st) {
      st.g.updateWorldMatrix(true, false);
      st.welt.forEach((e, i) => e.copy(st.lokal[i]).applyMatrix4(st.g.matrixWorld));
    },
    fEntferne(st) {
      st.weg = true;
      st.g.removeFromParent();
      if (st.welt.length) st.g.traverse((o) => { if (o.material) for (const m of [].concat(o.material)) m.dispose(); });
    },
    finisherStuecke(dt) {
      this.fHaufen?.schritt(dt, this);
      if (!this.fStuecke?.length) return;
      for (const st of this.fStuecke) {
        if (st.weg) continue;
        const g = st.g;
        if (st.frei && !st.ruhe) {
          if (st.schwer) st.v.y -= G * dt;
          g.position.addScaledVector(st.v, dt);
          const wl = st.w.length();
          if (wl > 0.01) g.rotateOnWorldAxis(TMP.copy(st.w).divideScalar(wl), wl * dt);
          if (g.position.y < st.bodenY) {
            g.position.y = st.bodenY;
            if (st.v.y < -0.6) {
              st.v.y *= -0.32; st.v.x *= 0.75; st.v.z *= 0.75;
              st.w.multiplyScalar(st.gleiter ? 0.9 : 0.55);
              this.funkenSchauer(g.position, 6, 1.5);
            } else {
              st.v.y = 0;
              const r = Math.max(0, 1 - (st.gleiter ? 0.4 : 4) * dt);
              st.v.x *= r; st.v.z *= r;
              st.w.multiplyScalar(Math.max(0, 1 - (st.gleiter ? 0.3 : 5) * dt));
              if (st.v.lengthSq() < 0.0004 && st.w.lengthSq() < 0.01) st.ruhe = true;
            }
          }
          if (g.position.y < 0.7) {
            const rand = cfg.A - 0.08;
            if (Math.abs(g.position.x) > rand || Math.abs(g.position.z) > rand) {
              if (st.beiWand) { const f = st.beiWand; st.beiWand = null; f(st); continue; }
              if (Math.abs(g.position.x) > rand) { g.position.x = Math.sign(g.position.x) * rand; st.v.x *= -0.4; }
              if (Math.abs(g.position.z) > rand) { g.position.z = Math.sign(g.position.z) * rand; st.v.z *= -0.4; }
            }
          }
        }
        if (st.welt.length) this.fSync(st);
      }
      if (this.fStuecke.some((st) => st.weg)) this.fStuecke = this.fStuecke.filter((st) => !st.weg);
    },
    finisherAufraeumen() {
      for (const st of this.fStuecke || []) st.g.removeFromParent();
      this.fStuecke = [];
      this.fHaufen?.weg();
      this.fHaufen = null;
      // Was ein Ablauf an der Szene verstellt hat (Himmel, Sägearm, Gaszylinder), wieder zurücknehmen
      for (const f of this.fDanach || []) f();
      this.fDanach = [];
    },
    // Die nächsten Teile vom Gegner reißen und wegwerfen
    fAbriss(F, anzahl, richtung) {
      const ge = this.gegner, mitte = ge.pose().pos;
      for (let n = 0; n < anzahl && F.teile.length > F.rest;) {
        const rt = F.teile.shift();
        if (!rt.alive) continue;
        const ort = ge.teilWelt(rt);
        const raus = ort.clone().sub(mitte).setY(0);
        if (raus.lengthSq() < 1e-6) raus.set(z(), 0, z());
        ge.zerstoere(rt, richtung(raus.normalize(), ort), 'zerstoert', false);
        this.funkenSchauer(ort, 8, 2.5);
        this.splitter(ort, 2, 2, null, { farbe: F.farbe });
        n++;
      }
    },
    // Ein Arbeitstakt: Funken, Splitter, Lautwort, Kommentar, Waffe pulst
    fTakt(F, ort) {
      const k = F.kraft;
      this.funkenSchauer(ort, Math.round(10 + 14 * k), 2.4 + 1.5 * k);
      this.splitter(ort, Math.round(3 + 6 * k), 2 + k, null, { farbe: F.farbe });
      if (Math.random() < 0.5) this.qualm(ort, '#3a3633', 0.4);
      this.comic(ort, F.def.worte[F.takte % F.def.worte.length], 0.7 + 0.5 * k, true);
      F.puls = 1;
      this.wackeln = Math.max(this.wackeln, 0.015 + 0.03 * k);
      const licht = this.blitze[0];
      licht.position.copy(ort).setY(ort.y + 0.06);
      licht.intensity = Math.max(licht.intensity, 1.5 + 1.5 * k);
      if (F.takte % 2) ton.zerstoert(); else ton.treffer(6, 'wucht');
      this.rumble(120, 0.5 + 0.5 * k, 0.5);
    },

    // ---------- Ablauf ----------
    finisherStart() {
      const ge = this.gegner, sp = this.spieler, R = this.R;
      const pw = sp.zonenInfo.profil.waffe || {};
      const wRt = sp.waffen.find((W) => W.zone === 'waffe' && W.rt.alive)?.rt || sp.arme.find((x) => !x.heck && x.rt.alive)?.rt || null;
      const typ = FINISHER[pw.typ] && wRt ? pw.typ : 'keine'; // ohne heile Waffe wird geschoben
      const S = clamp(pw.stufe || 1, 1, 5);
      const def = FINISHER[typ], akt = def.akt, C = CHOREO[akt];
      this.finisherAufraeumen();
      this.fDanach = [];
      // Bühne: Schnitt auf die Waffe, dabei werden beide Bots frei in der Arena aufgestellt
      const p0 = sp.pose().pos;
      const P = new V(clamp(p0.x, -0.8, 0.8), sp.startPos.y, clamp(p0.z, -0.8, 0.8));
      let w = new V(-P.x, 0, -P.z);
      if (w.length() < 0.3) w = new V(0, 0, -1).applyQuaternion(sp.pose().quat).setY(0);
      if (akt === 'walze') w = new V(0, 0, P.z > 0 ? -1 : 1);
      if (w.lengthSq() < 1e-6) w.set(0, 0, -1);
      w.normalize();
      const q = new V(-w.z, 0, w.x);
      const qS = qY(Math.atan2(-w.x, -w.z));
      const bbS = kasten(sp.root), bbG = kasten(ge.root);
      const art = C.ausrichtung || 'zu';
      const qG = qY(Math.atan2(w.x, w.z) + (art === 'quer' ? Math.PI / 2 : art === 'weg' ? Math.PI : 0));
      const halbB = Math.max(-bbG.min.x, bbG.max.x);
      const gA = art === 'quer' ? halbB : art === 'weg' ? bbG.max.z : -bbG.min.z; // Ausdehnung zum Spieler hin
      const gB = art === 'quer' ? halbB : art === 'weg' ? -bbG.min.z : bbG.max.z; // … und von ihm weg
      const fS = -bbS.min.z;
      let d0 = fS + gA + 0.015;
      const arm = sp.arme.find((x) => !x.heck && x.rt.alive && x.body);
      if (arm && (akt === 'schlag' || akt === 'quetsch')) {
        const t = arm.body.translation();
        const gelenk = new V(t.x, 0, t.z).sub(new V(p0.x, 0, p0.z)).dot(new V(0, 0, -1).applyQuaternion(sp.pose().quat));
        d0 = Math.max(0.1, gelenk + (arm.rt.part.dims.laenge || 80) / 1000 * (akt === 'schlag' ? 0.85 : 0.6));
      }
      if (akt === 'raus') d0 = fS + gA * 0.25;
      if (akt === 'hoch') d0 = fS + gA - 0.02;
      if (akt === 'bande') d0 = fS + gA - 0.04;
      const E0 = P.clone().addScaledVector(w, d0).setY(ge.startPos.y);
      let farbe = null;
      ge.root.traverse((o) => {
        if (farbe || !o.isMesh || o.userData.kontur || !o.material?.color) return;
        const hsl = o.material.color.getHSL({});
        if (hsl.s > 0.25 && hsl.l > 0.2 && hsl.l < 0.8) farbe = o.material.color.clone();
      });
      for (const b of [sp, ge]) {
        b.body.setBodyType(R.RigidBodyType.KinematicPositionBased, true);
        b.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        b.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      }
      this.fVersetze(sp, P, qS);
      this.fVersetze(ge, E0, qG);
      for (const t of ge.teile) for (const c of t.colliders || []) c.setSensor(true); // die Puppe stößt nichts mehr weg
      const teile = ge.teile.filter((t) => t.alive && t.art !== 'arm');
      if (C.sort) teile.sort(C.sort); else teile.sort(() => Math.random() - 0.5);
      const wandWeg = cfg.A - P.dot(w) - gB - d0; // so weit kann der Spieler schieben, bis der Gegner an der Bande steht
      const hoeheG = E0.y + bbG.max.y;
      this.finisher = {
        scharf: true, laeuft: true, t: 0, typ, stufe: S, def, akt, name: def.name, wRt,
        phase: 'vor', p0: 0, k: 0, TA: 3.4 + 0.3 * S, packDauer: C.pack || 0.9,
        P, w, q, qS, qG, E0, d0, bbS, bbG, gA, gB, fS, bS: Math.max(-bbS.min.x, bbS.max.x), bG: art === 'quer' ? (bbG.max.z - bbG.min.z) / 2 : halbB,
        hS: bbS.max.z, topS: P.y + bbS.max.y, hoeheG, maxTief: hoeheG * 0.55, A: cfg.A, radG: Math.max(gA, gB, halbB), zahl: 0, farbe: farbe || new THREE.Color('#9aa0a8'),
        schubWeg: Math.max(0, wandWeg), Ew: E0.clone().addScaledVector(w, Math.max(0, wandWeg)), wandPkt: E0.clone().addScaledVector(w, Math.max(0, wandWeg) + gB),
        richtung: w, quer: q, ort: E0.clone().setY(0), kam: new V(), kamZiel: new V(), kamModus: null,
        teile, jeTakt: Math.max(1, Math.ceil(teile.length * 0.09)), rest: Math.ceil(teile.length * 0.4),
        kraft: 0, summe: 0, ok: 0, druecke: 0, arbeit: 0, takte: 0, puls: 0, verz: [],
        platt: 0, tief: 0, tiefIst: 0, stauch: 1, schnitte: 0, tellerIst: 0, tellerSoll: 0, kipp: new Q(), dreh: 0, drehV: 0, flugY: 0, lupeBis: 0, armBis: 0, armHalten: false, geWeg: false,
      };
      this.zeitlupeFokus = ge;
      ge.aussetzerBis = Infinity;
      if (this.decke) { this.world.removeCollider(this.decke, true); this.decke = null; }
      const roem = ['', 'I', 'II', 'III', 'IV', 'V'][S];
      const waffenName = typ === 'keine' ? 'Der blanke Bug' : SLOTS.waffe.optionen[`${typ}${S}`]?.name || '';
      this.kinoBox.replaceChildren(
        el('div', { class: 'kino-balken oben' }), el('div', { class: 'kino-balken unten' }),
        el('div', { class: 'kino-titel' }, el('small', {}, `Kino-Finish · ${typ === 'keine' ? 'Ohne Waffe' : waffenName}`), el('b', {}, def.name)),
        el('div', { class: 'kino-waffe' }, el('small', {}, `Waffe scharf · Stufe ${roem}`), el('b', {}, waffenName)),
        el('div', { class: 'kino-mash versteckt' },
          el('div', { class: 'km-taste' }, el('kbd', {}, this.eingabe === 'pad' ? '✕' : 'Leertaste'), el('span', {}, 'hämmern!')),
          el('div', { class: 'km-balken' }, el('i', {})),
          el('div', { class: 'km-wert' }, el('small', {}, 'Overkill'), el('b', {}, '100 %'))),
        el('div', { class: 'kino-skip' }, el('kbd', {}, this.eingabe === 'pad' ? '○' : 'Esc'), ' überspringen'),
        el('div', { class: 'kino-hitze' }));
      this.kinoBox.className = `kino stufe-${S} akt-${akt} vorspann`;
      this.wackeln = 0.04;
      ton.zaehlen(true);
      this.rumble(400, 0.8, 0.8);
      this.meldung(`FINISHER „${def.name}“! ${ge.name} wird zerlegt`, 'spieler');
      kommentar.melde('finisher', { f: def.name, ge });
    },

    // Leertaste oder ✕: treibt die Kraft hoch
    finisherDruck() {
      const F = this.finisher;
      if (!F?.laeuft || !['vor', 'pack', 'arbeit'].includes(F.phase)) return false;
      F.kraft = Math.min(1, F.kraft + 0.2);
      F.druecke++;
      const k = this.kinoBox.querySelector('.km-taste kbd');
      if (k) { k.classList.remove('gedrueckt'); void k.offsetWidth; k.classList.add('gedrueckt'); }
      try { ton.schlag(160 + 500 * F.kraft, 80, 0.05, 0.1); } catch { /* Ton noch nicht gestartet */ }
      this.rumble(40, 0.2, 0.5 * F.kraft);
      return true;
    },

    // Esc oder ○: Die Inszenierung abkürzen – der Gegner fällt sofort auseinander, gewertet wird, was bis dahin gehämmert wurde
    finisherUeberspringen() {
      const F = this.finisher;
      if (!F?.laeuft) return false;
      F.laeuft = false; // Kino-Schritt und -Kamera halten an, die normale Kamera übernimmt
      F.rest = 0;
      if (!F.geWeg) this.fAbriss(F, F.teile.length, (r) => r.multiplyScalar(0.6).add(new V(0, 0.4, 0)));
      this.finisherEnde(F);
      // Abgebrochen heißt abgebrochen: Halle, Nachhall und Kommentar verstummen sofort (danach spricht etwa Hilde)
      ton.ruhe({ effekte: true });
      kommentar.still();
      return true;
    },

    finisherProzent(F) {
      return Math.round((100 + (100 + 160 * F.stufe) * F.ok) / 5) * 5;
    },

    finisherPhase(F, name) {
      const C = CHOREO[F.akt], ge = this.gegner;
      F.phase = name;
      F.p0 = F.t;
      const mash = this.kinoBox.querySelector('.kino-mash');
      if (name === 'pack') {
        this.kinoBox.classList.remove('vorspann');
        mash.classList.remove('versteckt');
        // Zuerst fliegt die Waffe des Gegners weg
        for (const X of ge.arme) if (X.rt.alive) ge.zerstoere(X.rt, F.w.clone().add(F.q.clone().multiplyScalar(z() * 2)), 'zerstoert', false);
      }
      if (name === 'schluss') {
        mash.classList.add('fest');
        F.armHalten = false;
        F.schlussDauer = typeof C.schluss === 'function' ? 0 : C.schluss;
      }
      C[`${name}Start`]?.(this, F);
      if (name === 'schluss' && typeof C.schluss === 'function') F.schlussDauer = C.schluss(F);
      if (name === 'ab') {
        if (F.folge && !F.folge.weg) F.ort = F.folge.g.position.clone().setY(0);
        this.kinoBox.classList.add('abspann');
        // Das letzte Wort haben die beiden am Mikro: ein zufälliger von zehn Dialogen je Finisher (src/saetze.js)
        kommentar.melde(`finisher_${F.typ}`);
        ton.ramm(2);
      }
    },

    // Läuft in Echtzeit; gibt den Zeitfaktor für Trümmer und Funken zurück
    finisherSchritt(echt) {
      const F = this.finisher, C = CHOREO[F.akt];
      F.t += echt;
      this.zeitlupe = 1;
      let pt = F.t - F.p0;
      const dauer = { vor: VOR, pack: F.packDauer, arbeit: F.TA, schluss: F.schlussDauer, ab: AB }[F.phase];
      // Der Abspann wartet, bis der Schluss-Satz gesprochen ist (höchstens 4 s), damit niemand ins Ergebnis hineinredet
      const redet = F.phase === 'ab' && kommentar.sprichtGerade?.art?.startsWith('finisher_') && pt < 4;
      if (pt >= dauer && !redet && (F.phase !== 'arbeit' || !C.bereit || C.bereit(F)) && (F.phase !== 'schluss' || !C.schlussFertig || C.schlussFertig(F))) {
        if (F.phase === 'ab') return this.finisherEnde(F);
        this.finisherPhase(F, { vor: 'pack', pack: 'arbeit', arbeit: 'schluss', schluss: 'ab' }[F.phase]);
        pt = 0;
      }
      const ph = F.phase;
      F.k = clamp(pt / ({ vor: VOR, pack: F.packDauer, arbeit: F.TA, schluss: F.schlussDauer || 1, ab: AB }[ph]), 0, 1);
      // Kraft klingt ab, wenn niemand hämmert; in der Arbeitsphase zählt sie in den Overkill und treibt die Takte
      F.kraft = Math.max(0, F.kraft - F.kraft * 1.6 * echt - 0.03 * echt); // rund 4 Anschläge je Sekunde halten die halbe, 8 die volle Kraft
      if (ph === 'arbeit') {
        F.summe += F.kraft * echt;
        F.ok = clamp(F.summe / (F.TA * 0.75), 0, 1);
        F.arbeit += echt * (0.8 + 1.5 * F.kraft);
        while (F.takte < Math.floor(F.arbeit) && !C.bereit) C.takt(this, F, F.takte++);
      }
      for (const v of F.verz) if (v.t !== null && F.t >= v.t) { v.t = null; v.fn(); }
      if (ph !== 'ab') C.lauf(this, F, ph, F.k, pt, echt);
      else this.fS(F, F.sAb ?? 0);
      if (ph === 'arbeit' || ph === 'schluss') F.sAb = this.spieler.pose().pos.clone().sub(F.P).dot(F.w);
      if (F.geWeg) this.gegner.body.setNextKinematicTranslation({ x: 0, y: -4, z: 0 });
      this.finisherWaffe(F, echt);
      // Anzeige
      const mash = this.kinoBox.querySelector('.kino-mash');
      if (mash && ph !== 'ab' && (ph !== 'schluss' || C.wert)) {
        mash.querySelector('.km-balken i').style.width = `${Math.round(F.kraft * 100)}%`;
        // Jede Waffe zeigt ihre eigene Größe: Drehzahl, Druck, Stücke …
        const [titel, wert] = C.wert ? C.wert(F, ph, pt) : ['Overkill', `${this.finisherProzent(F)} %`];
        mash.querySelector('.km-wert small').textContent = titel;
        mash.querySelector('.km-wert b').textContent = wert;
        mash.classList.toggle('heiss', F.kraft > 0.6);
      }
      if (ph === 'vor') return 0.5;
      return F.t < F.lupeBis ? 0.3 : 1;
    },

    finisherEnde(F) {
      const ge = this.gegner, sp = this.spieler, R = this.R;
      this.zeitlupe = 0;
      this.kinoBox.className = 'kino versteckt';
      this.kinoBox.removeAttribute('style');
      F.wRt?.obj.scale.setScalar(1);
      for (const f of this.fDanach || []) f();
      this.fDanach = [];
      // Was vom Gegner noch als „heil“ gilt, ist es jetzt nicht mehr
      for (const t of ge.teile) {
        if (!t.alive) continue;
        t.alive = false;
        t.hp = 0;
        if (!t.deko) ge.statistik.verloren.push(t.info.name);
      }
      sp.body.setBodyType(R.RigidBodyType.Dynamic, true);
      const pct = this.finisherProzent(F);
      this.beenden({ sieger: sp, verlierer: ge, grund: `wurde per Kino-Finish „${F.name}“ zerlegt – Overkill ${pct} %`, art: 'Finisher', overkill: pct, ballern: F.ok >= 0.9 });
    },

    finisherWaffenOrt(F) {
      const sp = this.spieler;
      if (F.wRt?.alive) return sp.teilWelt(F.wRt);
      const p = sp.pose().pos;
      return p.clone().addScaledVector(F.w, F.fS).setY(Math.max(0.04, p.y));
    },

    // Die Waffe ist der Star: Sie dreht über Anschlag, sprüht Funken und wächst mit jedem Tastendruck
    finisherWaffe(F, echt) {
      const sp = this.spieler, nah = F.phase === 'vor', arbeitet = F.phase === 'pack' || F.phase === 'arbeit';
      const ort = this.finisherWaffenOrt(F);
      // Crusher: In der Makroaufnahme stören Wachsen, Funken und Licht nur
      if (F.akt === 'quetsch' && !nah) { F.wRt?.obj.scale.setScalar(1); return; }
      for (const W of sp.waffen) if (W.rt.alive) W.omega = Math.max(W.omega, W.omegaFrei * 1.15);
      F.puls = Math.max(0, F.puls - echt * 3.5);
      F.gross = (F.gross ?? 1) + ((nah || arbeitet ? 1.08 + 0.3 * F.kraft : 1) - (F.gross ?? 1)) * Math.min(1, echt * 8);
      if (F.wRt?.alive) F.wRt.obj.scale.setScalar(F.gross + 0.15 * F.puls);
      if (nah ? Math.random() < 0.4 : arbeitet && Math.random() < 0.2 + 0.6 * F.kraft) this.funkenSchauer(ort, 1, nah ? 1.1 : 1.6);
      if (nah && Math.random() < 0.2) this.glut(ort);
      if (nah || arbeitet) {
        const licht = this.blitze[1];
        licht.position.copy(ort).setY(ort.y + 0.05);
        licht.intensity = Math.max(licht.intensity, 0.8 + Math.random() * 0.6 + 1.5 * F.puls + F.kraft);
      }
      if (nah) this.wackeln = Math.max(this.wackeln, 0.004 + 0.006 * F.k);
    },

    // Kamera: Großaufnahme der Waffe, dann die Einstellung der Choreografie, am Ende senkrecht über dem Trümmerfeld
    finisherKamera(dt) {
      const F = this.finisher, C = CHOREO[F.akt], pt = F.t - F.p0;
      let bild;
      if (F.phase === 'vor') {
        const wo = this.finisherWaffenOrt(F), k = F.k, a = 0.25 + k * 0.75, r = 0.52 - 0.12 * k;
        bild = { pos: wo.clone().addScaledVector(F.q, Math.cos(a) * r).addScaledVector(F.w, -Math.sin(a) * r).setY(Math.max(0.05, wo.y + 0.1 - 0.03 * k)), ziel: wo.clone().addScaledVector(F.w, 0.03) };
      } else if (F.phase === 'ab') {
        bild = { pos: F.ort.clone().setY((F.abHoehe || 1.3) + pt * 0.35).add(new V(0, 0, 0.02)), ziel: F.ort.clone().setY(0) };
      } else bild = C.kam(this, F, F.phase, F.k, pt);
      const modus = `${F.phase === 'pack' ? 'arbeit' : F.phase}${bild.schnitt || ''}`;
      if (F.kamModus !== modus || bild.hart) { F.kam.copy(bild.pos); F.kamZiel.copy(bild.ziel); F.kamModus = modus; }
      else { F.kam.lerp(bild.pos, Math.min(1, dt * 4)); F.kamZiel.lerp(bild.ziel, Math.min(1, dt * 7)); }
      this.kamera.position.copy(F.kam);
      if (this.wackeln > 0) {
        this.kamera.position.add(new V(z(), z(), z()).multiplyScalar(this.wackeln));
        this.wackeln = Math.max(0, this.wackeln - dt * 0.15);
      }
      this.kamera.lookAt(F.kamZiel);
    },
  };
}
