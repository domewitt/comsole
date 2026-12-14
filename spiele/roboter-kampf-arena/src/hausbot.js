// Hausbots: zwei echte, sehr starke Roboter – einer mit Kreissäge, einer mit Axt. Jeder patrouilliert in seiner Ecke.
// Fährt jemand in die Ecke, nimmt der Hausbot die Verfolgung auf und erweitert dafür seinen Kreis. Erst wenn der
// Eindringling den erweiterten Kreis verlässt, dreht er um und fährt zurück. Nach einem richtigen Treffer lässt er
// von selbst ab und zieht sich für ein paar Sekunden in seine Ecke zurück.
import * as THREE from 'three';
import { Bot } from './bot.js';
import { generiereBot, STANDARD_KONFIG } from './module.js';
import { el } from './ui.js';
import { balance } from './balance.js';

const V = THREE.Vector3;
export const HAUS_REICHWEITE = 0.78;  // bewachte Ecke: wer hier hineinfährt, wird verfolgt
export const HAUS_JAGD = 1.65;        // erweiterter Kreis: so weit folgt der Hausbot
const HAUS_TREFFER = 7;                // so viel Schaden zählt als „richtig getroffen“ – danach lässt der Hausbot ab
const HAUS_RUHE = 6;                   // Sekunden Rückzug nach einem Treffer
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function bauplan(art, stufe) {
  const t = clamp(3 + Math.floor(stufe / 12), 3, 5);
  const k = {
    ...STANDARD_KONFIG, chassis: 'breit', antrieb: 'kraft1', akku: 'gross', steuerung: 'kreisel', material: 'stahl', front: 'keil',
    waffe: `${art === 'saege' ? 'saege' : 'hammer'}${t}`, heckwaffe: 'keine', aufrichter: 'katapult', radschutz: 'voll', magnet: 'magnet1', extras: [], uebersetzung: -1,
    panzer: { front: 3, links: 3, rechts: 3, heck: 3, deckel: 3, waffe: 3, akku: 3, steuerung: 3 },
    deko: [{ typ: 'blinklicht', groesse: 1.3, farbe: '#ff8a1f', x: 0, z: 0.55 }, { typ: 'stacheln', groesse: 1, farbe: '#8d9096', x: 0, z: 0.9 }],
  };
  const bp = generiereBot(k, { name: art === 'saege' ? 'Hausbot Säge' : 'Hausbot Axt', nummer: 0, farbe: '#e0b23a', akzent: '#16181b' });
  // „Richtig richtig stark“: kräftiger Feinschliff, der mit der Stufe weiter wächst
  bp.tuning = { panzer: 5 + Math.floor(stufe / 3), waffe: 2 + Math.floor(stufe / 5), antrieb: 1, praezision: 2 };
  return bp;
}

// Winkel von a nach b um die Hochachse, positiv = rechts
const winkel = (a, b) => Math.atan2(a.x * b.z - a.z * b.x, a.x * b.x + a.z * b.z);

class HausPilot {
  constructor(bot, arena, heim) {
    this.bot = bot;
    this.arena = arena;
    this.heim = heim;
    this.ziel = null;
    this.runde = Math.random() * 6;
    this.puls = false;
    this.ruhe = 0;
    this.ab = 0;
  }

  // Schaden, den dieser Hausbot seinem Ziel seit Beginn der Verfolgung zugefügt hat
  ausgeteilt() {
    let summe = 0;
    const liste = this.ziel.ereignisse;
    for (let i = liste.length - 1; i >= 0 && liste[i].t >= this.ab; i--) {
      if (liste[i].von === this.bot.name && !liste[i].selbst) summe += liste[i].gesamt || 0;
    }
    return summe;
  }

  update(dt) {
    const { bot, arena, heim } = this;
    const pos = bot.pose().pos;
    const vorne = new V(0, 0, -1).applyQuaternion(bot.pose().quat).setY(0).normalize();
    const abstand = (p) => Math.hypot(p.x - heim.x, p.z - heim.z);
    // Verfolgung beginnt, wenn jemand in die Ecke fährt, und endet erst außerhalb des erweiterten Kreises
    if (this.ziel && (abstand(this.ziel.pose().pos) > HAUS_JAGD || this.ziel.ko)) this.ziel = null;
    this.ruhe -= dt;
    if (this.ziel && this.ausgeteilt() >= HAUS_TREFFER) {
      arena.meldung(`${bot.name} hat getroffen und zieht sich zurück`, 'info');
      this.ziel = null;
      this.ruhe = HAUS_RUHE;
    }
    if (!this.ziel && this.ruhe <= 0) {
      this.ziel = arena.bots.filter((b) => !b.ko && abstand(b.pose().pos) < HAUS_REICHWEITE)
        .sort((a, b) => a.pose().pos.distanceTo(pos) - b.pose().pos.distanceTo(pos))[0] || null;
      if (this.ziel) this.ab = arena.zeit;
      if (this.ziel) arena.meldung(`${bot.name} nimmt ${this.ziel.name} aufs Korn`, 'info');
    }
    let punkt, eile;
    if (this.ziel) {
      punkt = this.ziel.pose().pos;
      eile = 1;
    } else {
      // Patrouille: kleine Runde um den Heimatpunkt
      this.runde += dt * 0.9;
      const r = 0.32;
      punkt = new V(heim.x + Math.cos(this.runde) * r, 0, heim.z + Math.sin(this.runde) * r);
      eile = this.ruhe > 0 ? 1 : abstand(pos) > 0.6 ? 0.9 : 0.45;
    }
    const richtung = punkt.clone().sub(pos).setY(0);
    const fehler = winkel(vorne, richtung.normalize());
    const cos = Math.cos(fehler);
    this.puls = !this.puls;
    return {
      gas: eile * (cos > 0.5 ? 1 : cos > 0 ? 0.4 : -0.25),
      lenk: clamp(fehler * 2.6, -1, 1),
      waffe: !!this.ziel,
      arm: !!this.ziel && bot.inArmZone(this.ziel) && this.puls,
      aufrichten: false,
    };
  }
}

export function baueHausbot(arena, x, z, stufe, art) {
  // Heimatpunkt etwas aus der Ecke herausgerückt, Blick zur Arenamitte
  const heim = new V(x * 0.86, 0, z * 0.86);
  const bot = new Bot(arena, bauplan(art, stufe), arena.app.kat, { x: heim.x, z: heim.z, yaw: Math.atan2(heim.x, heim.z) }, 'haus');
  bot.istHaus = true;
  // Man kämpft nebenbei noch gegen den eigentlichen Gegner – darum halten Hausbots nur einen Teil dessen aus, was ihre Panzerung hergäbe
  for (const z of Object.values(bot.zonen)) { z.max = Math.max(1, Math.round(z.max * balance.global.hausLeben)); z.hp = z.max; }
  // … und schwache Treffer prallen nicht ganz so leicht ab wie an einem normalen Bot mit derselben Panzerung
  bot.wk.abprall = bot.wk.abprall.map((x) => x * balance.global.hausAbprall);
  // Die Säge schneidet fein und prallt an Stahl Stufe 3 sonst fast immer ab – an Hausbots gilt für sie nur ein Teil davon
  bot.wk.saegeAbprallMal = balance.global.hausSaege;
  bot.alive = true;
  bot.immobil = 0;
  bot.heim = heim;
  bot.ecke = new V(x, 0, z);
  bot.pilot = new HausPilot(bot, arena, new V(x, 0, z));
  bot.label = el('div', { class: 'haus-label' }, el('span', {}, art === 'saege' ? 'Säge' : 'Axt'), el('em', { class: 'haus-fp' }), el('div', { class: 'balken' }, el('div', { class: 'fuellung' })));
  arena.hud.append(bot.label);
  bot.labelUpdate = (kamera, w, h) => {
    if (!bot.alive) return;
    const v = bot.pose().pos.setY(0.3).project(kamera);
    bot.label.style.transform = `translate(${(v.x + 1) / 2 * w}px, ${(1 - v.y) / 2 * h}px) translate(-50%, -100%)`;
    bot.label.lastChild.firstChild.style.width = `${bot.integritaet() * 100}%`;
    const fp = `FP ×${arena.hausMalNaechst()}`;
    if (bot.label.children[1].textContent !== fp) bot.label.children[1].textContent = fp;
  };
  const entfernen = bot.entfernen.bind(bot);
  bot.entfernen = () => { entfernen(); bot.label.remove(); };
  return bot;
}
