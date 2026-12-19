// Mitsehen in der CoMsole-Runde: Jedes Gast-Gerät zeigt den Kampf in der echten 3D-Arena – aus der Sicht seines Bots.
//
// Gerechnet wird weiter nur beim Gastgeber (die Physik läuft auf einem Gerät). Die Gäste bauen dieselbe Arena mit
// denselben Bots auf und führen sie wie Puppen nach dem, was der Gastgeber schickt:
//
//   Gastgeber → Gast   sende { t: 'kampf', nr, arena, liga, teams, plaetze … }   ein Kampf beginnt (oder läuft schon)
//                      sende { t: 'kbot', nr, i, bp, team, mensch, platz }       je Bot der Bauplan
//                      funke { t: 'z', nr, n, ms, zeit, cd, f, b, s? }            30-mal pro Sekunde: Lage aller Bots, Drehzahl
//                                                                                 der Waffen, Gelenkarme, was schon abgerissen
//                                                                                 ist; viermal pro Sekunde dazu (s) der Zustand
//                                                                                 der Sektionen fürs HUD
//                      sende/funke { t: 'fx', nr, ms, m, a, b? }                  ein Effekt: Treffer, Funken, Meldung, Explosion …
//                      sende { t: 'kende', nr }                                   der Kampf ist vorbei
//
// Beim Gast hängt der eigene Bot als „Spieler“ im HUD, die Kamera hält ihn im Blick, und darüber liegt die Touch-Steuerung
// der Arena (src/touch.js): Stick nach Himmelsrichtung, Waffe, Aufrichten, Boost, Langsam, Zurück. Was er drückt, geht
// wie bisher über runde.js als Controller an den Gastgeber ({ t: 'pad' }).
//
// Die Methoden landen auf Arena.prototype (siehe arena.js), `this` ist die Arena.
import * as THREE from 'three';
import { Bot } from './bot.js';
import { KNOPF } from './gamepad.js';
import { ZURUECK } from './touch.js';
import { el, einblendung } from './ui.js';
import { ton } from './sound.js';

const V = THREE.Vector3, Q = THREE.Quaternion;
const TAKT = 33;       // ms zwischen zwei Lagebildern
const LANGSAM = 250;   // ms zwischen zwei Zustandsbildern (Sektionen, Akku, Status)
const VERZUG = 70;     // ms, die der Gast hinter dem Gastgeber herläuft, damit er zwischen zwei Bildern gleiten kann
const STILLE = 1500;   // ms ohne Bild: „Warte auf den Gastgeber“
const AUS = 20000;     // ms ohne Bild: Kampf beim Gast beenden
// Effekte, die der Gastgeber weiterreicht. 1 = muss ankommen, 0 = darf verloren gehen (kommt gleich wieder)
const FX = { trefferEffekt: 1, schuss: 1, griffEffekt: 1, explosion: 1, meldung: 1, mitteBlitz: 1, comic: 1, welle: 1, grillStart: 1, funkenSchauer: 0, splitter: 0, brandfleck: 0, flammen: 0 };
// Läuft beim Gast von selbst (liest nur den Zustand der Bots) – was darin sprüht, wird nicht noch einmal geschickt
const LOKAL = ['rauchUpdate', 'grillUpdate'];

const bruecke = () => globalThis.RKA_RUNDE || null;
const r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000, r4 = (v) => Math.round(v * 10000) / 10000;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Welche Teile noch dran sind, als Hex-Text (vier Teile je Zeichen)
function maske(b) {
  let s = '', v = 0, n = 0;
  for (const t of b.teile) { v = (v << 1) | (t.alive ? 1 : 0); if (++n === 4) { s += v.toString(16); v = n = 0; } }
  return n ? s + (v << (4 - n)).toString(16) : s;
}
const dran = (s, i) => ((parseInt(s[i >> 2] || '0', 16) >> (3 - (i & 3))) & 1) === 1;

// Lage eines Bots (schnell)
function botStand(b) {
  const t = b.body.translation(), q = b.body.rotation();
  const K = b.aufrichter?.klappe;
  return [r3(t.x), r3(t.y), r3(t.z), r4(q.x), r4(q.y), r4(q.z), r4(q.w), maske(b), b.raus || b.alive === false ? 1 : 0,
    b.waffen.map((W) => Math.round(W.omega || 0)),
    b.arme.map((A) => { if (!A.body) return 0; const p = A.body.translation(), r = A.body.rotation(); return [r3(p.x), r3(p.y), r3(p.z), r4(r.x), r4(r.y), r4(r.z), r4(r.w)]; }),
    K ? [r2(K.t0), K.auf, K.halten, K.zu, K.winkel, K.ruck ? 1 : 0] : 0,
    b.sonder?.aktiv ? 1 : 0];
}

// Zustand eines Bots fürs HUD (langsam)
function botLangsam(b) {
  const A = b.arm, S = b.sonder;
  let fahren = true, status = [];
  try { fahren = b.kannFahren(); status = b.statusTexte(); } catch { /* Wrack */ }
  return [Object.values(b.zonen).map((z) => [Math.round(z.hp * 10) / 10, (z.lose ? 1 : 0) | (z.verbogen ? 2 : 0)]),
    r3(b.akkuJ / Math.max(b.akkuMaxJ, 1)), status, r2(b.immobil || 0), r2(b.festZeit || 0), r2(b.pinZeit || 0),
    b.zustand?.diagnose?.code || 0, b.brennt() ? 1 : 0, fahren ? 1 : 0,
    A ? [A.aktiv ? 1 : 0, r2(Math.max(0, A.abkuehlen || 0)), Number.isFinite(A.gas) ? A.gas : -1] : 0,
    S ? [r2(Math.max(0, S.abkuehlen || 0))] : 0];
}

export function mitsehenMixin() {
  return {
    // ====================== Gastgeber ======================

    // Kampf an die Gäste schicken. Ohne `an`: ein neuer Kampf beginnt (aus start()). Mit `an`: Ein Gast ist mitten im
    // Kampf dazugekommen oder hat neu geladen und bekommt den laufenden Kampf nachgereicht.
    mitKampfSenden(an) {
      const b = bruecke();
      if (!b || b.rolle !== 'gastgeber' || !b.an() || !this.laeuft || this.kampf?.art !== 'mehr') return;
      if (an === undefined) {
        this.mitNr = Math.floor(Date.now() / 100) % 1e9;
        this.mitSeq = 0; this.mitZeit = 0; this.mitLangsam = 0;
        this.mitAn = true;
        this.mitFxEinbauen();
      }
      if (!this.mitAn) return;
      const nr = this.mitNr, n = this.bots.length;
      b.sende({ t: 'kampf', nr, arena: this.arenaId, liga: this.liga, teams: this.kampf.teams, stufe: this.kampf.stufe ?? 1, name: this.kampf.name || '', anzahl: n,
        plaetze: this.plaetze.slice(0, n).map((p) => [p.x, p.z, p.yaw]) }, an);
      this.bots.forEach((bot, i) => b.sende({ t: 'kbot', nr, i, bp: bot.bp, team: bot.teamNr, mensch: bot.mensch ?? null, platz: this.kampf.liste[i]?.platz ?? null }, an));
    },

    // Einmal pro Bild (auch in der Pause): Lage aller Bots an die Gäste
    mitTakt() {
      if (!this.mitAn) return;
      const b = bruecke();
      if (!b || !b.an() || !(this.laeuft || this.siegerShow)) {
        this.mitAn = false;
        b?.sende({ t: 'kende', nr: this.mitNr });
        return;
      }
      const jetzt = performance.now();
      if (jetzt - this.mitZeit < TAKT) return;
      this.mitZeit = jetzt;
      const alle = [...this.bots, ...this.hausbots];
      const d = { t: 'z', nr: this.mitNr, n: ++this.mitSeq, ms: Math.round(jetzt), zeit: r3(this.zeit), cd: r2(Math.max(0, this.countdown)),
        f: (this.intro ? 1 : 0) | (this.pause ? 2 : 0) | (this.siegerShow ? 4 : 0), b: alle.map(botStand) };
      if (jetzt - this.mitLangsam >= LANGSAM) { this.mitLangsam = jetzt; d.s = alle.map(botLangsam); }
      b.funke(d);
    },

    // Effekte abgreifen: Ruft der Kampf eine der Effekt-Methoden auf, geht derselbe Aufruf an die Gäste. Nur der äußerste
    // zählt – was ein Effekt selbst wieder auslöst (ein Treffer sprüht Funken), macht der Gast beim Nachspielen allein.
    mitFxEinbauen() {
      if (!this.mitFxDa) {
        this.mitFxDa = true;
        let tiefe = 0;
        const A = this;
        const huelle = (name, senden) => {
          const orig = A[name];
          A[name] = function (...a) {
            if (senden && !tiefe && A.mitAn) A.mitFx(name, a);
            tiefe++;
            try { return orig.apply(A, a); } finally { tiefe--; }
          };
        };
        for (const name of Object.keys(FX)) huelle(name, true);
        for (const name of LOKAL) huelle(name, false);
      }
      // Narben (Schnitte, Dellen) sitzen am Bot
      [...this.bots, ...this.hausbots].forEach((bot, i) => {
        const orig = bot.narbe;
        bot.narbe = (...a) => { if (this.mitAn) this.mitFx('narbe', a, i); return orig.apply(bot, a); };
      });
    },

    mitFx(name, a, bot) {
      const b = bruecke();
      if (!b) return;
      const jetzt = performance.now();
      let sicher = FX[name] || 0;
      // Säge und Crusher treffen ununterbrochen – das darf verloren gehen
      if (name === 'trefferEffekt' && (a[4]?.leise || a[4]?.art === 'schnitt')) sicher = 0;
      // Der Flammenwerfer sprüht in jedem Rechenschritt: nur etwa 16-mal pro Sekunde weitersagen
      if (name === 'flammen') { if (jetzt - (this.mitFlamme || 0) < 60) return; this.mitFlamme = jetzt; }
      // Gegen eine Flut (Dauerfeuer von sechs Bots): pro Sekunde höchstens so viele
      const F = this.mitFlut ||= { ab: jetzt, n: 0 };
      if (jetzt - F.ab > 1000) { F.ab = jetzt; F.n = 0; }
      if (++F.n > (sicher ? 80 : 30)) return;
      const d = { t: 'fx', nr: this.mitNr, ms: Math.round(jetzt), m: name, a: a.map((x) => this.mitPack(x, 0)) };
      if (bot !== undefined) d.b = bot;
      if (sicher) b.sende(d); else b.funke(d);
    },

    // Argumente eines Effekts für die Leitung: Punkte, Farben und Bots bekommen eine Marke, alles andere bleibt JSON
    mitPack(v, tiefe) {
      if (v == null) return null;
      if (typeof v === 'number') return Number.isFinite(v) ? r3(v) : null;
      if (typeof v !== 'object') return typeof v === 'function' ? null : v;
      if (v.isVector3) return { $v: [r3(v.x), r3(v.y), r3(v.z)] };
      if (v.isColor) return { $c: v.getHex() };
      if (v instanceof Bot) {
        const i = this.bots.indexOf(v), h = this.hausbots.indexOf(v);
        return i >= 0 ? { $b: i } : h >= 0 ? { $b: this.bots.length + h } : null;
      }
      if (tiefe > 3) return null;
      if (Array.isArray(v)) return v.map((x) => this.mitPack(x, tiefe + 1));
      if (Object.getPrototypeOf(v) !== Object.prototype) return null;
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, this.mitPack(x, tiefe + 1)]));
    },

    // ====================== Gast ======================

    // Nachrichten des Gastgebers zum Mitsehen. true: war eine davon.
    mitNachricht(d) {
      if (d.t === 'kampf') { this.mitVor = { ...d, bots: [] }; return true; }
      if (d.t === 'kbot') {
        const v = this.mitVor;
        if (!v || v.nr !== d.nr) return true;
        v.bots[d.i] = d;
        if (v.bots.filter(Boolean).length === v.anzahl) { this.mitVor = null; this.mitKampfStart(v); }
        return true;
      }
      if (d.t === 'z') { this.mitStand(d); return true; }
      if (d.t === 'fx') { if (this.puppe && d.nr === this.puppe.nr) this.puppe.fx.push(d); return true; }
      if (d.t === 'kende') { if (this.puppe && d.nr === this.puppe.nr) this.mitEnde(); return true; }
      return false;
    },

    // Der Gastgeber hat einen Kampf gestartet: dieselbe Arena mit denselben Bots aufbauen, aber nichts selbst rechnen
    mitKampfStart(v) {
      const b = bruecke();
      if (!b) return;
      if (this.puppe) this.mitEnde(true);
      const ich = b.ich();
      try {
        if (this.app.aktTab !== 'arena') this.app.zeigeTab('arena');
        const eigen = v.bots.find((k) => k.platz === ich && k.mensch != null);
        this.puppe = { nr: v.nr, puffer: [], fx: [], seq: 0, versatz: null, zuletzt: performance.now(), erstes: true, stand: -1, startBis: 0,
          auf: { teams: v.teams, stufe: v.stufe, name: v.name, liga: v.liga, ich: eigen ? eigen.mensch : -1,
            plaetze: v.plaetze.map(([x, z, yaw]) => ({ x, z, yaw })), eingaben: [],
            liste: v.bots.map((k) => ({ bp: k.bp, team: k.team, mensch: k.mensch ?? null, platz: k.platz, daten: { name: k.bp?.name } })) } };
        this.rundeFernAn = true; // der Controller am Gast-Gerät gehört der Fernsteuerung (runde.js), nicht den Menüs
        this.mitZuschauer = !eigen;
        this.setzeArena(v.arena, false);
        this.kampfArt = 'mehr';
        this.start();
        // Puppen: Die Körper folgen nur noch dem Gastgeber
        const R = this.R;
        for (const bot of [...this.bots, ...this.hausbots]) {
          bot.body.setBodyType(R.RigidBodyType.KinematicPositionBased, true);
          for (const A of bot.arme || []) A.body?.setBodyType(R.RigidBodyType.KinematicPositionBased, true);
        }
        const mein = eigen ? this.bots[v.bots.indexOf(eigen)] : null;
        this.menschen = mein ? [{ nr: 0, bot: mein, tasten: 'keine', pad: null, eingabe: 'tasten', padDa: false }] : [];
        // Aus seiner Sicht: Wer beim Gastgeber hinten startet, schaut von dort in die Arena – der eigene Bot steht vorn
        // wie im Spiel allein. Der Stick zeigt weiter dorthin, wohin es auf dem eigenen Bild gehen soll (mitEingabe).
        this.kameraSeite = mein && mein.startPos.z < -0.05 ? -1 : 1;
        this.zoom = undefined;
        this.finisherErlaubt = false;
        this.modus = 'auto'; // Gäste fahren beim Gastgeber immer mit Auto-Attack
        this.baueTeilnehmer();
        this.hudNamen();
        if (!this.mitBox) {
          this.mitBox = el('div', { class: 'mit-warten versteckt' }, 'Warte auf den Gastgeber …');
          this.hud.append(this.mitBox);
        }
        this.pauseBox.classList.add('gast');
        if (this.mitZuschauer) this.meldung('Du schaust diesmal zu', 'info');
      } catch (e) {
        // Geht der Aufbau schief (zu wenig Speicher, fremde Version), bleibt die einfache Fernsteuerung mit Karte (runde.js)
        console.error('Mitsehen', e);
        this.puppe = null;
        this.kameraSeite = 1;
        this.rundeFernAn = false;
        this.laeuft = false;
      }
    },

    // Ein Lagebild ist angekommen
    mitStand(d) {
      const P = this.puppe, jetzt = performance.now();
      if (!P || d.nr !== P.nr) {
        // Ein Kampf läuft, von dem dieses Gerät nichts weiß (neu geladen, später dazugekommen): den Gastgeber danach fragen
        if (!this.mitVor && jetzt - (this.mitGefragt || 0) > 3000) { this.mitGefragt = jetzt; bruecke()?.sende({ t: 'hallo' }, 0); }
        return;
      }
      if (d.n <= P.seq) return; // überholt
      P.seq = d.n;
      P.zuletzt = jetzt;
      // Uhr des Gastgebers: der kleinste Abstand, den es je gab, ist die Leitung ohne Stau
      const v = jetzt - d.ms;
      P.versatz = P.versatz === null ? v : Math.min(v, P.versatz + 0.5);
      P.puffer.push(d);
      if (P.puffer.length > 40) P.puffer.shift();
      if (d.s) this.mitZustand(d.s);
      const pause = !!(d.f & 2);
      if (pause !== this.pause) { this.pause = pause; if (!pause) this.pauseBox.classList.add('versteckt'); }
    },

    // Zustand der Sektionen fürs HUD und für die Optik (dunkel, lose, Rauch)
    mitZustand(s) {
      const alle = [...this.bots, ...this.hausbots];
      s.forEach((x, i) => {
        const b = alle[i];
        if (!b || !x) return;
        Object.values(b.zonen).forEach((z, k) => {
          const [hp, f] = x[0][k] || [z.hp, 0];
          if (hp !== z.hp) {
            const weg = hp <= 0 && z.hp > 0;
            z.hp = hp;
            b.zonenOptik(z.id);
            // Die Spuren auf der Platte gehen mit ihr
            if (weg) b.narben = b.narben.filter((n) => (n.zone === z.id ? (b.root.remove(n.m), false) : true));
          }
          if ((f & 1) && !z.lose && z.hp > 0) { z.lose = true; for (const t of z.teile) if (t.art === 'form' && t.alive) t.ruhe = t.obj.rotation.clone(); }
          z.verbogen = !!(f & 2);
        });
        b.akkuJ = x[1] * b.akkuMaxJ;
        b.statusTexte = () => x[2];
        b.immobil = x[3]; b.festZeit = x[4]; b.pinZeit = x[5];
        b.zustand.diagnose = x[6] ? { code: x[6], teile: [] } : null;
        b.brandBis = x[7] ? this.zeit + 1 : -1;
        b.kannFahren = () => !!x[8];
        if (b.arm && x[9]) { b.arm.aktiv = !!x[9][0]; b.arm.abkuehlen = x[9][1]; b.arm.gas = x[9][2] < 0 ? Infinity : x[9][2]; }
        if (b.sonder && x[10]) b.sonder.abkuehlen = x[10][0];
      });
    },

    // Einmal pro Bild statt simuliere(): die Puppen dorthin führen, wo die Bots beim Gastgeber gerade waren
    mitSchritt(echt) {
      const P = this.puppe, jetzt = performance.now();
      if (!P) return;
      const still = jetzt - P.zuletzt;
      this.mitBox?.classList.toggle('versteckt', still < STILLE);
      if (still > AUS) { this.mitEnde(); this.hinweis('Keine Verbindung mehr zum Kampf'); return; }
      if (!P.puffer.length) return;
      // Zeit des Gastgebers, die jetzt zu sehen ist – ein Stück zurück, damit links und rechts davon ein Bild liegt
      const t = jetzt - P.versatz - VERZUG;
      while (P.puffer.length > 2 && P.puffer[1].ms <= t) P.puffer.shift();
      const a = P.puffer[0], b = P.puffer[1] || a;
      const spanne = b.ms - a.ms;
      // Bleibt das nächste Bild aus, läuft die Bewegung noch einen Moment geradeaus weiter
      const k = spanne > 0 ? clamp((t - a.ms) / spanne, 0, 1.4) : 0;
      const jung = k >= 1 ? b : a;
      this.zeit = a.zeit + (b.zeit - a.zeit) * Math.min(1, k);
      this.countdown = jung.cd;
      if (!(jung.f & 1) && this.intro) this.introEnde();
      const alle = [...this.bots, ...this.hausbots];
      const pa = new V(), pb = new V(), qa = new Q(), qb = new Q();
      const fuehre = (body, x, y) => {
        pa.set(x[0], x[1], x[2]); pb.set(y[0], y[1], y[2]);
        qa.set(x[3], x[4], x[5], x[6]); qb.set(y[3], y[4], y[5], y[6]);
        pa.lerp(pb, k); qa.slerp(qb, Math.min(1, k));
        if (P.erstes) { body.setTranslation(pa, true); body.setRotation(qa, true); }
        body.setNextKinematicTranslation(pa);
        body.setNextKinematicRotation(qa);
      };
      alle.forEach((bot, i) => {
        const x = a.b[i], y = b.b[i] || x;
        if (!x) return;
        fuehre(bot.body, x, y);
        bot.arme.forEach((A, j) => { if (A.body && x[10][j] && y[10]?.[j]) fuehre(A.body, x[10][j], y[10][j]); });
      });
      if (jung.n !== P.stand) { P.stand = jung.n; alle.forEach((bot, i) => jung.b[i] && this.mitBotStand(bot, jung.b[i])); }
      P.erstes = false;
      // Trümmer fallen und rollen auf diesem Gerät selbst (sie sehen überall etwas anders aus – das stört niemanden)
      if (!this.pause) {
        this.world.timestep = clamp(echt, 1 / 240, 1 / 30);
        this.world.step();
      }
      // Räder drehen nach der Fahrt, der Fahrton nach dem Tempo
      for (const bot of alle) {
        const lv = bot.body.linvel(), av = bot.body.angvel();
        const vorn = pa.set(0, 0, -1).applyQuaternion(qa.copy(bot.body.rotation()));
        const v = lv.x * vorn.x + lv.z * vorn.z;
        for (const r of bot.raeder) r.dreh += ((v - av.y * r.seite * 0.06) / Math.max(r.r, 0.005)) * echt;
        bot.steuer.gas = clamp(v / 0.8, -1, 1);
        bot.steuer.lenk = clamp(av.y / 4, -1, 1);
      }
      if (this.bots.length > 2 && this.spieler) this.fokusPruefen(echt);
      // Effekte dann abspielen, wenn die Bots auf dem Bild so weit sind
      while (P.fx.length && P.fx[0].ms <= t) this.mitFxSpielen(P.fx.shift());
    },

    // Was sich an einem Bot sprunghaft ändert: abgerissene Teile, ausgeschieden, Drehzahl, Aufrichter-Klappe
    mitBotStand(bot, x) {
      const R = this.R;
      bot.teile.forEach((rt, i) => {
        if (!rt.alive || dran(x[7], i)) return;
        // Ein abgerissener Gelenkarm fällt ab jetzt frei
        const arm = bot.arme.find((A) => A.rt === rt && A.body);
        if (arm) arm.body.setBodyType(R.RigidBodyType.Dynamic, true);
        try { bot.zerstoere(rt, new V(0, 1, 0), 'abgetrennt', false); } catch (e) { console.warn('Mitsehen', e); rt.alive = false; }
      });
      if (x[8] && bot.istHaus) bot.alive = false;
      else if (x[8] && !bot.raus) bot.raus = { t: this.zeit, grund: '' };
      bot.waffen.forEach((W, i) => { W.omega = x[9][i] || 0; });
      const K = x[11], A = bot.aufrichter;
      if (K && A && (!A.klappe || A.klappe.t0 !== K[0])) A.klappe = { t0: K[0], auf: K[1], halten: K[2], zu: K[3], winkel: K[4], ruck: !!K[5] };
      if (bot.sonder) bot.sonder.aktiv = !!x[12];
    },

    mitFxSpielen(d) {
      if (!(d.m in FX) && d.m !== 'narbe') return;
      const alle = [...this.bots, ...this.hausbots];
      const aus = (v) => {
        if (v == null || typeof v !== 'object') return v ?? undefined;
        if (Array.isArray(v)) return v.map(aus);
        if (v.$v) return new V(v.$v[0], v.$v[1], v.$v[2]);
        if (v.$c !== undefined) return new THREE.Color(v.$c);
        if (v.$b !== undefined) return alle[v.$b] || null;
        return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, aus(x)]));
      };
      try {
        const a = (d.a || []).map(aus);
        if (d.m === 'narbe') { alle[d.b]?.narbe(...a); return; }
        for (let i = d.m === 'flammen' ? 3 : 1; i > 0; i--) this[d.m](...a);
      } catch (e) { console.warn('Mitsehen', d.m, e); }
    },

    // Der Kampf ist vorbei (oder der Gastgeber startet gleich den nächsten): zurück in die Lobby
    mitEnde(gleichWeiter = false) {
      if (!this.puppe) return;
      this.puppe = null;
      this.mitZuschauer = false;
      this.kameraSeite = 1;
      this.rundeFernAn = false;
      this.laeuft = false;
      this.pause = false;
      this.pauseBox.classList.add('versteckt');
      this.pauseBox.classList.remove('gast');
      this.mitBox?.classList.add('versteckt');
      this.introEnde();
      this.touch.allesLos();
      ton.still();
      if (gleichWeiter) return;
      if (this.rundeLetztes && this.rundeLetztesNeu) { this.rundeLetztesNeu = false; einblendung([this.rundeLetztes]); }
      if (this.app.aktTab === 'arena') this.zeigeSetup();
    },

    // Im Kampf als Gast: Menü-Knopf und Pausentaste gehen an den Gastgeber (als Start-Knopf des Controllers)
    mitStartKnopf() {
      if (this.puppe) this.puppe.startBis = performance.now() + 150;
    },

    // Was der Gast gerade auf der Touch-Steuerung drückt – als Controller-Stand für runde.js (Knöpfe als Bitmaske, Stick)
    mitEingabe() {
      const P = this.puppe, T = this.touch;
      if (!P) return null;
      let k = 0;
      const g = T.gehalten;
      if (g.has(KNOPF.kreuz)) k |= 1 << KNOPF.kreuz;
      if (g.has(KNOPF.kreis)) k |= 1 << KNOPF.kreis;
      if (g.has(KNOPF.l1)) k |= 1 << KNOPF.l1;
      if (g.has(KNOPF.r1)) k |= 1 << KNOPF.r1;
      // „Zurück“ ist beim Gastgeber der linke Trigger: volle Fahrt rückwärts, der Stick lenkt
      if (g.has(ZURUECK)) k |= 1 << KNOPF.l2;
      if (performance.now() < P.startBis) k |= 1 << KNOPF.options;
      // Der Stick hat seine Totzone schon hinter sich – der Controller beim Gastgeber zieht sie noch einmal ab, also vorhalten
      const m = Math.hypot(T.lx, T.ly), s = m > 0 ? (0.14 + Math.min(1, m) * 0.86) / m : 0;
      // seite −1: Dieses Gerät schaut von hinten in die Arena – für den Gastgeber zeigt der Stick dann andersherum
      const seite = this.kameraSeite || 1;
      return { k, x: T.lx * s * seite, y: T.ly * s * seite, seite };
    },
  };
}
