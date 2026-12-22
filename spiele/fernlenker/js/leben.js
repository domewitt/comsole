// Alles, was sich in einem Zimmer bewegt, leuchtet oder auf vorbeifahrende Autos reagiert. Nur fürs Auge, ohne Einfluss aufs Rennen.
// Die Angaben kommen aus Blender (werkzeug/fernlenker-raeume, 'leben' an den Objekten). Bedeutung der Arten: LIESMICH.md dort.
import * as THREE from 'three';
const PI2 = Math.PI * 2, X = new THREE.Vector3(), Q = new THREE.Quaternion();
const ACHSE_X = new THREE.Vector3(1, 0, 0);
const achse = (l, std) => new THREE.Vector3(...(l.achse || std)).normalize();
const weich = (t) => t * t * (3 - 2 * t);
// Flackern ohne Zufall je Bild: Summe von Sinus, wirkt wie Kerze oder Feuer
const flacker = (t, p) => 0.72 + 0.16 * Math.sin(t * 11 + p) + 0.08 * Math.sin(t * 23.7 + p * 2) + 0.04 * Math.sin(t * 41 + p * 3);

// Teilchen: ein Vorrat je Quelle, als kleine weiche Scheiben gezeichnet
const SORTEN = {
  dampf: { n: 14, dauer: 3.2, auf: 3.4, weit: 0.9, gr: [1.6, 5], farbe: '#ffffff', alpha: 0.16 },
  blasen: { n: 12, dauer: 6, auf: 3, weit: 5, gr: [0.8, 1.5], farbe: '#dff4ff', alpha: 0.6, ring: true },
  tropfen: { n: 4, dauer: 1.1, auf: -22, weit: 0, gr: [0.55, 0.55], farbe: '#bfe6ff', alpha: 0.9, fall: true },
  funkeln: { n: 10, dauer: 1.8, auf: 0.4, weit: 5, gr: [0.3, 1.2], farbe: '#fff3c0', alpha: 0.9, hell: true },
  staub: { n: 26, dauer: 9, auf: 0.7, weit: 26, gr: [0.35, 0.5], farbe: '#ffe9c0', alpha: 0.55, hell: true },
  pollen: { n: 22, dauer: 10, auf: 0.9, weit: 30, gr: [0.4, 0.5], farbe: '#fff8d8', alpha: 0.7, hell: true },
  gluehwuermchen: { n: 12, dauer: 6, auf: 0.5, weit: 24, gr: [0.9, 1.3], farbe: '#d8ff7a', alpha: 0.95, hell: true, blink: true },
  blaetter: { n: 7, dauer: 8, auf: -3.2, weit: 14, gr: [1.1, 1.1], farbe: '#e7b34c', alpha: 0.95 },
  funken: { n: 12, dauer: 1.2, auf: 7, weit: 2, gr: [0.4, 0.15], farbe: '#ffb04a', alpha: 1, hell: true },
  noten: { n: 5, dauer: 3.5, auf: 4, weit: 4, gr: [1.6, 1.6], farbe: '#ffe08a', alpha: 0.9, note: true },
};
let scheiben = null;
function scheibe(art) {
  scheiben ||= {}; if (scheiben[art]) return scheiben[art];
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  if (art === 'ring') { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.stroke(); g.fillStyle = '#ffffff22'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(23, 22, 5, 0, 7); g.fill(); }
  else if (art === 'note') { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(24, 48, 11, 8, -0.4, 0, 7); g.fill(); g.fillRect(31, 10, 4, 38); g.beginPath(); g.moveTo(35, 10); g.quadraticCurveTo(52, 18, 48, 34); g.quadraticCurveTo(46, 24, 35, 22); g.fill(); }
  else { const v = g.createRadialGradient(32, 32, 0, 32, 32, 32); v.addColorStop(0, '#fff'); v.addColorStop(0.35, '#ffffffaa'); v.addColorStop(1, '#fff0'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); }
  return (scheiben[art] = new THREE.CanvasTexture(c));
}

export class Leben {
  constructor(wurzel, { grafik = 2 } = {}) {
    this.dinge = []; this.grafik = grafik; this.t = 0; this.szene = new THREE.Group(); this.szene.name = 'leben';
    wurzel.updateMatrixWorld(true);
    const funde = []; wurzel.traverse((o) => { if (o.userData.leben) funde.push(o); });
    for (const o of funde) {
      let L = o.userData.leben; if (typeof L === 'string') { try { L = JSON.parse(L); } catch { continue; } }
      const d = { o, L, ort: o.position.clone(), dreh: o.quaternion.clone(), gr: o.scale.clone(), welt: o.getWorldPosition(new THREE.Vector3()), nah: 0, nahZeit: 99, licht: null };
      for (const l of L) {
        l.ph = (l.phase || 0) * PI2;
        if (l.art === 'dreh') l.a = achse(l, [0, 1, 0]);
        if (l.art === 'pendel' || l.art === 'nah') l.a = achse(l, [0, 0, 1]);
        if (l.art === 'bahn') this.bahn(l, d);
        if (l.art === 'teilchen') this.teilchen(l, d);
        if (l.art === 'schein') this.schein(l, d);
        if (l.art === 'licht' || (l.art === 'nah' && l.tut === 'leucht')) d.licht ||= this.lichtMat(o);
      }
      this.dinge.push(d);
    }
  }
  // Leuchtende Materialien des Dings eigenständig machen, damit sie einzeln an- und ausgehen
  lichtMat(o) {
    const aus = [];
    o.traverse((k) => { if (!k.isMesh) return; const w = k.geometry.attributes.werte; if (w) { aus.push({ w, basis: Float32Array.from({ length: w.count }, (_, i) => w.getW(i)) }); } });
    return aus.length ? aus : null;
  }
  bahn(l, d) {
    const P = l.punkte.map((p) => new THREE.Vector3(...p));
    l.kurve = new THREE.CatmullRomCurve3(P, l.schliessen !== false, 'centripetal'); l.len = l.kurve.getLength();
    l.eltern = d.o.parent; l.u = l.phase || 0;
  }
  teilchen(l, d) {
    const S = SORTEN[l.sorte]; if (!S || this.grafik < 1) return;
    const n = Math.max(1, Math.round(S.n * (l.menge || 1) * (this.grafik > 1 ? 1 : 0.5)));
    const geo = new THREE.InstancedBufferGeometry(); const eb = new THREE.PlaneGeometry(1, 1); geo.index = eb.index; geo.attributes.position = eb.attributes.position; geo.attributes.uv = eb.attributes.uv;
    const saat = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) saat[i] = Math.random();
    geo.setAttribute('saat', new THREE.InstancedBufferAttribute(saat, 4)); geo.instanceCount = n;
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: S.hell ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: { t: { value: 0 }, bild: { value: scheibe(S.ring ? 'ring' : S.note ? 'note' : 'weich') }, farbe: { value: new THREE.Color(l.farbe || S.farbe) }, d: { value: new THREE.Vector4(S.dauer * (l.dauer || 1), S.auf * (l.auf || 1), l.weit ?? S.weit, S.alpha) },
        gr: { value: new THREE.Vector2(...S.gr).multiplyScalar(l.groesse || 1) }, art: { value: S.fall ? 1 : S.blink ? 2 : 0 } },
      vertexShader: `attribute vec4 saat; uniform float t; uniform vec4 d; uniform vec2 gr; uniform int art; varying vec2 vUv; varying float vA;
        void main() { float a = fract(t / d.x * (0.75 + saat.w * 0.5) + saat.x); vUv = uv; float w = saat.y * 6.283;
          vec3 p = vec3(cos(w) * d.z * sqrt(saat.z), 0.0, sin(w) * d.z * sqrt(saat.z)); p.y = art == 1 ? d.y * a * a * d.x : d.y * a * d.x;
          if (art != 1) { p.x += sin(t * 0.8 + saat.y * 20.0) * d.z * 0.16 + sin(a * 5.0 + saat.z * 9.0) * 0.5; p.z += cos(t * 0.7 + saat.z * 20.0) * d.z * 0.16; }
          vA = smoothstep(0.0, 0.15, a) * (1.0 - smoothstep(0.65, 1.0, a)); if (art == 2) vA *= pow(max(0.0, sin(t * (1.5 + saat.w) + saat.x * 20.0)), 2.0);
          vec4 mv = modelViewMatrix * vec4(p, 1.0); mv.xy += position.xy * mix(gr.x, gr.y, a); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: 'uniform sampler2D bild; uniform vec3 farbe; uniform vec4 d; varying vec2 vUv; varying float vA; void main() { vec4 c = texture2D(bild, vUv); gl_FragColor = vec4(farbe * c.rgb, c.a * vA * d.w); if (gl_FragColor.a < 0.004) discard; }' });
    const me = new THREE.Mesh(geo, mat); me.frustumCulled = false; me.position.copy(d.welt); me.renderOrder = 5; l.mat = mat; l.mesh = me; this.szene.add(me);
    if (d.L.some((x) => x.art === 'bahn')) l.folgt = me;
  }
  schein(l, d) {
    if (this.grafik < 1) return;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: scheibe('weich'), color: l.farbe || '#ffcf7a', transparent: true, opacity: l.staerke ?? 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    s.scale.setScalar(l.groesse || 20); s.position.copy(d.welt); s.renderOrder = 4; l.sprite = s; l.basis = l.staerke ?? 0.35; this.szene.add(s);
    if (d.L.some((x) => x.art === 'bahn')) l.folgt = s;
  }
  // Lichthöfe dicht vor der Kamera würden das ganze Bild überstrahlen: dort ausblenden
  // Steht etwas Leuchtendes oder Dampfendes auf einem Tisch, der gerade aufgeschnitten ist, fehlt sein Schein mit
  schneiden(frei) {
    if (this.schnittVon === frei && this.schnittStand === frei.stand) return; this.schnittVon = frei; this.schnittStand = frei.stand;
    for (const d of this.dinge) { const weg = frei.stand >= 0 && frei.geschnitten(d.welt.x, d.welt.y, d.welt.z); for (const l of d.L) for (const x of [l.sprite, l.mesh]) if (x) x.layers.set(weg ? 31 : 0); }
  }
  blick(kamera) { for (const d of this.dinge) for (const l of d.L) if (l.sprite) l.nahe = Math.min(1, Math.max(0, (kamera.position.distanceTo(l.sprite.position) - (l.groesse || 20) * 1.2) / ((l.groesse || 20) * 2.5))); }
  // autos: Liste von {x, y, z} in Zimmerkoordinaten
  aktualisieren(dt, autos = []) {
    const t = (this.t += dt);
    for (const d of this.dinge) {
      const { o, L } = d; let hell = null, bewegt = false;
      for (const l of L) if (l.art === 'nah') {
        const r = l.radius || 22; let da = false;
        for (const a of autos) if (Math.abs(a.y - d.welt.y) < (l.hoehe || 30) && (a.x - d.welt.x) ** 2 + (a.z - d.welt.z) ** 2 < r * r) { da = true; break; }
        if (da && l.zeit === undefined) { l.zeit = 0; } // einmal anstoßen, erst nach dem Ende wieder
        if (l.zeit !== undefined) { l.zeit += dt; if (l.zeit > (l.dauer || 1.6) && !da) l.zeit = undefined; }
      }
      o.position.copy(d.ort); o.quaternion.copy(d.dreh); let g = 1;
      for (const l of L) {
        switch (l.art) {
          case 'dreh': o.quaternion.multiply(Q.setFromAxisAngle(l.a, (l.tempo ?? 1) * t)); bewegt = true; break;
          case 'pendel': o.quaternion.multiply(Q.setFromAxisAngle(l.a, ((l.winkel ?? 10) * Math.PI / 180) * Math.sin(PI2 * t / (l.periode || 2) + l.ph))); bewegt = true; break;
          case 'schweb': o.position.y += (l.hub ?? 1) * Math.sin(PI2 * t / (l.periode || 3) + l.ph); bewegt = true; break;
          case 'puls': g *= THREE.MathUtils.lerp(l.von ?? 0.95, l.bis ?? 1.05, 0.5 + 0.5 * Math.sin(PI2 * t / (l.periode || 2) + l.ph)); bewegt = true; break;
          case 'bahn': {
            l.u = (l.u + dt * (l.tempo || 10) / l.len) % 1; const p = l.kurve.getPointAt(l.u, X); o.position.copy(p); if (l.eltern) l.eltern.worldToLocal(o.position);
            if (l.blick !== false) { const f = l.kurve.getTangentAt(l.u); o.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(-f.z, f.x)); if (l.neigen) o.quaternion.multiply(Q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.asin(THREE.MathUtils.clamp(f.y, -1, 1)))); }
            d.welt.copy(p); bewegt = true; break; }
          case 'licht': { const v = l.von ?? 0.2, b = l.bis ?? 1, tt = PI2 * t / (l.periode || 2) + l.ph;
            hell = l.wie === 'flacker' ? v + (b - v) * flacker(t, l.ph) : l.wie === 'blink' ? (Math.sin(tt) > 0 ? b : v) : l.wie === 'fernseher' ? v + (b - v) * (0.5 + 0.5 * Math.sin(Math.floor(t * 2.3 + l.ph) * 12.9)) : l.wie === 'lauf' ? v + (b - v) * Math.max(0, Math.cos(tt)) ** 6 : v + (b - v) * (0.5 + 0.5 * Math.sin(tt)); break; }
          case 'teilchen': if (l.mat) l.mat.uniforms.t.value = t + l.ph * 7; if (l.folgt) l.folgt.position.copy(d.welt); break;
          case 'schein': if (l.sprite) { l.sprite.material.opacity = l.basis * (l.nahe ?? 1) * (l.wie === 'flacker' ? flacker(t, l.ph) : 1); if (l.folgt) l.folgt.position.copy(d.welt); } break;
          case 'nah': {
            const z = l.zeit, D = l.dauer || 1.6; if (z === undefined) { if (l.tut === 'leucht') hell ??= l.von ?? 0; break; }
            const u = Math.min(1, z / D), ab = 1 - u, w = (l.winkel ?? 12) * Math.PI / 180; bewegt = true;
            if (l.tut === 'wackel') o.quaternion.multiply(Q.setFromAxisAngle(l.a, w * ab * ab * Math.sin(z * PI2 * (l.takt || 3.2))));
            else if (l.tut === 'huepf') o.position.y += (l.hub ?? 2) * Math.abs(Math.sin(u * Math.PI * 2)) * ab;
            else if (l.tut === 'dreh') o.quaternion.multiply(Q.setFromAxisAngle(l.a, w * weich(u)));
            else if (l.tut === 'kipp') o.quaternion.multiply(Q.setFromAxisAngle(l.a, w * (u < 0.25 ? weich(u / 0.25) : u > 0.7 ? weich((1 - u) / 0.3) : 1)));
            else if (l.tut === 'flieh' || l.tut === 'pust') { const v = u < 0.35 ? weich(u / 0.35) : u > 0.75 ? weich((1 - u) / 0.25) : 1; o.position.y += (l.hub ?? 6) * v; if (l.weg) { o.position.x += l.weg[0] * v; o.position.z += l.weg[2] * v; }
              if (l.tut === 'flieh') { o.position.y += Math.sin(z * 9) * 0.35 * v; o.quaternion.multiply(Q.setFromAxisAngle(ACHSE_X, Math.sin(z * 34) * 0.32 * v)); } } // flattert
            else if (l.tut === 'leucht') hell = THREE.MathUtils.lerp(l.bis ?? 1, l.von ?? 0, u * u);
            break; }
        }
      }
      if (g !== 1) o.scale.copy(d.gr).multiplyScalar(g);
      if (hell !== null && d.licht && Math.abs(hell - (d.hell ?? -1)) > 0.02) { d.hell = hell; for (const { w, basis } of d.licht) { for (let i = 0; i < basis.length; i++) w.setW(i, basis[i] * hell); w.needsUpdate = true; } }
      if (bewegt) o.updateMatrix();
    }
  }
}
