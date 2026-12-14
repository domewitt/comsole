// Leichter Finisher: der Finisher im laufenden Spiel – ohne Kinobalken, ohne Schnitt, ohne Leertaste.
// Liegt der Gegner K.o. am Boden und der Spieler fährt ihn an (jede Berührung zählt), statt den großen Finisher
// scharf zu schalten, passiert direkt in der Arena etwas Endgültiges – je Waffe etwas anderes:
//   Flipper   „Über die Bande“  – hoher Bogen über die Absperrung, draußen bleibt er liegen
//   Vertikal  „Kerzenschuss“    – senkrecht in die Luft, überschlägt sich, zerschellt beim Aufschlag
//   Horizontal„Querschläger“    – flach und kreiselnd quer in die Bande, zerspringt dort
//   Trommel   „Purzelbaum“      – drei Hüpfer, jeder höher, bleibt auf dem Rücken liegen
//   Säge      „Längsschnitt“    – einmal der Länge nach durch, beide Hälften kippen auseinander
//   Crusher   „Plattmacher“     – in drei Stößen flach gedrückt
//   Hammer    „Nagelprobe“      – zwei Schläge, und er steckt ein Drittel tief im Boden
//   ohne      „Bandencheck“     – mit Wucht an die Bande geschoben, dort fliegt alles ab
// Der Gegner wird dabei wie im großen Finisher geführt (kinematisch), alles andere läuft normal weiter: Kamera,
// Publikum, der eigene Bot. Danach kommt die gewohnte Siegerszene.
import * as THREE from 'three';
import { FINISHER } from './module.js';
import { ton } from './sound.js';
import { kommentar } from './kommentar.js';

const V = THREE.Vector3, Q = THREE.Quaternion;
const HOCH = new V(0, 1, 0);
const G = 9.81;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const weich = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const z = () => Math.random() - 0.5;
const um = (achse, w) => new Q().setFromAxisAngle(achse, w);
const ECKE = new V();
const NACH = 1.1; // so lange bleibt das Bild nach dem letzten Takt stehen, bevor die Siegerszene kommt
const AB_KO = 0.4; // erst so lange nach dem K.o. – der Treffer, der ihn umgeworfen hat, zählt nicht

// Ausdehnung des Bots in seinem eigenen Koordinatensystem
function kasten(obj) {
  const p = obj.position.clone(), q = obj.quaternion.clone();
  obj.position.set(0, 0, 0); obj.quaternion.identity();
  obj.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(obj);
  obj.position.copy(p); obj.quaternion.copy(q);
  obj.updateMatrixWorld(true);
  return b;
}

// Wie weit ist es vom Punkt p in Richtung r bis zur Bande?
function bisBande(p, r, A) {
  let s = Infinity;
  if (Math.abs(r.x) > 1e-4) s = Math.min(s, (Math.sign(r.x) * A - p.x) / r.x);
  if (Math.abs(r.z) > 1e-4) s = Math.min(s, (Math.sign(r.z) * A - p.z) / r.z);
  return Math.max(0, s);
}

// Aufrecht stehend mit derselben Blickrichtung (für alles, was am Boden passiert)
function aufrecht(q) {
  const vor = new V(0, 0, -1).applyQuaternion(q).setY(0);
  if (vor.lengthSq() < 1e-4) vor.set(0, 0, -1);
  return um(HOCH, Math.atan2(-vor.x, -vor.z));
}

// ---------- Abläufe je Waffe ----------
// start(a, L) richtet ein, schritt(a, L) bewegt den Gegner und gibt true zurück, sobald der letzte Takt gespielt ist.
const ABLAUF = {
  // Flipper: im hohen Bogen über die Absperrung, eineinhalb Überschläge, draußen landet er auf dem Rücken
  flipper: {
    start(a, L) {
      const s = bisBande(L.p0, L.w, L.A);
      L.ziel = L.p0.clone().addScaledVector(L.w, s + 0.35 + L.rad).setY(L.Y0);
      L.H = Math.max(1.4, 0.95 + L.hoehe);
      L.T = 1.5;
      L.drueber = false;
      L.blick = [L.p0.clone().lerp(L.ziel, 0.5).setY(L.p0.y + L.H + 0.3), L.ziel.clone().setY(0.3)];
      a.leichtWucht(L, L.p0, 1.3);
    },
    schritt(a, L) {
      const k = Math.min(1, L.t / L.T);
      const pos = L.p0.clone().lerp(L.ziel, k);
      pos.y = L.p0.y + (L.ziel.y - L.p0.y) * k + 4 * L.H * k * (1 - k);
      a.leichtSetze(L, pos, um(L.q, -Math.PI * 3 * weich(k)).multiply(um(HOCH, 0.8 * k)).multiply(L.q0));
      if (!L.drueber && (Math.abs(pos.x) > L.A || Math.abs(pos.z) > L.A)) {
        L.drueber = true;
        a.comic(pos, L.def.worte[1], 1.3, true);
        a.jubel = 1.3;
        ton.ramm(1);
      }
      if (k < 1) return false;
      if (!L.gelandet) {
        L.gelandet = true;
        for (let i = 0; i < 4; i++) a.qualm(pos.clone().add(new V(z() * 0.2, 0.05, z() * 0.2)), '#8a8178', 0.5);
        a.funkenSchauer(pos.clone().setY(0.05), 14, 2);
        a.leichtAbriss(L, 3, (r) => r.multiplyScalar(1.5).add(new V(0, 1.2, 0)));
        a.comic(pos, L.def.worte[2], 1.1, true);
        ton.ramm(3);
        a.wackeln = Math.max(a.wackeln, 0.04);
        a.rumble(200, 0.7, 0.6);
      }
      return true;
    },
  },

  // Vertikalspinner: senkrecht hoch, wild überschlagend, verliert in der Luft Teile und zerschellt beim Aufschlag
  vspinner: {
    start(a, L) {
      L.H = 1.7;
      L.T = 2 * Math.sqrt(2 * L.H / G);
      L.weg = L.p0.clone().addScaledVector(L.w, Math.min(0.5, bisBande(L.p0, L.w, L.A) - L.rad)).setY(L.Y0);
      L.blick = [L.p0.clone().lerp(L.weg, 0.5).setY(L.p0.y + L.H + 0.3)];
      a.leichtWucht(L, L.p0, 1.5);
    },
    schritt(a, L) {
      const k = Math.min(1, L.t / L.T);
      const pos = L.p0.clone().lerp(L.weg, k);
      pos.y = L.p0.y + (L.Y0 - L.p0.y) * k + 4 * L.H * k * (1 - k);
      a.leichtSetze(L, pos, um(L.q, -Math.PI * 7 * k).multiply(um(L.w, 1.2 * k)).multiply(L.q0));
      if (k > 0.45 && !L.oben) {
        L.oben = true;
        a.leichtAbriss(L, Math.ceil(L.teile.length * 0.35), (r) => r.multiplyScalar(2.2).add(new V(0, 0.6, 0)));
        a.funkenSchauer(pos, 16, 3);
        a.comic(pos, L.def.worte[1], 1.2, true);
        ton.zerstoert();
      }
      if (k < 1) return false;
      a.leichtZerlegen(L, pos, (r) => r.multiplyScalar(1.6).add(new V(0, 1.4, 0)));
      a.comic(pos, 'KAWUMM!', 1.5, true);
      return true;
    },
  },

  // Horizontalspinner: quer zur Fahrtrichtung flach in die Bande, wie eine Billardkugel – dort zerspringt er
  hspinner: {
    start(a, L) {
      const seite = a.spieler.waffen?.[0]?.omega < 0 ? -1 : 1;
      L.r = L.q.clone().multiplyScalar(seite).addScaledVector(L.w, 0.35).normalize();
      const s = Math.max(0.2, bisBande(L.p0, L.r, L.A) - L.rad * 0.8);
      L.ziel = L.p0.clone().addScaledVector(L.r, s).setY(L.Y0);
      L.T = clamp(s / 4.5, 0.18, 0.5);
      L.blick = [L.ziel.clone().addScaledVector(L.r, L.rad).setY(0.4)];
      a.leichtWucht(L, L.p0, 1.3);
    },
    schritt(a, L) {
      const k = Math.min(1, L.t / L.T);
      const pos = L.p0.clone().lerp(L.ziel, k);
      pos.y = L.Y0 + (L.p0.y - L.Y0) * (1 - k) + 0.12 * Math.sin(Math.PI * k);
      a.leichtSetze(L, pos, um(HOCH, 16 * L.t).multiply(L.qA));
      if (k < 1) return false;
      const wand = pos.clone().addScaledVector(L.r, L.rad).setY(0.25);
      a.funkenSchauer(wand, 30, 3.5);
      a.comic(wand, L.def.worte[1], 1.4, true);
      a.leichtZerlegen(L, pos, (r) => r.multiplyScalar(1.2).addScaledVector(L.r, -2.4).add(new V(0, 1.1, 0)));
      return true;
    },
  },

  // Trommel: drei Hüpfer vom Bot weg, jeder höher und mit einem halben Überschlag – am Ende liegt er auf dem Rücken
  trommel: {
    start(a, L) {
      const weit = clamp(bisBande(L.p0, L.w, L.A) - L.rad, 0.3, 1.0);
      L.hops = [0.22, 0.4, 0.62].map((h) => ({ h, d: weit / 3, T: 2 * Math.sqrt(2 * h / G), dreh: 1 })); // je ein halber Überschlag (in π): zuletzt auf dem Rücken
      L.nr = 0; L.t0 = 0; L.von = L.p0.clone().setY(L.Y0); L.dreh0 = 0;
      L.blick = [L.p0.clone().addScaledVector(L.w, weit * 0.8).setY(0.8)];
      a.leichtWucht(L, L.p0, 1);
    },
    schritt(a, L) {
      const H = L.hops[L.nr];
      const k = Math.min(1, (L.t - L.t0) / H.T);
      const pos = L.von.clone().addScaledVector(L.w, H.d * k);
      pos.y = L.Y0 + 4 * H.h * k * (1 - k);
      a.leichtSetze(L, pos, um(L.q, -Math.PI * (L.dreh0 + H.dreh * weich(k))).multiply(L.qA));
      if (k < 1) return false;
      a.funkenSchauer(pos.clone().setY(0.03), 10 + 6 * L.nr, 2.2);
      a.qualm(pos.clone().setY(0.05), '#5a534c', 0.4);
      a.leichtAbriss(L, Math.ceil(L.teile.length * 0.15), (r) => r.multiplyScalar(1.4).add(new V(0, 1.3, 0)));
      a.comic(pos, L.def.worte[Math.min(L.nr, L.def.worte.length - 1)], 0.9 + 0.25 * L.nr, true);
      if (L.nr % 2) ton.zerstoert(); else ton.ramm(2 + L.nr);
      a.wackeln = Math.max(a.wackeln, 0.02 + 0.012 * L.nr);
      a.rumble(120, 0.5 + 0.2 * L.nr, 0.5);
      L.dreh0 += H.dreh;
      L.von = pos.setY(L.Y0);
      L.t0 = L.t;
      return ++L.nr >= L.hops.length;
    },
  },

  // Säge: Funken laufen einmal der Länge nach über den Bot, dann fallen beide Hälften zur Seite
  saege: {
    start(a, L) {
      L.T = 0.85;
      L.boden = L.p0.clone().setY(L.Y0);
      a.leichtWucht(L, L.p0, 0.8);
    },
    schritt(a, L) {
      a.leichtSetze(L, L.p0.clone().lerp(L.boden, weich(L.t / 0.15)).add(new V(z() * 0.006, 0, z() * 0.006)), L.qA);
      const k = Math.min(1, L.t / L.T);
      if (k < 1) {
        const ort = L.boden.clone().addScaledVector(L.w, L.laenge * (0.5 - k)).setY(L.Y0 + L.bb.max.y * 0.8);
        a.funkenSchauer(ort, 3, 2.2);
        if (Math.random() < 0.2) a.splitter(ort, 1, 1.6, null, { farbe: L.farbe });
        if (Math.random() < 0.08) ton.treffer(3, 'schnitt');
        return false;
      }
      // Der Bot wird als zwei beschnittene Abbilder weitergeführt, das Original verschwindet
      const ge = a.gegner;
      ge.root.updateMatrixWorld(true);
      const mitte = L.boden.clone();
      const e = new THREE.Plane().setFromNormalAndCoplanarPoint(L.q.clone(), mitte);
      a.fStuecke ||= [];
      for (const sg of [1, -1]) {
        a.fStueck(ge.root, {
          ebenen: [sg > 0 ? e.clone() : e.clone().negate()],
          mitte: mitte.clone().addScaledVector(L.q, sg * 0.02),
          v: L.q.clone().multiplyScalar(sg * 0.7).add(new V(0, 0.9, 0)),
          w: L.w.clone().multiplyScalar(-sg * 5),
          bodenY: L.Y0, gleiter: true,
        });
      }
      ge.root.visible = false;
      a.funkenSchauer(mitte.clone().setY(L.Y0 + 0.05), 24, 3);
      a.comic(mitte, L.def.worte[1], 1.3, true);
      ton.zerstoert();
      a.wackeln = Math.max(a.wackeln, 0.035);
      a.rumble(180, 0.6, 0.6);
      return true;
    },
  },

  // Crusher: drei Stöße, mit jedem wird er flacher und breiter, an den Seiten platzen Teile ab
  crusher: {
    start(a, L) {
      L.stufen = [0.66, 0.46, 0.3];
      L.nr = 0; L.s = 1; L.t0 = 0;
      a.leichtWucht(L, L.p0, 0.8);
    },
    schritt(a, L) {
      const TAKT = 0.42;
      if (L.getan !== L.nr) {
        // Jeder Stoß kracht gleich zu Beginn, dann gibt der Bot nach
        L.getan = L.nr;
        const oben = L.p0.clone().setY(L.Y0 + L.bb.max.y * L.s);
        a.funkenSchauer(oben, 12, 2);
        a.leichtAbriss(L, Math.ceil(L.teile.length * 0.15), (r) => r.multiplyScalar(2).add(new V(0, 0.5, 0)));
        a.comic(oben, L.def.worte[Math.min(L.nr, L.def.worte.length - 1)], 0.9 + 0.2 * L.nr, true);
        ton.treffer(5, 'druck');
        if (L.nr === L.stufen.length - 1) { ton.zerstoert(); a.qualm(oben, '#3a3633', 0.5); }
        a.wackeln = Math.max(a.wackeln, 0.02 + 0.01 * L.nr);
        a.rumble(140, 0.5 + 0.2 * L.nr, 0.5);
      }
      const soll = L.stufen[L.nr];
      const s = L.s + (soll - L.s) * weich((L.t - L.t0) / 0.12);
      a.gegner.root.scale.set(1 + (1 - s) * 0.35, s, 1 + (1 - s) * 0.25);
      a.leichtSetze(L, L.p0.clone().setY(L.Y0 + L.bb.min.y * (1 - s)), L.qA, { sinken: true }); // Unterkante bleibt, wo sie war
      if (L.t - L.t0 < TAKT) return false;
      L.s = soll; L.t0 = L.t;
      return ++L.nr >= L.stufen.length;
    },
  },

  // Hammer: zwei Schläge von oben, mit jedem sackt er tiefer in den Boden – am Ende steckt er ein Drittel tief drin
  hammer: {
    start(a, L) {
      L.tiefen = [0.14, 0.32].map((x) => x * (L.bb.max.y - L.bb.min.y));
      L.nr = 0; L.tief = 0; L.t0 = 0;
      a.leichtSchlag(L);
    },
    schritt(a, L) {
      const soll = L.tiefen[Math.min(L.nr, L.tiefen.length - 1)];
      const k = weich((L.t - L.t0) / 0.08);
      const tief = L.tief + (soll - L.tief) * k;
      const kipp = um(L.q, 0.12 * (L.nr + k)); // jeder Schlag drückt ihn ein Stück schiefer hinein
      a.leichtSetze(L, L.p0.clone().setY(L.Y0 - tief), kipp.multiply(L.qA), { sinken: true });
      if (L.t - L.t0 < 0.6) return false;
      L.tief = soll; L.t0 = L.t;
      if (++L.nr >= L.tiefen.length) return true;
      a.leichtSchlag(L);
      return false;
    },
  },

  // Ohne Waffe: mit voller Wucht an die Bande geschoben – dort knallt er hoch und alles fliegt ab
  keine: {
    start(a, L) {
      const s = Math.max(0.1, bisBande(L.p0, L.w, L.A) - L.rad);
      L.ziel = L.p0.clone().addScaledVector(L.w, s).setY(L.Y0);
      L.T = clamp(s / 3.5, 0.15, 0.55);
      L.blick = [L.ziel.clone().addScaledVector(L.w, L.rad).setY(0.5)];
      a.leichtWucht(L, L.p0, 1);
    },
    schritt(a, L) {
      const k = Math.min(1, L.t / L.T);
      const pos = L.p0.clone().lerp(L.ziel, k * k);
      pos.y = L.Y0 + (L.p0.y - L.Y0) * (1 - k);
      if (k < 1) { a.leichtSetze(L, pos, um(HOCH, 2.5 * L.t).multiply(L.qA)); return false; }
      // An der Bande richtet er sich auf, die Nase nach oben
      const auf = weich((L.t - L.T) / 0.2);
      a.leichtSetze(L, pos.clone().add(new V(0, L.rad * 0.5 * auf, 0)), um(L.q, -1.1 * auf).multiply(um(HOCH, 2.5 * L.T)).multiply(L.qA));
      if (!L.knall) {
        L.knall = true;
        const wand = pos.clone().addScaledVector(L.w, L.rad).setY(0.2);
        a.funkenSchauer(wand, 28, 3);
        a.comic(wand, L.def.worte[0], 1.4, true);
        a.leichtAbriss(L, Math.ceil(L.teile.length * 0.6), (r) => r.multiplyScalar(1.3).addScaledVector(L.w, -2).add(new V(0, 1.3, 0)));
        ton.zerstoert(); ton.ramm(4);
        a.wackeln = Math.max(a.wackeln, 0.05);
        a.rumble(220, 0.9, 0.7);
      }
      return L.t - L.T > 0.25;
    },
  },
};

export function leichtFinisherMixin(cfg) {
  return {
    // Trifft der Spieler den Besiegten, während der große Finisher noch nicht scharf ist?
    // Je Bild, solange der Gegner K.o. liegt: Fährt der eigene Bot ihn an, ist das der Finisher – egal ob die Waffe
    // Schaden macht, an der Panzerung abprallt oder ob es nur ein Rempler ist. Welcher Ablauf kommt, entscheidet die Waffe:
    // Ist sie noch heil, ihr eigener, sonst der Bandencheck.
    leichtPruefen() {
      if (!this.ausstehend || this.finisher || this.leicht || this.koAlter < AB_KO) return false;
      if (this.bots.length > 2 || !this.spieler || !this.gegner) return false;
      const sp = this.spieler, ge = this.gegner;
      // Der Spieler muss selbst fahren (vor- oder rückwärts) – liegt der Besiegte nur an, passiert nichts
      if (Math.abs(sp.gasF || 0) < 0.2) return false;
      const a = sp.pose().pos, b = ge.pose().pos;
      const r = (x) => Math.hypot(x.zonenInfo.L, x.zonenInfo.B) * 0.0005 + 0.05;
      if (Math.hypot(a.x - b.x, a.z - b.z) >= r(sp) + r(ge)) return false;
      const pw = sp.zonenInfo.profil.waffe || {};
      const heil = sp.waffen.some((W) => W.zone === 'waffe' && W.rt.alive) || sp.arme.some((x) => !x.heck && x.rt.alive);
      this.leichtStart(FINISHER[pw.typ]?.leicht && heil ? pw.typ : 'keine');
      return true;
    },

    leichtStart(typ) {
      const ge = this.gegner, sp = this.spieler, R = this.R;
      const def = FINISHER[typ].leicht;
      const { pos: p0, quat: q0 } = ge.pose();
      const pS = sp.pose().pos;
      let w = new V(p0.x - pS.x, 0, p0.z - pS.z);
      if (w.lengthSq() < 1e-4) w = new V(0, 0, -1).applyQuaternion(sp.pose().quat).setY(0);
      w.normalize();
      const bb = kasten(ge.root);
      ge.body.setBodyType(R.RigidBodyType.KinematicPositionBased, true);
      ge.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      ge.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      for (const t of ge.teile) for (const c of t.colliders || []) c.setSensor(true); // die Puppe stößt nichts mehr weg
      let farbe = null;
      ge.root.traverse((o) => {
        if (farbe || !o.isMesh || o.userData.kontur || !o.material?.color) return;
        const hsl = o.material.color.getHSL({});
        if (hsl.s > 0.25 && hsl.l > 0.2 && hsl.l < 0.8) farbe = o.material.color.clone();
      });
      const L = this.leicht = {
        typ, def, name: def.name, t: 0, ende: null, A: cfg.A,
        ecken: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new V(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z)),
        p0, q0, qA: aufrecht(q0), w, q: new V(-w.z, 0, w.x), Y0: ge.startPos.y, bb,
        rad: Math.max(-bb.min.x, bb.max.x, -bb.min.z, bb.max.z), laenge: bb.max.z - bb.min.z, hoehe: bb.max.y - bb.min.y,
        teile: ge.teile.filter((t) => t.alive && t.art !== 'arm').sort(() => Math.random() - 0.5),
        farbe: farbe || new THREE.Color('#9aa0a8'),
      };
      ge.aussetzerBis = Infinity;
      this.finisherBox.classList.add('versteckt');
      this.mitteBlitz(def.name.toUpperCase());
      this.meldung(`FINISH „${def.name}“! ${sp.name} macht ${ge.name} fertig`, 'spieler');
      kommentar.melde('finisher', { f: def.name, ge });
      ABLAUF[typ].start(this, L);
    },

    // Je Bild aus simuliere(): den Gegner weiterführen; ist der Ablauf durch, nach kurzer Pause der Sieg
    leichtSchritt(dt) {
      const L = this.leicht;
      L.t += dt;
      if (L.ende === null) {
        if (ABLAUF[L.typ].schritt(this, L)) { L.ende = L.t; L.blick = null; } // Kamera darf wieder heran
        return;
      }
      if (L.t - L.ende < NACH) return;
      const e = this.ausstehend;
      this.leicht = null;
      this.beenden({ ...e, art: 'Finisher', leicht: true, grund: `wurde per Finish „${L.name}“ erledigt` });
    },

    // Gegner führen. Er bleibt über dem Boden: Die tiefste Ecke seines Kastens darf nicht darunter – sonst versänke er
    // auf dem Rücken liegend halb im Boden (sein Ursprung sitzt unten). Hammer und Crusher setzen die Höhe selbst.
    leichtSetze(L, pos, quat, { sinken = false } = {}) {
      if (!sinken) {
        let unten = Infinity;
        for (const e of L.ecken) unten = Math.min(unten, ECKE.copy(e).applyQuaternion(quat).y);
        if (pos.y + unten < 0.003) pos.y = 0.003 - unten;
      }
      this.gegner.body.setNextKinematicTranslation(pos);
      this.gegner.body.setNextKinematicRotation(quat);
    },

    // Der erste Stoß: Funken, Lautwort, ein Wimpernschlag Stillstand
    leichtWucht(L, ort, stark) {
      const p = ort.clone().addScaledVector(L.w, -L.rad * 0.6);
      this.funkenSchauer(p, Math.round(14 * stark), 2.5 * stark);
      this.splitter(p, Math.round(4 * stark), 2.2, null, { farbe: L.farbe });
      this.comic(p, L.def.worte[0], stark, true);
      this.stopp = 0.1;
      this.wackeln = Math.max(this.wackeln, 0.03 * stark);
      this.rumble(160, 0.7, 0.6);
      this.jubel = Math.max(this.jubel, 0.9);
      const licht = this.blitze[0];
      licht.position.copy(p);
      licht.intensity = Math.max(licht.intensity, 2.5 * stark);
      ton.treffer(6, 'wucht');
    },

    // Hammerschlag von oben: Riss im Boden, Staubring, Teile springen weg
    leichtSchlag(L) {
      const p = L.p0.clone().setY(L.Y0 + L.bb.max.y);
      const boden = L.p0.clone().setY(0.02);
      this.funkenSchauer(p, 18, 2.6);
      this.brandfleck(boden, 0.25 + 0.1 * L.nr);
      for (let i = 0; i < 5; i++) this.qualm(boden.clone().add(new V(Math.cos(i * 1.26) * L.rad, 0.03, Math.sin(i * 1.26) * L.rad)), '#7d746a', 0.45);
      this.leichtAbriss(L, 2, (r) => r.multiplyScalar(1.8).add(new V(0, 1, 0))); // nur Kleinzeug – der Rest soll sichtbar im Boden stecken
      this.comic(p, L.def.worte[Math.min(L.nr, L.def.worte.length - 1)], 1.1 + 0.3 * L.nr, true);
      if (L.nr) ton.zerstoert(); else ton.treffer(6, 'wucht');
      this.stopp = 0.08;
      this.wackeln = Math.max(this.wackeln, 0.04 + 0.02 * L.nr);
      this.rumble(200, 0.8, 0.7);
      this.jubel = Math.max(this.jubel, 1);
    },

    // Die nächsten Teile abreißen; ein Rest bleibt dran, damit noch ein Wrack zu sehen ist
    leichtAbriss(L, anzahl, richtung) {
      const ge = this.gegner, mitte = ge.pose().pos;
      const rest = Math.ceil(L.teile.length * 0.25);
      for (let n = 0; n < anzahl && L.teile.length > rest;) {
        const rt = L.teile.shift();
        if (!rt.alive) continue;
        const ort = ge.teilWelt(rt);
        const raus = ort.clone().sub(mitte).setY(0);
        if (raus.lengthSq() < 1e-6) raus.set(z(), 0, z());
        ge.zerstoere(rt, richtung(raus.normalize()), 'zerstoert', false);
        this.funkenSchauer(ort, 6, 2);
        n++;
      }
    },

    // Alles fliegt ab, das Wrack verschwindet
    leichtZerlegen(L, ort, richtung) {
      const ge = this.gegner, m = ge.pose().pos;
      for (const rt of ge.teile) {
        if (!rt.alive) continue;
        const r = ge.teilWelt(rt).sub(m);
        if (r.lengthSq() < 1e-6) r.set(z(), 0.5, z());
        ge.zerstoere(rt, richtung(r.normalize()), 'zerstoert', false);
      }
      L.teile = [];
      ge.root.visible = false;
      this.explosion(ort, 1.2);
      this.brandfleck(ort.clone().setY(0), 0.3);
      ton.krit();
      this.wackeln = Math.max(this.wackeln, 0.06);
      this.rumble(300, 1, 0.8);
      this.jubel = 1.3;
    },
  };
}
