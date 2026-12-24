// Zeichnet, was die Simulation rechnet: Gegner in Gruppen, Türme, Held, Geschosse, Blitze, Funken.
import * as THREE from '../three.module.min.js';
import { GEGNER, ARTEN, LINIEN } from './daten.js';
import { wesenModell, heldFigur, turmFigur, FIGUR, MATT, GLUT, ZEIT, Bau } from './figuren.js';
import { hoehe, TAL } from './welt.js';
const GROSS = 1.3; // die feinen Glieder brauchen etwas Größe, um auf dem Feld zu lesen

const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), F = new THREE.Color();
const EINS = new THREE.Vector3(1, 1, 1), VOR = new THREE.Vector3(0, 0, 1);
const farben = new Map();
const farbe = (h) => { if (!farben.has(h)) farben.set(h, new THREE.Color(h)); return farben.get(h); };
const wuerfel = (a, b) => a + Math.random() * (b - a);
const winkelZu = (a, b, f) => { let d = (b - a) % 6.28319; if (d > Math.PI) d -= 6.28319; if (d < -Math.PI) d += 6.28319; return a + d * Math.min(1, f); };
const MAXG = 180;
const LEER = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)).setAttribute('color', new THREE.BufferAttribute(new Float32Array(9), 3)).setAttribute('normal', new THREE.BufferAttribute(new Float32Array(9), 3));

// ---------- Funken: ein einziges Netz aus kleinen, weichen Scheiben ----------
class Funken {
  constructor(szene, max = 2600) {
    this.max = max; this.liste = []; this.n = 0;
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.ort = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.farbe = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4);
    this.ort.usage = this.farbe.usage = THREE.DynamicDrawUsage;
    g.setAttribute('ort', this.ort); g.setAttribute('ton', this.farbe); this.geo = g;
    const o = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec4 ort; attribute vec4 ton; varying vec2 u; varying vec4 f; void main(){ u=position.xy; f=ton; vec4 p=viewMatrix*vec4(ort.xyz,1.); p.xy+=position.xy*ort.w; gl_Position=projectionMatrix*p; }',
      // ton.a = Deckkraft: 0 leuchtet nur (addiert), 1 deckt wie Rauch
      fragmentShader: 'varying vec2 u; varying vec4 f; void main(){ float r=dot(u,u); if(r>1.) discard; float a=(1.-r)*(1.-r); gl_FragColor=vec4(f.rgb*a*(1.+(1.-f.a)*.8), f.a*a);\n#include <colorspace_fragment>\n}',
    }));
    o.frustumCulled = false; o.renderOrder = 5; szene.add(o);
  }
  setze(x, y, z, g, c, staerke, deck = 0) {
    if (this.n >= this.max) return;
    const i = this.n++ * 4, o = this.ort.array, f = this.farbe.array;
    o[i] = x; o[i + 1] = y; o[i + 2] = z; o[i + 3] = g; f[i] = c.r * staerke; f[i + 1] = c.g * staerke; f[i + 2] = c.b * staerke; f[i + 3] = deck * staerke;
  }
  neu(p) { if (this.liste.length < this.max - 500) this.liste.push({ tief: p.fall ? hoehe(p.x, p.z) : 0, vx: 0, vy: 0, vz: 0, fall: 0, alter: 0, dauer: 0.5, g: 0.12, waechst: 0, staerke: 1, deck: 0, ...p }); }
  schritt(dt) {
    let j = 0;
    for (const p of this.liste) {
      p.alter += dt; if (p.alter >= p.dauer) continue;
      p.vy -= p.fall * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.fall > 0 && p.y < p.tief + 0.04) { p.y = p.tief + 0.04; p.vy *= -0.3; p.vx *= 0.6; p.vz *= 0.6; }
      const r = 1 - p.alter / p.dauer;
      this.setze(p.x, p.y, p.z, p.g + p.waechst * p.alter, p.c, p.staerke * r, p.deck);
      this.liste[j++] = p;
    }
    this.liste.length = j;
  }
  zeige() { this.geo.instanceCount = this.n; this.ort.needsUpdate = this.farbe.needsUpdate = true; this.n = 0; }
}

export class Darsteller {
  constructor(szene, welt, kamera) {
    this.szene = szene; this.welt = welt; this.kamera = kamera; this.zeit = 0;
    this.funken = new Funken(szene);
    this.gruppen = {};
    this.zustand = new Map(); this.leichen = []; this.blitze = []; this.strahlen = new Map(); this.ringe = []; this.wolken = [];
    const inst = (geo, mat, n, schatten) => { const o = new THREE.InstancedMesh(geo, mat, n); o.count = 0; o.castShadow = !!schatten; o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); szene.add(o); return o; };
    this.inst = inst;
    const leucht = () => new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    this.striche = inst(new THREE.BoxGeometry(1, 1, 1), leucht(), 700); this.striche.setColorAt(0, F.set('#fff'));
    // Brandflecken am Boden und drei Lichtblitze für Einschläge
    this.flecken = inst(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0a0806', transparent: true, opacity: 0.32, depthWrite: false }), 40); this.spuren = [];
    this.lichter = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffb060', 0, 11, 1.6); szene.add(l); return l; }); this.lichtNr = 0; this.helle = 0;
    this.pfeile = inst(new Bau().rohr(0.03, 0.03, 0.62, '#8a6238', 0, 0, 0, Math.PI / 2).spitze(0.07, 0.16, '#e8eef8', 0, 0, 0.36, Math.PI / 2).kasten(0.13, 0.02, 0.14, '#e8dfc8', 0, 0, -0.28).kasten(0.02, 0.13, 0.14, '#e8dfc8', 0, 0, -0.28).fertig(), MATT, 220);
    this.kugeln = inst(new THREE.IcosahedronGeometry(0.17, 1), new THREE.MeshBasicMaterial(), 120); this.kugeln.setColorAt(0, F.set('#fff'));
    this.bombe = inst(new Bau().kugel(0.3, '#5c7a45', [0, 0, 0], [1, 1, 1.8]).ring(0.3, 0.05, '#f2cf3a', 0, 0, 0).kasten(0.6, 0.05, 0.3, '#48603a', 0, 0, -0.5).kasten(0.05, 0.6, 0.3, '#48603a', 0, 0, -0.5).fertig(), MATT, 20, true);
    const balken = (h) => { const o = inst(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ depthTest: false, transparent: true }), MAXG); o.renderOrder = h; return o; };
    this.balkenH = balken(6); this.balken = balken(7); this.balken.setColorAt(0, F.set('#fff'));
    this.schatten = inst(new THREE.CircleGeometry(0.3, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#10160f', transparent: true, opacity: 0.3, depthWrite: false }), MAXG);
    this.tuerme = welt.zeichen.map(() => null);
    this.held = null;
    const kreis = (r, d, c, o) => { const k = new THREE.Mesh(new THREE.RingGeometry(r - d, r, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, depthTest: r !== 1 })); k.visible = false; k.renderOrder = 3; szene.add(k); return k; };
    this.weite = kreis(1, 0.02, '#f4e3b0', 0.95); this.weiteFlaeche = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#f4e3b0', transparent: true, opacity: 0.1, depthWrite: false, depthTest: false })); this.weiteFlaeche.visible = false; this.weiteFlaeche.position.y = 0.05; szene.add(this.weiteFlaeche);
    this.wahl = kreis(1.02, 0.1, '#ffffff', 0.95); this.wahl.position.y = 0.1;
    this.gehziel = kreis(0.4, 0.08, '#f4e3b0', 0.9); this.gehziel.position.y = 0.08;
    this.heldkreis = kreis(0.5, 0.06, '#ffd86a', 0.9); this.heldkreis.position.y = 0.07;
  }

  get plaetze() { return this.welt.karte.plaetze; }
  setzeWelt(welt) { this.leere(); this.welt = welt; this.tuerme = welt.zeichen.map(() => null); }
  leere() {
    this.zustand.clear(); this.leichen = []; this.blitze = []; this.strahlen.clear(); this.wolken = []; this.funken.liste = []; this.spuren = []; this.helle = 0;
    for (const r of this.ringe) this.szene.remove(r.o); this.ringe = [];
    this.tuerme.forEach((t, i) => { if (t) this.szene.remove(t.f); this.tuerme[i] = null;  const z = this.welt.zeichen[i]; z.scale.setScalar(1); z.material.color.set(this.welt.thema.kristall); });
    if (this.held) { this.szene.remove(this.held.f); this.held = null; }
  }

  gruppe(art) {
    if (!this.gruppen[art]) {
      const m = wesenModell(art), n = GEGNER[art].boss ? 8 : MAXG;
      const g = { m, r: this.inst(m.r, FIGUR, n, true), b: this.inst(m.b || LEER, FIGUR, n * 2, true), a: this.inst(m.a || LEER, FIGUR, n, true), g: this.inst(m.g || LEER, GLUT, n), b2: m.b2 ? this.inst(m.b2, FIGUR, n, true) : null, ag: m.ag ? this.inst(m.ag, GLUT, n) : null, max: n, i: 0 };
      if (g.b2) g.b2.setColorAt(0, F.set('#fff'));
      for (const k of ['r', 'b', 'a']) g[k].setColorAt(0, F.set('#fff'));
      this.gruppen[art] = g;
    }
    return this.gruppen[art];
  }
  setzeWesen(art, x, y, z, blick, gang, kipp, ton, gross = 1, schlag = 0) {
    const g = this.gruppe(art); if (g.i >= g.max) return;
    const i = g.i++, m = g.m, s = m.gross * gross * GROSS;
    M.compose(P.set(x, y, z), Q.setFromEuler(E.set(kipp, blick, 0, 'YXZ')), S.set(s, s, s));
    g.r.setMatrixAt(i, M); g.g.setMatrixAt(i, M); g.r.setColorAt(i, ton);
    for (const k of [0, 1]) {
      // Flügel schlagen um die Längsachse, Beine pendeln. Wo nötig, hat das zweite ein gespiegeltes Netz (b2).
      if (m.fluegel) E.set(0, 0, Math.sin(this.zeit * 9 + i) * (k ? -0.55 : 0.55));
      else E.set(Math.sin(gang + k * Math.PI) * (m.schwung || 0.7), 0, 0);
      M2.compose(P.set(k ? -m.beinX : m.beinX, m.beinY, 0), Q.setFromEuler(E), EINS).premultiply(M);
      const ziel = g.b2 ? (k ? g.b2 : g.b) : g.b, nr = g.b2 ? i : i * 2 + k; ziel.setMatrixAt(nr, M2); ziel.setColorAt(nr, ton);
    }
    M2.compose(P.set(...m.arm), Q.setFromEuler(E.set(Math.sin(gang) * 0.35 - schlag, 0, 0)), EINS).premultiply(M); g.a.setMatrixAt(i, M2); g.a.setColorAt(i, ton); g.ag?.setMatrixAt(i, M2);
  }

  // ---------- Leuchtende Striche ----------
  strich(a, b, dick, c, staerke = 1) {
    const o = this.striche; if (o.count >= 700) return;
    P.set(b.x - a.x, b.y - a.y, b.z - a.z); const l = P.length() || 0.01;
    Q.setFromUnitVectors(VOR, P.divideScalar(l)); M.compose(P.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), Q, S.set(dick, dick, l));
    o.setMatrixAt(o.count, M); o.setColorAt(o.count, F.copy(c).multiplyScalar(staerke)); o.count++;
  }
  blitz(a, b, c, dauer = 0.18, dick = 0.07) { this.blitze.push({ a, b, c, dauer, rest: dauer, dick }); }
  ring(x, z, r, c, dauer = 0.5, voll = 0.25) {
    if (this.ringe.length > 26) return;
    const o = new THREE.Group(), mat = (op) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending });
    o.add(new THREE.Mesh(this.ringGeo ??= new THREE.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2), mat(0.9)), new THREE.Mesh(this.scheibe ??= new THREE.CircleGeometry(0.9, 40).rotateX(-Math.PI / 2), mat(voll)));
    o.position.set(x, hoehe(x, z) + 0.12, z); o.scale.setScalar(0.01); this.szene.add(o); this.ringe.push({ o, r, dauer, alter: 0, voll });
  }
  spritze(x, y, z, c, n, tempo = 2.5, g = 0.1, mehr = {}) {
    const h = hoehe(x, z);
    for (let i = 0; i < n; i++) { const a = wuerfel(0, 6.283), v = wuerfel(0.3, 1) * tempo; this.funken.neu({ x, y: y + h, z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: wuerfel(0.3, 1.3) * tempo, fall: 7, c: farbe(c), g: g * wuerfel(0.6, 1.4), dauer: wuerfel(0.3, 0.7), ...mehr }); }
  }
  knall(x, z, r, c) {
    const h = hoehe(x, z);
    this.ring(x, z, r, c, 0.35, 0.35); this.funken.neu({ x, y: h + 0.5, z, c: farbe(c), g: r * 0.7, waechst: r * 2, dauer: 0.22, staerke: 1.5 });
    this.spritze(x, 0.3, z, c, Math.round(5 + r * 5), 1.8 + r * 1.2, 0.12);
    for (let i = 0; i < 3 + r * 2; i++) this.funken.neu({ x: x + wuerfel(-r, r) * 0.5, y: h + 0.3, z: z + wuerfel(-r, r) * 0.5, vy: wuerfel(0.5, 1.3), c: farbe('#3a3836'), g: 0.25 * r, waechst: 0.5, dauer: wuerfel(0.5, 1), staerke: 0.6, deck: 1 });
  }

  // ---------- Türme ----------
  muendung(platz) { const t = this.tuerme[platz]; return t ? { x: t.f.position.x, y: t.f.userData.m.muendung, z: t.f.position.z } : { x: this.plaetze[platz][0], y: 1.5, z: this.plaetze[platz][1] }; }
  tuermeAbgleichen(sp) {
    sp.tuerme.forEach((t, i) => {
      const d = this.tuerme[i], name = t ? t.linie + t.stufe + t.zweig : '';
      if ((d?.name || '') === name) return;
      if (d) this.szene.remove(d.f);
      const z = this.welt.zeichen[i];
      if (!t) { this.tuerme[i] = null; z.scale.setScalar(1); z.material.color.set(this.welt.thema.kristall); return; }
      const f = turmFigur(t.linie, t.stufe, t.zweig); f.position.set(this.plaetze[i][0], 0, this.plaetze[i][1]); this.szene.add(f);
      this.tuerme[i] = { name, f, wachs: 0, stoss: 0, blick: t.blick };
      z.material.color.set(ARTEN[LINIEN[t.linie].art].farbe); z.scale.setScalar(1.5);
    });
  }
  tuermeZeigen(sp, dt) {
    sp.tuerme.forEach((t, i) => {
      const d = this.tuerme[i]; if (!t || !d) return;
      const { kopf, m, krone } = d.f.userData;
      if (krone) { krone.rotation.y += dt * (0.7 + d.stoss * 3); krone.position.y = m.hoch * 0.8 + Math.sin(this.zeit * 1.6 + i) * 0.08; }
      if (t.schliff && Math.random() < dt * t.schliff * 1.4) this.funken.neu({ x: d.f.position.x + wuerfel(-0.8, 0.8), y: wuerfel(0.3, 2.2), z: d.f.position.z + wuerfel(-0.8, 0.8), vy: 0.7, c: farbe('#ffe9a0'), g: 0.06, dauer: 0.8 });
      d.wachs = Math.min(1, d.wachs + dt * 3.4); const w = d.wachs, fed = w >= 1 ? 1 : 1 + Math.sin(w * 9) * (1 - w) * 0.35 - (1 - w) * (1 - w) * 0.8;
      d.f.scale.set(1.0 * (2 - fed), fed, 2 - fed);
      d.stoss = Math.max(0, d.stoss - dt * 5);
      if (m.dreht) { d.blick = winkelZu(d.blick, t.blick, dt * 14); kopf.rotation.y = d.blick; kopf.position.x = -Math.sin(d.blick) * d.stoss * 0.14; kopf.position.z = -Math.cos(d.blick) * d.stoss * 0.14; }
      else if (m.kreist) kopf.rotation.y += dt * m.kreist * (1 + d.stoss * 5);
      if (m.laeutet) kopf.rotation.z = Math.sin(this.zeit * 13) * d.stoss * 0.5;
      if (!m.dreht && !m.laeutet) kopf.scale.setScalar(1 + d.stoss * 0.22);
      kopf.position.y = m.kopfY + (m.schwebt ? Math.sin(this.zeit * 2.2 + i) * m.schwebt : 0);
      const x = d.f.position.x, z = d.f.position.z, art = farbe(ARTEN[LINIEN[t.linie].art].farbe), fl = 0.8 + Math.sin(this.zeit * 9 + i * 2) * 0.12;
      if (t.linie !== 'bogen') this.funken.setze(x, m.kopfY + (m.laeutet ? -0.9 : 0.35), z, 0.62 + t.stufe * 0.1, art, 0.3 * fl + d.stoss * 0.4);
      if (t.linie === 'feuer' && t.stufe < 2 && Math.random() < dt * 9) this.funken.neu({ x: x + wuerfel(-0.15, 0.15), y: m.kopfY + 0.4, z: z + wuerfel(-0.15, 0.15), vy: wuerfel(0.8, 1.6), c: farbe('#ff8a2a'), g: 0.1, dauer: 0.6 });
      if (t.linie === 'chaos' && Math.random() < dt * 3) this.funken.neu({ x: x + wuerfel(-0.3, 0.3), y: m.kopfY + 0.2, z: z + wuerfel(-0.3, 0.3), vy: wuerfel(0.3, 0.8), c: farbe(t.zweig === 'fluch' ? '#d64bff' : '#9cff4a'), g: 0.08, dauer: 0.9, staerke: 0.8 });
      if (t.eile > 0 && Math.random() < dt * 14) this.funken.neu({ x: x + wuerfel(-0.6, 0.6), y: 0.2, z: z + wuerfel(-0.6, 0.6), vy: 2.4, c: farbe('#ffe07a'), g: 0.07, dauer: 0.7 });
    });
    const puls = 0.55 + Math.sin(this.zeit * 2.4) * 0.2;
    this.welt.zeichen.forEach((z, i) => { z.material.opacity = sp.tuerme[i] ? 0.85 : sp.phase === 'bauen' ? puls + 0.2 : puls * 0.75; });
  }

  // ---------- Ereignisse der Simulation ----------
  ereignis(e, sp) {
    const h = e.x === undefined ? 0 : hoehe(e.x, e.z), f = { neu: (p) => this.funken.neu({ ...p, y: p.y + (p.fest ? 0 : h) }) }, artF = (a) => ARTEN[a]?.farbe || '#ffffff';
    switch (e.was) {
      case 'gebaut': { const [x, z] = this.plaetze[e.platz]; this.ring(x, z, 1.3, '#ffe2a0', 0.5); this.spritze(x, 0.4, z, '#ffd27a', 16, 2.6); for (let i = 0; i < 8; i++) f.neu({ x: x + wuerfel(-0.6, 0.6), y: 0.2, z: z + wuerfel(-0.6, 0.6), vx: wuerfel(-1, 1), vz: wuerfel(-1, 1), vy: 0.6, c: farbe('#8a7d64'), g: 0.3, waechst: 0.5, dauer: 0.7, staerke: 0.6, deck: 1 }); break; }
      case 'verkauft': { const [x, z] = this.plaetze[e.platz]; this.spritze(x, 0.8, z, '#ffd23a', 18, 3); break; }
      case 'schuss': if (this.tuerme[e.platz]) this.tuerme[e.platz].stoss = 1; break;
      case 'strahl': {
        const a = this.muendung(e.platz), b = { x: e.x, y: hoehe(e.x, e.z) + 0.5, z: e.z }; if (this.tuerme[e.platz]) this.tuerme[e.platz].stoss = e.kurz ? 0.3 : 1;
        if (e.flamme) { for (let i = 0; i < 4; i++) { const k = wuerfel(0.5, 1), t = wuerfel(0.28, 0.42); f.neu({ fest: true, x: a.x, y: a.y, z: a.z, vx: (b.x - a.x) / t * k + wuerfel(-0.6, 0.6), vy: (b.y - a.y) / t * k, vz: (b.z - a.z) / t * k + wuerfel(-0.6, 0.6), c: farbe(i % 2 ? '#ff6a1a' : '#ffb03a'), g: 0.13, waechst: 0.9, dauer: t, staerke: 0.9 }); } }
        else this.strahlen.set(e.platz, { a, b, c: farbe(artF(e.art === 'physisch' ? 'kaelte' : e.art)), dick: e.dick, dauer: e.kurz ? 0.16 : 0.32, rest: e.kurz ? 0.16 : 0.32 });
        if (!e.kurz) this.spritze(e.x, 0.5, e.z, artF(e.art), 10, 3); break;
      }
      case 'blitz': { let a = this.muendung(e.platz); if (this.tuerme[e.platz]) this.tuerme[e.platz].stoss = 1; for (const p of e.punkte) { const b = { x: p.x, y: hoehe(p.x, p.z) + 0.55, z: p.z }; this.blitz(a, b, farbe('#ffe93f')); f.neu({ ...b, c: farbe('#fff6b0'), g: 0.4, dauer: 0.16 }); a = b; } break; }
      case 'puls': { this.ring(e.x, e.z, e.r, artF(e.art), e.stark ? 0.6 : 0.5, e.stark ? 0.4 : 0.14); if (e.platz !== undefined && this.tuerme[e.platz]) this.tuerme[e.platz].stoss = 1; if (e.stark) { this.spritze(e.x, 0.3, e.z, artF(e.art), 26, 4, 0.13); } if (e.art === 'kaelte') for (let i = 0; i < 12; i++) { const a = wuerfel(0, 6.283); f.neu({ x: e.x, y: 0.5, z: e.z, vx: Math.cos(a) * e.r * 2, vz: Math.sin(a) * e.r * 2, c: farbe('#cdf3ff'), g: 0.12, waechst: 0.4, dauer: 0.5, staerke: 0.8 }); } break; }
      case 'einschlag': this.spritze(e.x, 0.5, e.z, artF(e.art), 3, 1.6, 0.08); break;
      case 'knall': this.knall(e.x, e.z, e.r, e.farbe); this.brandfleck(e.x, e.z, e.r * 0.55); this.lichtblitz(e.x, h + 1.2, e.z, e.farbe, 9 * e.r); break;
      case 'heldblitz': { let a = sp ? { x: sp.held.x, y: hoehe(sp.held.x, sp.held.z) + 1.2, z: sp.held.z } : null; for (const p of e.punkte) { const b = { x: p.x, y: hoehe(p.x, p.z) + 0.55, z: p.z }; if (a) this.blitz(a, b, farbe('#d8a8ff')); a = b; } if (this.held) this.held.schlag = 1; break; }
      case 'wurzeln': this.ring(e.x, e.z, 2.2, '#7ac84a', 0.8, 0.2); for (let i = 0; i < 14; i++) { const w = wuerfel(0, 6.283), r = wuerfel(0.2, 1.9), x = e.x + Math.cos(w) * r, z = e.z + Math.sin(w) * r, y = hoehe(x, z); this.blitze.push({ a: { x, y, z }, b: { x: x + wuerfel(-0.3, 0.3), y: y + wuerfel(0.5, 1.1), z: z + wuerfel(-0.3, 0.3) }, c: farbe('#6a9a32'), dauer: 2.2, rest: 2.2, dick: 0.09, gerade: true }); } break;
      case 'beben': for (const p of e.punkte.slice(0, 60)) { this.ring(p.x, p.z, 0.9, artF(e.art), 0.6, 0.3); this.spritze(p.x, 0.3, p.z, artF(e.art), 4, 3); } this.wackeln = 0.45; this.helle = 0.25; break;
      case 'rang': this.ring(sp.held.x, sp.held.z, 2.4, '#ffe07a', 1, 0.45); this.spritze(sp.held.x, 0.4, sp.held.z, '#ffe07a', 70, 5, 0.13); this.helle = 0.2; break;
      case 'atom':
        this.knall(e.x, e.z, e.r, '#ffb03a'); this.ring(e.x, e.z, e.r * 1.3, '#fff0c0', 0.9, 0.2); f.neu({ x: e.x, y: 1, z: e.z, c: farbe('#fff6d0'), g: 4, waechst: 4, dauer: 0.35, staerke: 2 });
        for (let i = 0; i < 46; i++) { const o = i > 20, a = wuerfel(0, 6.283), r = o ? wuerfel(0.3, 1.3) : wuerfel(0, 0.35); f.neu({ x: e.x + Math.cos(a) * r, y: o ? 0.8 : 0.2, z: e.z + Math.sin(a) * r, vx: Math.cos(a) * (o ? 0.5 : 0), vz: Math.sin(a) * (o ? 0.5 : 0), vy: o ? wuerfel(2, 2.7) : wuerfel(0.5, 2.6), c: farbe(i % 3 ? '#6a4a3a' : '#ff8a3a'), g: o ? 0.55 : 0.35, waechst: 0.4, dauer: wuerfel(1, 1.7), staerke: 0.75, deck: i % 3 ? 1 : 0 }); }
        this.wackeln = 0.5; this.helle = 0.35; this.brandfleck(e.x, e.z, e.r * 0.7); this.lichtblitz(e.x, h + 2.5, e.z, '#fff0c0', 80); break;
      case 'tot': {
        const z = this.zustand.get(e.nr); this.leichen.push({ art: e.art, x: e.x, z: e.z, blick: z?.blick || 0, alter: 0 }); const boss = GEGNER[e.art].boss;
        this.spritze(e.x, 0.5, e.z, '#ffd23a', boss ? 40 : 4, boss ? 5 : 2.4, boss ? 0.16 : 0.09); if (boss) { this.knall(e.x, e.z, 2.2, '#ffd27a'); this.wackeln = 0.4; } break;
      }
      case 'gefroren': this.spritze(e.x, 0.6, e.z, '#dff8ff', 9, 1.8, 0.1); break;
      case 'kombo': this.spritze(e.x, 0.6, e.z, e.farbe, 14, 3.4, 0.12); f.neu({ x: e.x, y: 0.6, z: e.z, c: farbe(e.farbe), g: 0.6, waechst: 3, dauer: 0.22 }); break;
      case 'heilung': this.ring(e.x, e.z, 2.2, '#5affa0', 0.7, 0.1); break;
      case 'durch': this.spritze(e.x, 0.8, e.z, '#ff4a4a', 24, 3.6, 0.14); this.wackeln = 0.22; break;
      case 'hieb': this.spritze(e.x, 0.7, e.z, '#ffffff', 6, 2.4, 0.09); if (e.r > 0.9) this.ring(e.x, e.z, e.r, this.held?.licht || '#ffffff', 0.25, 0.2); if (this.held) this.held.schlag = 1; break;
      case 'heldschuss': if (this.held) this.held.schlag = 1; break;
      case 'aufstieg': this.ring(sp.held.x, sp.held.z, 1.6, '#ffe07a', 0.9, 0.4); this.spritze(sp.held.x, 0.4, sp.held.z, '#ffe07a', 40, 4, 0.12); break;
      case 'pfeile': for (let i = 0; i < 9; i++) { const a = wuerfel(0, 6.283), r = Math.sqrt(Math.random()) * e.r, x = e.x + Math.cos(a) * r, z = e.z + Math.sin(a) * r; this.blitze.push({ a: { x: x - 0.5, y: h + 4.4, z: z - 0.3 }, b: { x, y: h + 0.1, z }, c: farbe('#d8ffb0'), dauer: 0.2, rest: wuerfel(0.12, 0.26), dick: 0.045, gerade: true }); this.spritze(x, 0.1, z, '#d8ffb0', 1, 1.2, 0.07); } break;
      case 'meteor': this.knall(e.x, e.z, e.r, '#ff7a2a'); this.knall(e.x, e.z, e.r * 0.6, '#ffd27a'); this.wackeln = 0.35; this.brandfleck(e.x, e.z, e.r * 0.8); this.lichtblitz(e.x, h + 1.5, e.z, '#ff8a2a', 40); break;
      case 'wolke': for (let i = 0; i < 8; i++) { const a = wuerfel(0, 6.283), r = Math.sqrt(Math.random()) * e.r; f.neu({ x: e.x + Math.cos(a) * r, y: 0.4, z: e.z + Math.sin(a) * r, vy: 0.3, vx: wuerfel(-0.3, 0.3), c: farbe(i % 2 ? '#5f9a2a' : '#7a3fae'), g: 0.55, waechst: 0.4, dauer: 1.2, staerke: 0.45, deck: 0.7 }); } break;
      case 'sturm': { if (!e.klein) this.ring(e.x, e.z, 5.5, '#c46bff', 0.8, 0.25); const c = e.klein ? '#fff6a0' : '#e0a0ff'; for (const p of e.punkte.slice(0, 40)) { this.blitz({ x: p.x + wuerfel(-1, 1), y: 9, z: p.z - 1 }, { x: p.x, y: hoehe(p.x, p.z) + 0.4, z: p.z }, farbe(c), 0.35, 0.13); this.spritze(p.x, 0.5, p.z, c, 6); } this.helle = e.klein ? 0.12 : 0.25; this.wackeln = 0.2; break; }
    }
  }

  brandfleck(x, z, r) { if (hoehe(x, z) > -3) this.spuren.push({ x, z, r: Math.min(2.4, r), alter: 0 }); if (this.spuren.length > 40) this.spuren.shift(); }
  lichtblitz(x, y, z, c, staerke) { const l = this.lichter[this.lichtNr++ % 3]; l.position.set(x, y, z); l.color.set(c); l.intensity = Math.min(90, staerke); }

  // ---------- Ein Bild ----------
  zeige(sp, dt, spielDt) {
    this.zeit += dt; ZEIT.value = this.zeit; const f = this.funken;
    const th = this.welt.thema, kart = this.welt.karte, FEST = kart.fest;
    for (const l of this.lichter) l.intensity *= Math.exp(-dt * 9);
    this.helle = Math.max(0, this.helle - dt * 1.4);
    for (const p of kart.portale) { f.setze(p.x, TAL + 1.4, p.z, 2.1, farbe(th.portal[2]), 0.4 + Math.sin(this.zeit * 3) * 0.06); if (Math.random() < dt * 14) f.neu({ x: p.x, y: TAL + wuerfel(0.3, 2.6), z: p.z + wuerfel(-1.2, 1.2), vx: wuerfel(0.4, 1.6) * Math.sign(p.dx), vy: wuerfel(-0.2, 0.4), c: farbe(th.portal[2]), g: 0.09, dauer: 1.1 }); }
    f.setze(FEST.x, TAL + 1.9, FEST.z + 2.3, 1.6, farbe(th.kristall), 0.45 + Math.sin(this.zeit * 1.7) * 0.1);
    // Feuerschalen neben dem Tor
    const flamme = th.portal[2];
    for (const s of [-1, 1]) { f.setze(FEST.x + s * 2.4, TAL + 1.9, FEST.z - 0.3, 0.55, farbe(flamme), 0.55 + Math.sin(this.zeit * 11 + s) * 0.1); if (Math.random() < dt * 16) f.neu({ x: FEST.x + s * 2.4 + wuerfel(-0.12, 0.12), y: TAL + 1.8, z: FEST.z - 0.3, vy: wuerfel(0.8, 1.5), c: farbe(flamme), g: 0.11, dauer: 0.6 }); }
    for (const g of Object.values(this.gruppen)) g.i = 0;
    this.striche.count = 0; let nb = 0, ns = 0;
    const schattenAn = (x, z, g) => { if (ns < MAXG) this.schatten.setMatrixAt(ns++, M.compose(P.set(x, hoehe(x, z) + 0.055, z), Q.identity(), S.setScalar(g))); };

    const da = new Set();
    for (const g of sp.gegner) {
      da.add(g.nr);
      let z = this.zustand.get(g.nr);
      const soll = Math.atan2(g.dx, g.dz);
      if (!z) this.zustand.set(g.nr, z = { blick: soll, gang: wuerfel(0, 6), x: g.x, z: g.z, leben: g.leben, blink: 0 });
      z.blick = winkelZu(z.blick, soll, spielDt * 9); z.gang += (g.v || 0) * spielDt * 5.2 / (wesenModell(g.art).gross || 1);
      const eck = Math.min(1, spielDt * 12); z.x += (g.x - z.x) * eck; z.z += (g.z - z.z) * eck; // weich um die Ecken
      if (g.leben < z.leben - g.max * 0.04) z.blink = 1; z.leben += (g.leben - z.leben) * Math.min(1, dt * 10); z.blink = Math.max(0, z.blink - dt * 7);
      const h = hoehe(z.x, z.z), def = GEGNER[g.art], gr = wesenModell(g.art).gross;
      F.setRGB(1, 1, 1);
      if (g.gefroren > 0) F.setRGB(0.75, 1.5, 2.1); else if (g.kalt) F.setRGB(0.7, 0.95, 1.35); else if (g.gift.length) F.setRGB(0.8, 1.25, 0.6); else if (g.brand) F.setRGB(1.35, 0.85, 0.6);
      if (g.fluch) F.multiply(farbe('#e0a8ff')); F.addScalar(z.blink * 1.4);
      const zitter = g.betaeubt > 0 ? Math.sin(this.zeit * 40) * 0.04 : 0;
      const flug = def.flug ? 0.75 + Math.sin(this.zeit * 3 + g.nr) * 0.16 : Math.abs(Math.sin(z.gang)) * 0.05 * gr;
      this.setzeWesen(g.art, z.x + zitter, h + flug, z.z, z.blick, z.gang, 0, F);
      schattenAn(z.x, z.z, gr * 1.3);
      if (g.brand && Math.random() < dt * 9) f.neu({ x: z.x + wuerfel(-0.2, 0.2), y: h + 0.6 * gr, z: z.z + wuerfel(-0.2, 0.2), vy: 1.3, c: farbe('#ff8a2a'), g: 0.14, dauer: 0.5 });
      if (g.gift.length && Math.random() < dt * 5) f.neu({ x: z.x + wuerfel(-0.2, 0.2), y: h + 0.7 * gr, z: z.z, vy: 0.6, c: farbe('#9cff4a'), g: 0.08, dauer: 0.7, staerke: 0.9 });
      if (g.blutung && Math.random() < dt * 5) f.neu({ x: z.x, y: h + 0.5 * gr, z: z.z, vx: wuerfel(-0.6, 0.6), vz: wuerfel(-0.6, 0.6), vy: 0.6, fall: 6, c: farbe('#c22a2a'), g: 0.06, dauer: 0.5, deck: 1 });
      if (g.gefroren > 0) f.setze(z.x, h + 0.5 * gr, z.z, 0.75 * gr, farbe('#7fd8ff'), 0.45);
      if (g.betaeubt > 0) for (let i = 0; i < 3; i++) { const a = this.zeit * 5 + i * 2.1; f.setze(z.x + Math.cos(a) * 0.28 * gr, h + 1.3 * gr, z.z + Math.sin(a) * 0.28 * gr, 0.1, farbe('#ffe93f'), 1); }
      if (g.leben < g.max && nb < MAXG && !def.boss) {
        const b = 0.62 * Math.sqrt(gr), v = Math.max(0, g.leben / g.max), y = h + flug + ((wesenModell(g.art).hoch || 1.3) * GROSS + 0.14) * gr, q = this.kamera.quaternion;
        this.balkenH.setMatrixAt(nb, M.compose(P.set(z.x, y, z.z), q, S.set(b + 0.06, 0.13, 1)));
        P.set(-(1 - v) * b / 2, 0, 0.01).applyQuaternion(q).add(S.set(z.x, y, z.z)); this.balken.setMatrixAt(nb, M.compose(P, q, S.set(Math.max(0.001, b * v), 0.075, 1)));
        this.balken.setColorAt(nb, farbe(v > 0.5 ? '#8fdc4a' : v > 0.25 ? '#ffc23a' : '#ff5a3a')); nb++;
      }
    }
    for (const nr of this.zustand.keys()) if (!da.has(nr)) this.zustand.delete(nr);
    this.leichen = this.leichen.filter((l) => { l.alter += dt; const t = Math.min(1, l.alter * 3.2); this.setzeWesen(l.art, l.x, hoehe(l.x, l.z) + (l.alter > 0.55 ? -(l.alter - 0.55) * 1.4 : 0.05), l.z, l.blick, 0.4, -t * t * 1.5, F.setRGB(0.75, 0.72, 0.7)); return l.alter < 1.1; });
    for (const g of Object.values(this.gruppen)) {
      g.r.count = g.a.count = g.g.count = g.i; g.b.count = g.b2 ? g.i : g.i * 2; if (g.b2) g.b2.count = g.i; if (g.ag) g.ag.count = g.i;
      for (const o of [g.r, g.b, g.b2, g.a, g.g, g.ag]) if (o) { o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    }

    let fl = 0;
    this.spuren = this.spuren.filter((q) => { q.alter += dt; if (q.alter > 7 || fl >= 40) return false; const s = q.r * Math.min(1, (7 - q.alter) / 3); this.flecken.setMatrixAt(fl++, M.compose(P.set(q.x, hoehe(q.x, q.z) + 0.04, q.z), Q.identity(), S.set(s, 1, s))); return true; });
    this.flecken.count = fl; this.flecken.instanceMatrix.needsUpdate = true;
    this.tuermeAbgleichen(sp); this.tuermeZeigen(sp, dt); this.heldZeigen(sp, dt, spielDt); schattenAn(sp.held.x, sp.held.z, 1.4);

    // Geschosse
    let np = 0, nk = 0, nm = 0;
    for (const g of sp.geschosse) {
      const v = Math.min(1, g.weg / Math.max(0.5, g.weg + Math.hypot(g.zx - g.x, g.zz - g.z))), y1 = hoehe(g.zx, g.zz) + 0.5, y0 = g.linie === 'held' ? (g.y0 ??= hoehe(g.von.x, g.von.z) + 0.9) : (g.y0 ??= this.hoeheVon(g)), bogen = g.w.atom ? 6 : g.w.flaeche && g.tempo < 12 ? 1.5 : 0.25;
      const y = y0 + (y1 - y0) * v + Math.sin(v * Math.PI) * bogen, vy = (y1 - y0) + Math.cos(v * Math.PI) * Math.PI * bogen, l = Math.max(1, g.strecke);
      P.set(g.zx - g.x, vy * Math.hypot(g.zx - g.x, g.zz - g.z) / l, g.zz - g.z); if (P.lengthSq() < 1e-6) P.set(0, -1, 0); Q.setFromUnitVectors(VOR, P.normalize());
      const c = farbe(ARTEN[g.art].farbe);
      if (g.w.atom) { if (nm < 20) this.bombe.setMatrixAt(nm++, M.compose(P.set(g.x, y, g.z), Q, EINS)); if (Math.random() < dt * 50) f.neu({ x: g.x, y, z: g.z, c: farbe('#8a8278'), g: 0.2, waechst: 0.5, dauer: 0.8, staerke: 0.5, deck: 1 }); }
      else if (g.art === 'physisch') { if (np < 220) { const s = g.w.schaden > 100 ? 1.9 : 1; this.pfeile.setMatrixAt(np++, M.compose(P.set(g.x, y, g.z), Q, S.setScalar(s))); } }
      else {
        const s = g.w.flaeche ? 1.15 : 0.65; if (nk < 120) { this.kugeln.setMatrixAt(nk, M.compose(P.set(g.x, y, g.z), Q, S.set(s, s, g.art === 'kaelte' ? s * 2.4 : s))); this.kugeln.setColorAt(nk++, F.copy(c).lerp(farbe('#ffffff'), 0.35)); }
        f.setze(g.x, y, g.z, 0.42 * s, c, 0.9); if (Math.random() < dt * 40) f.neu({ x: g.x, y, z: g.z, c, g: 0.13 * s, dauer: 0.35 });
      }
    }
    for (const z of sp.zonen) if (z.sorte === 'meteor' && z.laden > 0) { const h = z.laden * 14, y = hoehe(z.x, z.z) + h + 0.5; f.setze(z.x - h * 0.4, y, z.z - h * 0.2, 0.9, farbe('#ff8a2a'), 1.4); f.setze(z.x - h * 0.4, y, z.z - h * 0.2, 0.45, farbe('#fff0b0'), 1.4); f.neu({ x: z.x - h * 0.4, y, z: z.z - h * 0.2, c: farbe('#ff6a1a'), g: 0.6, dauer: 0.35 }); }
    for (const [o, n] of [[this.pfeile, np], [this.kugeln, nk], [this.bombe, nm], [this.balkenH, nb], [this.balken, nb], [this.schatten, ns]]) { o.count = n; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
    if (!this.balkenH.farbig) { this.balkenH.material.color.set('#141821'); this.balkenH.farbig = true; }

    // Strahlen und Blitze
    for (const [k, s] of this.strahlen) { s.rest -= dt; if (s.rest <= 0) { this.strahlen.delete(k); continue; } const v = s.rest / s.dauer; this.strich(s.a, s.b, s.dick * (0.6 + v), s.c, v); this.strich(s.a, s.b, s.dick * 0.4, farbe('#ffffff'), v); f.setze(s.b.x, s.b.y, s.b.z, 0.35 + s.dick * 2, s.c, v); }
    this.blitze = this.blitze.filter((b) => {
      b.rest -= dt; if (b.rest <= 0) return false;
      const v = Math.min(1, b.rest / b.dauer);
      if (b.gerade) { this.strich(b.a, b.b, b.dick, b.c, v); return true; }
      const l = Math.hypot(b.b.x - b.a.x, b.b.y - b.a.y, b.b.z - b.a.z), n = Math.max(2, Math.min(9, Math.round(l * 2))); let a = b.a;
      for (let i = 1; i <= n; i++) { const t = i / n, w = i === n ? 0 : 0.2, p = { x: b.a.x + (b.b.x - b.a.x) * t + wuerfel(-w, w), y: b.a.y + (b.b.y - b.a.y) * t + wuerfel(-w, w), z: b.a.z + (b.b.z - b.a.z) * t + wuerfel(-w, w) }; this.strich(a, p, b.dick * (0.5 + v), b.c, 0.4 + v); a = p; }
      return true;
    });
    this.striche.instanceMatrix.needsUpdate = this.striche.instanceColor.needsUpdate = true;
    this.ringe = this.ringe.filter((r) => { r.alter += dt; const t = r.alter / r.dauer; if (t >= 1) { this.szene.remove(r.o); for (const c of r.o.children) c.material.dispose(); return false; } r.o.scale.setScalar(r.r * (1 - (1 - t) ** 3) + 0.01); r.o.children[0].material.opacity = (1 - t) * 0.9; r.o.children[1].material.opacity = (1 - t) * r.voll; return true; });
    f.schritt(dt); f.zeige();
  }
  hoeheVon(g) { let b = null, d = 0.1; for (const t of this.tuerme) if (t) { const e = Math.hypot(t.f.position.x - g.von.x, t.f.position.z - g.von.z); if (e < d) { d = e; b = t; } } return b ? b.f.userData.m.muendung : 1.4; }

  heldZeigen(sp, dt, spielDt) {
    const name = sp.klasse + sp.held.rang + sp.held.weg;
    if (this.held?.name !== name) { if (this.held) this.szene.remove(this.held.f); const f = heldFigur(sp.klasse, sp.held.rang, sp.held.weg); f.scale.multiplyScalar(GROSS); this.szene.add(f); this.held = { name, f, gang: 0, schlag: 0, blick: sp.held.blick, licht: f.userData.licht }; }
    const h = sp.held, d = this.held, { leib, beine, arm } = d.f.userData;
    d.blick = winkelZu(d.blick, h.blick, dt * 13); const boden = hoehe(h.x, h.z); d.y = (d.y ?? boden) + (boden - (d.y ?? boden)) * Math.min(1, dt * 14); d.f.position.set(h.x, d.y, h.z); d.f.rotation.y = d.blick;
    if (h.geht) d.gang += spielDt * 13; else d.gang = winkelZu(d.gang, 0, dt * 10);
    d.schlag = Math.max(0, d.schlag - dt * 4);
    beine[0].rotation.x = Math.sin(d.gang) * 0.8; beine[1].rotation.x = -Math.sin(d.gang) * 0.8;
    // wucht: Arme bleiben ruhig, der ganze Körper rammt, kurz zurück und dann nach vorn. zauber: Sie richtet sich auf, lehnt sich zurück, die Glut flammt auf
    const { wucht, zauber } = d.f.userData.m, stoss = Math.sin(d.schlag * Math.PI);
    arm.rotation.x = wucht ? Math.sin(d.gang) * 0.03 : Math.sin(d.gang) * 0.3 - stoss * 1.7;
    if (wucht) { const vor = stoss - Math.max(0, d.schlag - 0.7) * 1.6; if (zauber) { leib.rotation.x = -stoss * 0.24; leib.rotation.y = stoss * 0.22; leib.position.z = stoss * 0.16; } else { leib.rotation.x = vor * 0.42; leib.position.z = vor * 0.38; } }
    leib.position.y = (zauber ? stoss * 0.14 : 0) + Math.abs(Math.sin(d.gang)) * 0.06 + (h.geht ? 0 : Math.sin(this.zeit * 2) * 0.008);
    const { krone } = d.f.userData; if (krone) { krone.rotation.y += dt * 2.2; krone.position.y = 0.85 + Math.sin(this.zeit * 2.4) * 0.12; }
    if (sp.held.rang >= 3) this.funken.setze(h.x, d.y + 0.35, h.z, 0.8 + sp.held.rang * 0.14, farbe(d.licht), 0.12 + sp.held.rang * 0.03);
    if (sp.held.rang >= 5 && Math.random() < dt * 12) this.funken.neu({ x: h.x + wuerfel(-0.5, 0.5), y: d.y + 0.1, z: h.z + wuerfel(-0.5, 0.5), vy: wuerfel(0.8, 1.6), c: farbe(d.licht), g: 0.08, dauer: 0.9 });
    this.heldkreis.visible = true; this.heldkreis.position.y = d.y + 0.07; this.heldkreis.position.x = h.x; this.heldkreis.position.z = h.z;
    this.gehziel.visible = !!h.ziel; if (h.ziel) { this.gehziel.position.y = hoehe(h.ziel.x, h.ziel.z) + 0.1; this.gehziel.position.x = h.ziel.x; this.gehziel.position.z = h.ziel.z; this.gehziel.scale.setScalar(1 + Math.sin(this.zeit * 8) * 0.12); }
    const q = d.f.userData.m.funke; // Glut in der Hand, Licht in der Stabkugel
    if (q) { const k = d.f.scale.x, c = Math.cos(d.blick), si = Math.sin(d.blick); this.funken.setze(h.x + (q[0] * c + q[2] * si) * k, d.y + q[1] * k, h.z + (q[2] * c - q[0] * si) * k, 0.45 + (zauber ? stoss * 0.7 : 0), farbe(sp.klasse === 'magierin' ? (sp.held.weg === 'kryo' ? '#7ad0ff' : '#ff9a3a') : (sp.held.weg ? d.licht : '#c060ff')), 0.45); }
  }
  zeigeWahl(platz, weite) {
    this.wahl.visible = platz >= 0; this.weite.visible = this.weiteFlaeche.visible = platz >= 0 && weite > 0; if (platz < 0) return;
    const [x, z] = this.plaetze[platz]; this.wahl.position.x = x; this.wahl.position.z = z;
    if (weite) for (const o of [this.weite, this.weiteFlaeche]) { o.position.set(x, o.position.y || 0.09, z); o.scale.set(weite, 1, weite); }
  }
}
