// Die Welt: weißes, gefaltetes Papier und viel Ruhe. Rot ist nur die Figur und was zu ihr gehört, blau ist, was sich bewegt.
import * as THREE from '../three.module.min.js';
import { Bogen, papier, mische, zufall } from './papier.js';
import { BLOECKE, STELLEN, ZIEL } from './level.js';
export class Welt {
  constructor(szene) {
    this.g = new THREE.Group(); szene.add(this.g); this.zeit = 0; this.weiss = papier('#d9d7cf', '#cfcdc6'); this.blau = papier('#2c4a7c', '#ebe8df'); this.rot = papier('#b5301f'); this.kante = new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .35 }); this.bloecke(); this.ferne();
    const r = zufall(41); this.fliesen = Array.from({ length: 25 }, (_, i) => { const b = new Bogen(50 + i), m = new THREE.Group(); b.vier([-.48, 0, .95], [0, .02, .95], [0, .02, -.95], [-.48, 0, -.95], [0, 1, 0], .006).vier([0, .02, .95], [.48, 0, .95], [.48, 0, -.95], [0, .02, -.95], [0, 1, 0], .006).vier([-.48, 0, .95], [.48, 0, .95], [.46, -.07, .9], [-.46, -.07, .9], [0, 0, 1], .004); m.add(b.netz(this.blau, this.kante)); m.userData.dreh = (r() - .5) * .9; this.g.add(m); return m; });
    // Gelernt wird an einem Blatt mit Faltlinien
    this.stellen = STELLEN.map(s => { const b = new Bogen(s.x | 0), a = .27; for (const [p, q] of [[[-a, a], [a, a]], [[a, a], [a, -a]], [[a, -a], [-a, -a]], [[-a, -a], [-a, a]]]) b.tri([0, 0, .03], [...p, 0], [...q, 0], [0, 0, 1], .02); const m = b.netz(this.rot, this.kante); m.position.set(s.x, s.y + .85, 0); this.g.add(m); return m; });
    // Am Ziel liegt der Schnipsel, der dir fehlt
    const b = new Bogen(9), P = [[-.2, -.2], [.18, -.22], [.24, .02], [.1, .06], [.16, .2], [-.05, .13], [-.22, .21]]; P.forEach((p, i) => b.tri([0, 0, .03], [...p, 0], [...P[(i + 1) % P.length], 0], [0, 0, 1], .02)); this.schnipsel = b.netz(this.rot, this.kante); this.schnipsel.position.set(ZIEL, 17.7, 0); this.g.add(this.schnipsel);
    // Ein paar Papierflocken treiben langsam vorbei
    const n = 34, m = this.flocken = new THREE.InstancedMesh(new THREE.PlaneGeometry(.075, .05), new THREE.MeshStandardMaterial({ color: '#f4f2ec', side: THREE.DoubleSide, roughness: 1 }), n); m.frustumCulled = false; this.g.add(m); this.f = Array.from({ length: n }, () => ({ a: r(), b: r(), c: r(), d: r() })); this.o = new THREE.Object3D();
  }
  // Blöcke mit geknickten Fronten. Was hängt, steht vorn weniger über, damit man darunter hineinsieht
  bloecke() {
    const b = new Bogen(12); for (const [x1, x2, y1, y2, art] of BLOECKE) {
      const hoch = y2 - y1, V = art === 'dach' ? .75 : art === 'gummi' ? .8 : 1.7, H = art === 'gummi' ? -.9 : -3.6, n = Math.max(1, Math.round((x2 - x1) / 2.1)), r = i => Math.abs(Math.sin(i * 12.9 + x1) * 43.7) % 1, X = i => mische(x1, x2, i / n) + (i && i < n ? (r(i) - .5) * .8 : 0), Z = i => V + (i % 2 ? .2 : -.1), unten = Math.max(y1, y2 - 14), knick = i => mische(y2, unten, .25 + r(i + 3) * .4), t = Math.min(.16, hoch * .1);
      for (let i = 0; i < n; i++) { const a = X(i), c = X(i + 1), z = Z(i), w = Z(i + 1), k = knick(i), q = knick(i + 1); b.vier([a, y2, z], [c, y2, w], [c, y2, H], [a, y2, H], [0, 1, 0], .004).vier([a, y2, z], [c, y2, w], [c, q, w + t], [a, k, z + t], [0, 0, 1], .008).vier([a, k, z + t], [c, q, w + t], [c, unten, w], [a, unten, z], [0, 0, 1], .008); if (y1 > -8) b.vier([a, y1, z], [c, y1, w], [c, y1, H], [a, y1, H], [0, -1, 0], .004); }
      for (const [x, d, i] of [[x1, -1, 0], [x2, 1, n]]) b.vier([x, y2, Z(i)], [x, y2, H], [x, unten, H], [x, unten, Z(i)], [d, 0, 0], .006);
    } this.g.add(b.netz(this.weiss, this.kante));
  }
  // Große, blasse Papierberge. Sie steigen mit dem Weg an
  ferne() {
    const b = new Bogen(77), r = zufall(5); for (let i = 0; i < 34; i++) { const x = -26 + i * 7.2 + r() * 4, auf = Math.max(0, Math.min(16, (x - 60) / 7.5)), z = -10 - r() * 12, h = auf + 5 + r() * 9, w = 4 + r() * 5, y = auf - 14, s = [x + (r() - .5) * 3, h, z]; b.tri(s, [x - w, y, z + 1], [x + w * .15, y, z + 4], [-.5, .3, 1], .01).tri(s, [x + w * .15, y, z + 4], [x + w, y, z], [1, .3, .6], .01); } const m = b.netz(this.weiss, this.kante); m.castShadow = false; this.g.add(m);
  }
  bild(dt, k, gelernt, ende) {
    this.zeit += dt; const t = this.zeit; this.stellen.forEach((m, i) => { m.visible = i >= gelernt; m.rotation.set(0, Math.sin(t * .7 + i) * .55, .08 * Math.sin(t * .9)); m.position.y = STELLEN[i].y + .85 + Math.sin(t * 1.3) * .05; });
    this.schnipsel.visible = !ende; this.schnipsel.rotation.set(0, Math.sin(t * .7) * .6, t * .2); this.schnipsel.position.y = 17.7 + Math.sin(t * 1.3) * .06;
    this.fliesen.forEach((m, i) => { const f = k.fliesen[i]; m.position.set(f.x + .5, f.y - .02 + f.dy, -.1); m.rotation.set(-f.dy * .1 * m.userData.dreh, 0, f.dy * .22 * m.userData.dreh); m.visible = f.dy > -30; });
    this.f.forEach((s, i) => { const o = this.o, B = 24, x = k.x - B / 2 + (((s.a * B - t * .22 - k.x) % B) + B) % B, H = 12, y = k.y - 4 + (((s.b * H - t * .16 - k.y) % H) + H) % H; o.position.set(x, y, -2.6 + s.d * 3); o.rotation.set(t * (.4 + s.c) + i, t * .6 * s.d + i, 0); o.updateMatrix(); this.flocken.setMatrixAt(i, o.matrix); }); this.flocken.instanceMatrix.needsUpdate = true;
  }
}
