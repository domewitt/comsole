// Reifenspuren: Beim Driften, Bremsen und Anfahren bleiben dunkle Streifen auf der Fahrbahn liegen.
// Ein Ringpuffer aus Vierecken in einem einzigen Mesh; alte Spuren werden überschrieben und blassen aus.
import * as THREE from 'three';

const MAX = 2400;

export class Spuren {
  constructor(szene) {
    const pos = new Float32Array(MAX * 4 * 3), alpha = new Float32Array(MAX * 4), idx = new Uint32Array(MAX * 6);
    for (let k = 0; k < MAX; k++) { const a = k * 4; idx.set([a, a + 2, a + 1, a + 1, a + 2, a + 3], k * 6); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      uniforms: { farbe: { value: new THREE.Color('#141414') }, deckung: { value: 0.5 } },
      vertexShader: 'attribute float alpha; varying float a; void main(){ a = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 farbe; uniform float deckung; varying float a; void main(){ gl_FragColor = vec4(farbe, a * deckung); }',
    });
    this.mesh = new THREE.Mesh(g, this.mat);
    this.mesh.renderOrder = 1; this.mesh.frustumCulled = false;
    szene.add(this.mesh);
    this.g = g; this.n = 0; this.letzte = new Map();
  }

  thema(th) {
    const f = { eis: ['#e8f4ff', 0.55], sand: ['#6a4a26', 0.45], erde: ['#3a2a1a', 0.5], nacht: ['#050506', 0.6], asphalt: ['#101010', 0.5], bretter: ['#3a2410', 0.4], krepp: ['#4a3a20', 0.35], backpapier: ['#5a4a30', 0.35], spielstrasse: ['#111', 0.5], mosaik: ['#3a5a66', 0.3] }[th.fahrbahn] || ['#111', 0.5];
    this.mat.uniforms.farbe.value.set(f[0]); this.mat.uniforms.deckung.value = f[1];
    this.leeren();
  }

  leeren() { this.g.attributes.alpha.array.fill(0); this.g.attributes.alpha.needsUpdate = true; this.letzte.clear(); }

  // Für ein Rad: Stück von der letzten Stelle bis hier (stark = 0..1, 0 = Spur unterbrechen)
  rad(schluessel, x, y, z, winkel, stark) {
    const alt = this.letzte.get(schluessel);
    if (stark <= 0.05) { this.letzte.delete(schluessel); return; }
    const b = 0.2, qx = Math.cos(winkel) * b, qz = -Math.sin(winkel) * b;
    const jetzt = { x, y: y + 0.03, z, qx, qz };
    if (alt && (alt.x - x) ** 2 + (alt.z - z) ** 2 < 4) {
      if ((alt.x - x) ** 2 + (alt.z - z) ** 2 < 0.09) return; // noch zu kurz
      const k = this.n % MAX, p = this.g.attributes.position.array, a = this.g.attributes.alpha.array;
      p.set([alt.x - alt.qx, alt.y, alt.z - alt.qz, alt.x + alt.qx, alt.y, alt.z + alt.qz, x - qx, jetzt.y, z - qz, x + qx, jetzt.y, z + qz], k * 12);
      const s = Math.min(1, stark);
      a.set([alt.s ?? s, alt.s ?? s, s, s], k * 4);
      this.n++;
      this.g.attributes.position.needsUpdate = true; this.g.attributes.alpha.needsUpdate = true;
    }
    jetzt.s = Math.min(1, stark);
    this.letzte.set(schluessel, jetzt);
  }

  // Alle Autos: Spuren je nach Rutschen und Bremsen
  schritt(autos) {
    for (const a of autos) {
      const rutsch = Math.abs(a.seitlich || 0), boden = a.boden && a.aufStrasse;
      let stark = boden ? Math.max((rutsch - 2.5) / 5, a.dreh > 0 ? 0.8 : 0, Math.abs(a.laengs || 0) > 30 && a.tempo > 3 ? 0.5 : 0) : 0;
      const sw = Math.sin(a.winkel), cw = Math.cos(a.winkel);
      for (const [rx, rz, k] of [[-0.8, -0.82, 0], [0.8, -0.82, 1], [-0.8, 0.82, 2], [0.8, 0.82, 3]]) {
        if (k > 1 && a.dreh <= 0 && rutsch < 5) { this.rad(a.id + k, 0, 0, 0, 0, 0); continue; }
        // Modell: +x links/rechts quer, +z vorne; Welt: rechts = (-cos, sin)
        const x = a.x + sw * rz + cw * rx, z = a.z + cw * rz - sw * rx;
        this.rad(a.id + k, x, a.hoehe, z, a.winkel, stark);
      }
    }
  }
}
