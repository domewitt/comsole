// Freie Sicht für jede Kamera in der Arena (Kampf, Einlauffahrt, Siegerszene, Finisher, Grube):
// Jedes Teil der Halle, das zwischen Kamera und Bots gerät oder in dem die Kamera steckt, wird ausgeblendet – Decken,
// Dachringe, Traversen, Lampen, Fernsehkameras, Banner. So muss nicht jede neue Halle einzeln daran denken.
//
// Ausgenommen ist, was die Bots selbst umschließt (Boden, Hallenwand, Publikumsring, Himmel): Dessen Hüllkörper enthält
// die Ziele, es kann also gar nicht „davor“ hängen. Ausgeblendet wird über die Layer-Maske statt über visible, damit sich
// das nicht mit Hallen beißt, die selbst etwas ein- und ausblenden. Wieder eingeblendet wird erst nach einer kurzen
// Pause, damit nichts flackert, wenn die Kamera an einer Kante entlangfährt.
import * as THREE from 'three';

const WIEDER_NACH = 0.35; // s ohne Verdeckung, bis ein Teil wieder erscheint
const KAMERA_RAND = 0.25; // m: so nah an einem Teil gilt die Kamera schon als „drin“
const ray = new THREE.Ray(), genau = new THREE.Raycaster(), treffer = [], punkt = new THREE.Vector3(), richtung = new THREE.Vector3(), nahBox = new THREE.Box3();

export class Sichtschutz {
  constructor() {
    this.gruppe = null;
    this.teile = null;
    this.weg = new Map(); // Mesh → { maske, zuletzt }
    this.zeit = 0;
  }

  // Die Hallengruppe, die geschützt wird (wechselt mit der Liga)
  setze(gruppe) {
    if (gruppe === this.gruppe) return;
    this.allesZeigen();
    this.gruppe = gruppe;
    this.teile = null;
  }

  // Hüllquader aller Teile einmal in Weltkoordinaten (die Halle steht still)
  sammle() {
    this.teile = [];
    if (!this.gruppe) return;
    this.gruppe.updateMatrixWorld(true);
    this.gruppe.traverse((o) => {
      if (!o.isMesh || o.userData.sichtFest) return;
      let box;
      if (o.isInstancedMesh) { o.computeBoundingBox(); box = o.boundingBox.clone(); }
      else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box = o.geometry.boundingBox.clone(); }
      if (box.isEmpty()) return;
      this.teile.push({ o, box: box.applyMatrix4(o.matrixWorld) });
    });
  }

  // kamera: die Kamera des Bildes, ziele: Punkte, die zu sehen sein müssen (Bots, Blickpunkt), dt: Echtzeit
  update(kamera, ziele, dt) {
    this.zeit += dt;
    if (!this.gruppe) return;
    if (!this.teile) this.sammle();
    const cam = kamera.position;
    nahBox.setFromCenterAndSize(cam, punkt.setScalar(KAMERA_RAND * 2));
    for (const t of this.teile) {
      if (ziele.some((z) => t.box.containsPoint(z))) continue;
      let im = t.box.intersectsBox(nahBox);
      for (let i = 0; !im && i < ziele.length; i++) {
        const z = ziele[i], weit = richtung.subVectors(z, cam).length();
        if (weit < 1e-3) continue;
        ray.set(cam, richtung.divideScalar(weit));
        if (!ray.intersectBox(t.box, punkt) || punkt.distanceTo(cam) >= weit) continue;
        // Quader getroffen – genau nachsehen (ein Dachring hat ein Loch über der Arena)
        genau.ray.copy(ray); genau.near = 0; genau.far = weit; genau.camera = kamera;
        treffer.length = 0;
        t.o.raycast(genau, treffer);
        im = treffer.length > 0;
      }
      if (im) this.verstecke(t.o);
    }
    for (const [o, w] of this.weg) {
      if (this.zeit - w.zuletzt > WIEDER_NACH) { o.layers.mask = w.maske; this.weg.delete(o); }
    }
  }

  verstecke(o) {
    const w = this.weg.get(o);
    if (w) { w.zuletzt = this.zeit; return; }
    this.weg.set(o, { maske: o.layers.mask, zuletzt: this.zeit });
    o.layers.mask = 0;
  }

  allesZeigen() {
    for (const [o, w] of this.weg) o.layers.mask = w.maske;
    this.weg.clear();
  }
}
