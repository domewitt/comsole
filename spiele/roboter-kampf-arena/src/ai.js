// Computer-Pilot mit 5 Stufen. Ein Pilot für alle Bots; Unterschiede nur über Stufe und Bauweise.
import * as THREE from 'three';
import { PILOT_STUFEN } from './data.js';

const V = THREE.Vector3;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function zufall(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Winkel von a nach b um die Hochachse, positiv = rechts
function winkel(a, b) {
  return Math.atan2(a.x * b.z - a.z * b.x, a.x * b.x + a.z * b.z);
}

export class Pilot {
  constructor(stufe, bot, gegner, arena, seed = 1) {
    this.p = PILOT_STUFEN[stufe - 1];
    this.stufe = stufe;
    this.bot = bot;
    this.gegner = gegner;
    this.arena = arena;
    this.rnd = zufall(seed);
    this.zeit = 0;
    this.verlauf = [];
    this.rauschen = 0;
    this.modus = null;
    this.modusBis = 0;
    this.steckt = 0;
    this.seite = this.rnd() < 0.5 ? -1 : 1;
    this.letzterTreffer = 0;
    // Fahrweise der Gegnerklasse (src/gegnerTypen.js): schieber, lauer, hitrun – sonst jagt der Pilot einfach
    this.art = bot.bp?.verhalten || null;
    // Eigene Kampfweise des einzelnen Gegners (src/besetzung.js) – legt sich über die Fahrweise der Klasse
    this.eigen = bot.bp?.eigenart || null;
    if (this.eigen === 'lauer' || this.eigen === 'hitrun') { if (this.art !== 'schieber') this.art = this.eigen; this.eigen = null; }
    if (this.eigen === 'eck' && this.art !== 'schieber') this.art = 'lauer';
    if (this.eigen === 'konter' && this.art === 'lauer') this.art = null;
    this.lauerBis = 0;
    this.angriffBis = 0;
    this.phase = null;
    this.phaseBis = 0;
  }

  update(dt) {
    this.zeit += dt;
    const { bot, gegner, p } = this;
    const eigen = bot.pose();
    const pos = eigen.pos;
    const vorne = new V(0, 0, -1).applyQuaternion(eigen.quat);
    vorne.y = 0;
    vorne.normalize();
    this.pos = pos;
    this.vorne = vorne;

    // Wahrnehmung mit Reaktionszeit
    const gp = gegner.pose();
    this.verlauf.push({ t: this.zeit, pos: gp.pos.clone(), quat: gp.quat.clone() });
    while (this.verlauf.length > 2 && this.verlauf[1].t < this.zeit - p.delay) this.verlauf.shift();
    const sicht = this.verlauf[0];
    const ziel = sicht.pos.clone();
    const dist = Math.hypot(ziel.x - pos.x, ziel.z - pos.z);
    const grube = this.arena.grube;
    const grubenMitte = grube ? new V(grube.x, 0, grube.z) : null;

    let gas = 0, lenk = 0;
    let zielPunkt = ziel.clone();
    const hatWaffe = !!bot.waffe && bot.waffe.rt.alive;
    const energie = hatWaffe ? bot.waffenEnergie() / Math.max(bot.waffe.energie, 1) : 0;
    this.armWunsch = this.armSteuerung(dt);
    // Heckwaffe: löst aus, sobald der Gegner hinter dem Bot im Wirkbereich steht
    const hinten = bot.arme?.find((a) => a.heck && a.rt.alive);
    this.heckPuls = !this.heckPuls;
    // Heck-Flipper: halten zum Laden, loslassen, wenn der Gegner hinten draufsteht
    this.heckWunsch = !!hinten && (hinten.pneumatik && hinten.def.ausloesen === 'stoss'
      ? hinten.abkuehlen <= 0 && !(bot.inArmZone(gegner, 0, hinten) && bot.flipperKraft(hinten) >= 1)
      : bot.inArmZone(gegner, 0, hinten) && (hinten.def.ausloesen === 'halten' || this.heckPuls));
    // Heber und Klemmen kontrollieren den Gegner – sie schieben ihn wie ein Keil Richtung Grube
    const schiebtArm = bot.arm?.rt.alive && bot.arm.def.ausloesen === 'halten';

    // Feste Manöver (Rückzug, Freifahren)
    if (this.modus && this.zeit < this.modusBis) {
      if (this.modus === 'zurueck') return this.ausgabe(-1 * p.maxGas, this.seite * 0.4, dist, hatWaffe);
      if (this.modus === 'frei') return this.ausgabe(-0.8, this.seite * 0.8, dist, hatWaffe);
      if (this.modus === 'zoegern') return this.ausgabe(0, 0, dist, hatWaffe);
      // Fahrfehler: Gas und Lenkung bleiben für die Dauer des Patzers stehen
      if (this.modus === 'patzer') return this.ausgabe(this.patzerGas, this.patzerLenk, dist, hatWaffe);
    }
    this.modus = null;

    // Schieber-Klassen drücken auch ohne Grube: an die nächste Bande, dort macht Allrad Schaden
    const schieberArt = this.art === 'schieber';
    const druckZiel = grubenMitte || (schieberArt ? this.bandenPunkt(ziel) : null);
    if (druckZiel && (schieberArt || ((!hatWaffe || schiebtArm) && p.schieben)) && !(bot.arm?.rt.alive && bot.arm.def.ausloesen === 'stoss')) {
      // Schieber: hinter den Gegner fahren, dann Richtung Grube (bzw. Bande) schieben
      const zurGrube = druckZiel.clone().sub(ziel).setY(0);
      if (zurGrube.length() > 0.05) {
        zurGrube.normalize();
        const anfahrt = ziel.clone().addScaledVector(zurGrube, -0.24);
        const zuGegner = ziel.clone().sub(pos).setY(0).normalize();
        const ausgerichtet = zuGegner.dot(zurGrube) > 0.8;
        zielPunkt = ausgerichtet || dist < 0.2 ? ziel.clone().addScaledVector(zurGrube, 0.1) : anfahrt;
      }
    } else if (hatWaffe) {
      if (p.aufladen && energie < 0.6 && dist < 0.55) {
        // Waffe erst hochfahren lassen: seitlich ausweichen
        const weg = pos.clone().sub(ziel).setY(0).normalize();
        const seitlich = new V(-weg.z, 0, weg.x).multiplyScalar(this.seite);
        zielPunkt = pos.clone().addScaledVector(weg, 0.3).addScaledVector(seitlich, 0.3);
      } else if ((p.flanke || this.art === 'hitrun') && dist > 0.35) {
        const gRechts = new V(1, 0, 0).applyQuaternion(sicht.quat).setY(0).normalize();
        zielPunkt = ziel.clone().addScaledVector(gRechts, 0.15 * this.seite);
      }
    }

    // Eigene Kampfweise: verschiebt den Zielpunkt (und später das Gas)
    let gasMal = 1, gasMin = null;
    const weise = this.modus ? null : this.eigen;
    const zumGegner = ziel.clone().sub(pos).setY(0);
    const quer = new V(-zumGegner.z, 0, zumGegner.x).normalize();
    if (weise === 'zickzack' && dist > 0.3) {
      // Schlängelt sich heran: schwer vorherzusagen, schwer zu treffen
      zielPunkt.addScaledVector(quer, Math.sin(this.zeit * 3.2) * Math.min(0.28, dist * 0.45));
    } else if (weise === 'kreisel') {
      // Umkreist den Gegner auf Abstand und sticht alle paar Sekunden hinein
      if (this.zeit > this.phaseBis) {
        this.phase = this.phase === 'stich' ? 'kreis' : 'stich';
        this.phaseBis = this.zeit + (this.phase === 'stich' ? 1.4 : 2 + this.rnd() * 1.5);
        if (this.phase === 'kreis') this.seite = this.rnd() < 0.7 ? this.seite : -this.seite;
      }
      if (this.phase === 'kreis' && dist < 1.2) {
        const weg = zumGegner.clone().normalize().negate();
        zielPunkt = ziel.clone().addScaledVector(weg, 0.55).addScaledVector(quer, 0.45 * this.seite);
      }
    } else if (weise === 'anlauf' && !(this.art === 'schieber' && dist < 0.35)) {
      // Holt Abstand, dreht und kommt mit Vollgas – nach dem Aufprall wieder raus
      if (this.phase !== 'rein' && this.phase !== 'raus') this.phase = 'raus';
      if (this.phase === 'raus') {
        const weg = zumGegner.clone().normalize().negate();
        zielPunkt = pos.clone().addScaledVector(weg, 0.4).addScaledVector(quer, 0.25 * this.seite);
        if (dist > 0.95 || this.zeit > this.phaseBis) { this.phase = 'rein'; this.phaseBis = this.zeit + 2.6; }
      } else {
        gasMin = 1;
        if (dist < 0.22 || this.zeit > this.phaseBis) { this.phase = 'raus'; this.phaseBis = this.zeit + 2.2; this.seite = -this.seite; }
      }
    } else if (weise === 'flanke' && dist > 0.25) {
      // Sucht immer Seite und Heck: fährt um den Gegner herum
      const gRechts = new V(1, 0, 0).applyQuaternion(sicht.quat).setY(0).normalize();
      const gHinten = new V(0, 0, 1).applyQuaternion(sicht.quat).setY(0).normalize();
      zielPunkt = ziel.clone().addScaledVector(gRechts, 0.22 * this.seite).addScaledVector(gHinten, 0.18);
    } else if (weise === 'konter') {
      // Lässt dich kommen: setzt zurück, solange du anrollst, und schlägt zu, wenn du nah bist
      const gv = this.verlauf.length > 2 ? this.verlauf[this.verlauf.length - 1].pos.clone().sub(this.verlauf[this.verlauf.length - 2].pos) : new V();
      const kommt = gv.setY(0).dot(zumGegner.clone().normalize().negate()) > 0.002;
      if (dist > 0.4 && dist < 1.1 && kommt) gasMal = -0.6;
    } else if (weise === 'eck' && dist > 0.6) {
      // Hält sich an der nächsten Bande und wartet dort mit der Front zum Gegner
      this.eckPunkt ||= Math.abs(pos.x) > Math.abs(pos.z) ? new V(Math.sign(pos.x || 1) * 1.3, 0, clamp(pos.z, -0.9, 0.9)) : new V(clamp(pos.x, -0.9, 0.9), 0, Math.sign(pos.z || 1) * 1.3);
      zielPunkt = this.eckPunkt.clone();
    } else if (weise === 'stur') gasMin = 0.9;

    // Vorhalten: Gegnerbewegung grob mitnehmen
    if (this.stufe >= 4 && this.verlauf.length > 2) {
      const a = this.verlauf[this.verlauf.length - 2], b = this.verlauf[this.verlauf.length - 1];
      if (b.t > a.t) zielPunkt.addScaledVector(b.pos.clone().sub(a.pos).divideScalar(b.t - a.t), Math.min(dist, 0.6) * 0.25);
    }

    this.rauschen = clamp(this.rauschen + (this.rnd() - 0.5) * dt * 6, -1, 1);
    const richtung = zielPunkt.clone().sub(pos).setY(0);
    let fehler = winkel(vorne, richtung.normalize()) + this.rauschen * p.rauschen;
    lenk = clamp(fehler * p.lenk, -1, 1);
    const cos = Math.cos(fehler);
    gas = p.maxGas * (cos > 0.5 ? 1 : cos > 0 ? 0.45 : -0.25);
    if (gasMin !== null && cos > 0) gas = Math.max(gas, p.maxGas * gasMin);
    if (gasMal < 0) gas = p.maxGas * gasMal;
    // Wer an der Bande wartet, dreht dort die Front zum Gegner
    if (weise === 'eck' && dist > 0.6 && Math.hypot(zielPunkt.x - pos.x, zielPunkt.z - pos.z) < 0.18) {
      lenk = clamp(winkel(vorne, zumGegner.clone().normalize()) * p.lenk, -1, 1);
      gas = 0;
    }
    // Lauerer (Flipper, Axt): Front zum Gegner drehen und abwarten, bis er nah ist – nach ein paar Sekunden Geduld doch angreifen
    if (this.art === 'lauer') {
      if (dist < 0.55 || this.zeit < this.angriffBis) this.lauerBis = 0;
      else {
        this.lauerBis ||= this.zeit + 3 + this.rnd() * 2.5;
        if (this.zeit > this.lauerBis) { this.angriffBis = this.zeit + 2.5; this.lauerBis = 0; }
        else gas *= cos > 0.9 ? 0.15 : 0.05;
      }
    }

    // Festgefahren? (Wer mit der Säge festgebissen ist, steht absichtlich still)
    const lv = bot.body.linvel();
    const saegt = hatWaffe && bot.waffe.typ === 'saege', beisst = saegt && !!bot.waffe.festBiss;
    if (Math.hypot(lv.x, lv.z) < 0.05 && Math.abs(gas) > 0.4 && !beisst) this.steckt += dt; else this.steckt = 0;
    if (this.steckt > (p.steckZeit ?? 0.9)) {
      this.steckt = 0;
      this.seite = -this.seite;
      return this.manoever('frei', 0.6, dist, hatWaffe);
    }

    // Nach eigenem Treffer kurz zurück, damit die Waffe wieder hochdreht – die Wespe haut richtig ab und kommt von der Seite wieder.
    // Die Säge nicht: Sie bleibt dran und sägt sich hinein.
    if ((p.rueckzug || this.art === 'hitrun') && this.eigen !== 'stur' && !saegt && bot.statistik.treffer > this.letzterTreffer) {
      this.letzterTreffer = bot.statistik.treffer;
      if (this.art === 'hitrun') this.seite = -this.seite;
      return this.manoever('zurueck', this.art === 'hitrun' ? 0.7 + this.rnd() * 0.4 : 0.35, dist, hatWaffe);
    }
    this.letzterTreffer = bot.statistik.treffer;

    if (p.zoegern && this.eigen !== 'stur' && this.rnd() < p.zoegern * dt) return this.manoever('zoegern', 0.5, dist, hatWaffe);
    // Fahrfehler, wie sie Anfänger wirklich machen – je besser der Pilot, desto seltener
    if (p.patzer && this.rnd() < p.patzer * dt) {
      const art = this.rnd();
      const drehsinn = Math.sign(lenk) || this.seite;
      if (art < 0.3) {
        // Übersteuert: dreht weiter, obwohl die Nase schon stimmt
        this.patzerGas = gas * 0.5; this.patzerLenk = drehsinn;
        this.patzerName = 'übersteuert';
        return this.patzerStart(0.35 + this.rnd() * 0.45, dist, hatWaffe);
      }
      if (art < 0.55) {
        // Verlenkt: links und rechts verwechselt (passiert vor allem, wenn der Bot auf einen zufährt)
        this.patzerGas = gas; this.patzerLenk = -drehsinn * 0.8;
        this.patzerName = 'verlenkt';
        return this.patzerStart(0.3 + this.rnd() * 0.4, dist, hatWaffe);
      }
      if (art < 0.8) {
        // Bleibt auf dem Gas und fährt geradeaus weiter – am Gegner vorbei oder in die Wand
        this.patzerGas = 1; this.patzerLenk = (this.rnd() - 0.5) * 0.3;
        this.patzerName = 'vorbeigefahren';
        return this.patzerStart(0.6 + this.rnd() * 0.7, dist, hatWaffe);
      }
      // Erschrickt und setzt zurück, statt anzugreifen
      this.patzerGas = -0.7; this.patzerLenk = (this.rnd() - 0.5) * 1.2;
      this.patzerName = 'zurückgezuckt';
      return this.patzerStart(0.4 + this.rnd() * 0.5, dist, hatWaffe);
    }
    return this.ausgabe(gas, lenk, dist, hatWaffe);
  }

  // Punkt an der Bande hinter dem Gegner (von der Arenamitte aus gesehen) – dorthin drückt der Schieber
  bandenPunkt(ziel) {
    const raus = new V(ziel.x, 0, ziel.z);
    if (raus.lengthSq() < 0.04) raus.copy(ziel).sub(this.pos).setY(0);
    if (raus.lengthSq() < 1e-6) return null;
    raus.normalize();
    return ziel.clone().setY(0).addScaledVector(raus, 1.2);
  }

  patzerStart(dauer, dist, hatWaffe) {
    this.modus = 'patzer';
    this.modusBis = this.zeit + dauer * (this.p.patzerDauer || 1);
    this.patzer = (this.patzer || 0) + 1;
    return this.ausgabe(this.patzerGas, this.patzerLenk, dist, hatWaffe);
  }

  manoever(name, dauer, dist, hatWaffe) {
    this.modus = name;
    this.modusBis = this.zeit + dauer;
    return this.ausgabe(name === 'zoegern' ? 0 : -0.8, name === 'frei' ? this.seite * 0.8 : 0, dist, hatWaffe);
  }

  ausgabe(gas, lenk, dist, hatWaffe) {
    // Gefahren meiden (Grube, Bodensägen) – gilt auch für Rückzug und Freifahren
    const { pos, vorne, p } = this;
    const grube = this.arena.grube;
    const rand = this.stufe >= 3 ? 0.12 : 0.05;
    const gefahren = [];
    if (grube) gefahren.push({ x: grube.x, z: grube.z, nah: (q) => Math.abs(q.x - grube.x) < grube.halb + rand && Math.abs(q.z - grube.z) < grube.halb + rand });
    // Bewachte Ecken der Hausbots meiden, solange der Hausbot lebt
    for (const h of this.arena.hausbots || []) if (h.alive) gefahren.push({ x: h.ecke.x, z: h.ecke.z, nah: (q) => Math.hypot(q.x - h.ecke.x, q.z - h.ecke.z) < 0.8 + rand });
    for (const s of this.arena.saegen || []) gefahren.push({ x: s.x, z: s.z, nah: (q) => Math.hypot(q.x - s.x, q.z - s.z) < 0.11 + rand });
    if (p.grube) {
      const voraus = pos.clone().addScaledVector(vorne, 0.22 * Math.sign(gas || 1));
      const g = gefahren.find((x) => x.nah(voraus) || x.nah(pos));
      if (g) {
        // Gerade von der Gefahr weg: vorwärts oder rückwärts, je nachdem wie der Bot steht
        this.modus = null;
        const weg = new V(pos.x - g.x, 0, pos.z - g.z).normalize();
        const vorwaerts = vorne.dot(weg) >= 0;
        gas = vorwaerts ? 0.8 : -0.8;
        // Drehung im Uhrzeigersinn dreht Front und Heck gleich – daher kein Vorzeichenwechsel beim Rückwärtsfahren
        lenk = clamp(winkel(vorwaerts ? vorne : vorne.clone().negate(), weg) * 2, -1, 1);
      }
    }
    const waffe = (hatWaffe || !!this.bot.sonder) && (this.p.waffeDist >= 99 || dist < Math.max(this.p.waffeDist, this.bot.sonder?.typ === 'kanone' ? 1.8 : 0));
    // Drehende Waffen und Schieber sprinten beim Anlauf aus mittlerer Entfernung; Säge, Flipper, Axt und Crusher
    // schleichen sich ab der Stufe 2 die letzten Zentimeter heran und bleiben dran (Ruhe-Krit, kaum Abprall)
    const drehend = !this.bot.arm && (this.bot.zonenInfo?.profil?.waffe?.art ?? 'wucht') === 'wucht';
    const sprint = drehend && gas > 0.8 && Math.abs(lenk) < 0.3 && dist > 0.6 && dist < 1.6;
    const schleich = !drehend && this.stufe >= 2 && gas > 0 && dist < 0.45 && !this.modus;
    return { gas: clamp(gas, -1, 1), lenk: clamp(lenk, -1, 1), waffe, arm: !!this.armWunsch || this.kanoneWunsch(dist), armHeck: !!this.heckWunsch, sprint, schleich };
  }

  // Bolzenkanone: Der Pilot drückt selbst ab, sobald der Gegner vor dem Rohr steht – schwache Piloten zögern und verziehen
  kanoneWunsch(dist) {
    const S = this.bot.sonder;
    if (S?.typ !== 'kanone' || S.abkuehlen > 0 || dist > 1.7) { this.zielSeit = null; return false; }
    const zu = this.gegner.pose().pos.sub(this.pos).setY(0).normalize();
    const genau = zu.dot(this.vorne) > 0.975 - this.p.ausloeseFehler * 0.06;
    if (!genau) { this.zielSeit = null; return false; }
    this.zielSeit ??= this.zeit;
    return this.zeit - this.zielSeit > this.p.delay + 0.15;
  }

  // Gelenkwaffe auslösen, sobald der Gegner im Wirkbereich steht. Schwächere Piloten lösen auch mal ins Leere aus.
  armSteuerung(dt) {
    const { bot, gegner, p } = this;
    const A = bot.arm;
    if (!A?.rt.alive || A.heck) return false;
    const imZiel = bot.inArmZone(gegner);
    if (A.pneumatik && A.def.ausloesen === 'stoss') {
      // Flipper: Taste halten lädt, Loslassen wirft. Geworfen wird, sobald der Gegner draufsteht und
      // wenigstens die Nennkraft geladen ist; schwächere Piloten lassen auch mal ins Leere los.
      if (A.abkuehlen > 0) return false;
      // Steckt er in der Backe eines Crushers, hebelt er sie mit dem Wurf auf
      const gepackt = !!gegner.arme?.some((x) => x.griff === bot);
      const loslassen = ((imZiel || gepackt) && bot.flipperKraft(A) >= 1) || this.rnd() < p.ausloeseFehler * dt * 1.5;
      return !loslassen;
    }
    if (A.def.ausloesen === 'stoss') {
      // Pulsieren, damit jede neue Flanke einen Schlag auslöst; die Abkühlzeit begrenzt die Rate
      this.armPuls = !this.armPuls;
      return this.armPuls && (imZiel || this.rnd() < p.ausloeseFehler * dt * 3);
    }
    // Crusher: Hat er gepackt, hält er fest, bis gestochen ist und die Klemmregel löst
    if (A.crusher && A.griff) return true;
    // Crusher: Die Backe schon beim Anfahren zufahren lassen, damit beim Zupacken Kraft da ist
    if (imZiel || (A.crusher && (A.griff || bot.inArmZone(gegner, 0.3)))) {
      this.haltenSeit ??= this.zeit;
      const dauer = this.zeit - this.haltenSeit;
      // Der Crusher braucht Zeit, bis die Backe unten ist und drückt – also länger halten
      const halten = A.crusher ? 5.5 : 2.5;
      if (dauer > halten + 0.8) this.haltenSeit = this.zeit; // nach kurzer Pause neu ansetzen
      return dauer < halten;
    }
    this.haltenSeit = null;
    return false;
  }
}
