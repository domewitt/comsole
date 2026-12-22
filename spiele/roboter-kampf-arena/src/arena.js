// Arena: Rapier-Welt, Kampfablauf, Steuerung, HUD, Effekte, Ergebnis mit Auswertung.
import * as THREE from 'three';
import { PILOT_STUFEN, FORMEN } from './data.js';
import { clone } from './blueprints.js';
import { SLOTS, kennzahlen, energieKosten, hatHeckwaffe, waffenProfil, WERT_NAMEN } from './module.js';
import { ZONEN, ZONEN_IDS, ARTEN, zonenBild, materialText } from './zonen.js';
import { energieBudget } from './forschung.js';
import { gegnerFuerStufe, istBoss, belohnung, neueKlasse } from './leiter.js';
import { KAMPFWEISEN } from './besetzung.js';
import { KLASSEN } from './gegnerTypen.js';
import { wertBalken, tuningText } from './garage.js';
import { Bot, GRUPPE, gruppen } from './bot.js';
import { Pilot } from './ai.js';
import { schadensanalyse, SEKTOREN, URSACHEN } from './analyse.js';
import { el, fmt, zaehleHoch } from './ui.js';
import { Pad, KNOPF } from './gamepad.js';
import { TouchSteuerung, HANDY, PIXEL_MAX } from './touch.js';
import { PadMenue, hauptknopfIn } from './padMenue.js';
import { trifftTaste, tastenListe, padAn, padNeu, setzeTaste, setzePad, PAD_KNOEPFE, TASTEN_FEST, tastenName, padKnopfName, padName } from './belegung.js';
import { steuerTafel } from './steuerTafel.js';
import { icon } from './icons.js';
import { ton } from './sound.js';
import { kommentar, MODERATOR } from './kommentar.js';
import { balance } from './balance.js';
import { COMBO, TEAM_COMBO, comboTreffer, comboAktiv, comboFaktor } from './combo.js';
import { baueHausbot, HAUS_REICHWEITE } from './hausbot.js';
import { finisherMixin } from './finisher.js';
import { leichtFinisherMixin } from './leichtFinisher.js';
import { MEHR_MODI, TEAM_FARBEN, TEAM_NAMEN, A0, arenaHalb, flaechenFaktor, startPlaetze, eingabenVerteilen } from './mehrspieler.js';
import { turnierMixin, GRADE } from './turnier.js';
import { gesprochenerName } from './namenWalze.js';
import { mehrMixin } from './mehrView.js';
import { rundeMixin } from './rundeView.js';
import { mitsehenMixin } from './mitsehen.js';
import { storyMixin } from './storyView.js';
import { replayMixin } from './replay.js';
import { Sichtschutz } from './sicht.js';
import { LIGA_STILE, ligaFuer, bodenTextur as ligaBoden, bodenRelief as ligaRelief, gitterTextur, baueUmgebung, introPose } from './ligen.js';
import { botFarben } from './publikum.js';
import { baueEchtModell, modellBild, modellAnsicht, modellLicht } from './modell.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Grafik, rauchTextur } from './grafik.js';
import { Jubel, JUBEL_KNOEPFE, JUBEL_TASTEN } from './jubel.js';

const V = THREE.Vector3;
const DT = 1 / 240;
// Halbe Arenagröße in m: 1,8 im Zweikampf (3,6 × 3,6 m), mit mehr Bots größer (siehe mehrspieler.js)
let A = A0;
const KAMPFZEIT = 180;
const KO_ZEIT = 10;
const FREI_ZEIT = 5;   // so lange darf ein Bot aufsitzen oder feststecken, dann befreit ihn das Spiel
const KLEMM_ZEIT = 5;  // so lange darf man den Gegner aktiv einklemmen
const NEBEL_AB = 4.5; // m Kameraabstand (weitester Zoom im Zweikampf), ab dem der Nebel mit nach hinten rückt
const AUFPRALL_AB = 1.0; // m/s Tempoänderung von einem Bild zum nächsten, ab der ein Aufprall kracht (Landung, Bande)
const RUTSCH_AB = 0.18, RUTSCH_HOEHE = 0.4; // m/s quer zur Fahrtrichtung, ab der die Reifen schmieren; darüber hinaus fliegt er
const FINISHER_ZEIGEN = 3;   // so lange nach K.o. oder Stillstand erscheint das Finisher-Angebot
const FINISHER_BEREIT = 6;   // ab dann lässt er sich auslösen – dazwischen zählt die Anzeige 3, 2, 1
const FINISHER_SELBST = 12;  // drückt niemand, endet der Kampf nach so vielen Sekunden ganz normal – ohne Finisher
const MODI = { manuell: 'Manuell', auto: 'Auto-Attack', dauer: 'Dauerlauf' };
const ZEITLUPE = 1.4; // Sekunden Echtzeit
const GRAU = new THREE.Color('#9aa0a8');
// Lautwörter je Schadensart
const WORTE = {
  ramm: ['RUMMS!', 'KRACH!', 'BÄNG!', 'DONG!'], krit: ['KAWUMM!', 'KRAWALL!', 'BÄÄÄM!'], glueck: ['VOLLTREFFER!!', 'KRAAAWUMM!!', 'ZACK – WEG!!'],
  wucht: ['KLONK!', 'ZACK!', 'PENG!'], schnitt: ['RRRTSCH!', 'ZRRR!'], schlag: ['TSCHAK!', 'HACK!'], druck: ['KNIRSCH!', 'KRRK!'],
  wurf: ['HUI!', 'PLATSCH!'], stich: ['BUMM!', 'PIEKS!', 'ZONG!'], hitze: ['FAUCH!'],
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const TMP = new THREE.Vector3();
// Grubenfeuer: so lange brennt es voll, bis der Bot durch ist (Sekunden echte Zeit); Farben fürs Verkohlen
const GRILL_DURCH = 3.6;
const KOHLE = new THREE.Color('#15110e');
const GRILL_GLUT = new THREE.Color('#ff4a0a');
// Auf diesen Wert läuft `wert` mit begrenzter Änderungsrate zu
const nachfuehren = (wert, ziel, rate, dt) => wert + clamp(ziel - wert, -rate * dt, rate * dt);

export const ARENEN = {
  werkhalle: { name: 'Werkhalle', info: 'Ebener Boden, keine Gefahren', grube: null, saegen: [] },
  grube: { name: 'Die Grube', info: 'Wer hineinfällt, ist raus', grube: { x: 1.1, z: 0, halb: 0.22 }, saegen: [] },
  saegewerk: { name: 'Sägewerk', info: 'Bodensägen beißen jeden, der drüberfährt', grube: null, saegen: [[-0.9, -0.45], [0.9, 0.45]] },
  hausbots: { name: 'Hausbots', info: 'Zwei sehr starke Hausbots – einer mit Kreissäge, einer mit Axt – patrouillieren in ihren Ecken. Wer hineinfährt, wird verfolgt – nach einem richtigen Treffer ziehen sie sich kurz zurück. Besiegst du einen, gibt es die Punkte der Runde ×3, bei beiden ×10.', grube: null, saegen: [], haus: [[-1.38, -1.38], [1.38, 1.38]] },
};
const SAEGE_R = 0.11;

export class Arena {
  constructor(app, R) {
    this.app = app;
    this.R = R;
    this.arenaId = ARENEN[app.spiel.arena] ? app.spiel.arena : 'werkhalle';
    this.grube = ARENEN[this.arenaId].grube;
    this.plaetze = startPlaetze([1, 1], A);
    this.halb = A; // halbe Arenagröße, für die Karte der Fernsteuerung (runde.js)
    this.saegen = [];
    this.colliderInfo = new Map();
    this.truemmer = [];
    this.funken = [];
    this.tasten = new Set();
    this.pad = new Pad();
    this.pad2 = new Pad(1); // zweiter Controller für Spieler 2
    // Alle Controller, die der Browser meldet (Chrome bis zu vier, Firefox mehr) – im Mehrspieler bekommt jeder Mensch einen
    this.pads = [this.pad, this.pad2, ...Array.from({ length: 6 }, (_, i) => new Pad(i + 2))];
    this.menue = new PadMenue(app); // Menüs mit dem Controller bedienen
    this.ansicht = 'leiter'; // Menü der Arena: 'leiter' (Story), 'turnier', 'frei' (Arena-Duell) oder 'mehr' (Mehrspieler)
    this.kampfArt = 'leiter';
    this.eingabe = 'tasten'; // zuletzt benutztes Eingabegerät: 'tasten', 'pad' oder 'touch'
    this.gasGlatt = 0;
    this.lenkGlatt = 0;
    this.modus = 'auto';
    this.waffeAn = false;
    this.stufe = 1;
    this.gegnerId = 'tuerstopper';
    this.laeuft = false;
    this.wackeln = 0;
    this.telemetrie = false;
    this.container = document.getElementById('arena-canvas');
    // Liga der Halle (src/ligen.js): bestimmt Boden, Bande, Licht, Publikum und die Kamerafahrt zum Start
    this.liga = ligaFuer('leiter', app.spiel, app.spiel.stufe);
    this.jubel = 0;
    this.umgebungZeit = 0;
    this.umgebungen = new Map();
    this.sicht = new Sichtschutz(); // blendet aus, was zwischen Kamera und Bots gerät (src/sicht.js)
    this.initSzene();
    this.baueHud();
    this.touch = new TouchSteuerung(this, MODI); // Handy und Tablet: Stick und Knöpfe auf dem Bildschirm
    window.addEventListener('keydown', (e) => this.taste(e, true));
    window.addEventListener('keyup', (e) => this.taste(e, false));
  }

  // ---------- Szene ----------
  initSzene() {
    // Kantenglättung macht der Composer (samples: 4); eine zweite auf der Leinwand kostet nur Grafikleistung
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    // Höchstens 1,5-fach: volle Retina-Auflösung kostete mit Bloom gemessen das Fünffache an Grafikzeit
    this.aufloesung = Math.min(window.devicePixelRatio, PIXEL_MAX, 1.5);
    r.setPixelRatio(this.aufloesung);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.02;
    r.localClippingEnabled = true; // Finisher schneidet Bots mit Schnittebenen durch
    this.container.append(r.domElement);
    const s = this.szene = new THREE.Scene();
    s.background = new THREE.Color('#0f1114');
    s.fog = new THREE.Fog('#0f1114', 6, 15);
    this.kamera = new THREE.PerspectiveCamera(42, 1, 0.02, 30);
    this.kameraZiel = new V(0, 0, 0.1);
    // Umgebung für Spiegelungen auf Metall, dazu ein Hallenstrahler und je ein Farblicht pro Ecke (blau = du, rot = Gegner)
    s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(r), 0.04).texture;
    // Lichtaufbau wie in einer Halle: kühles Streulicht von oben, ein warmer Hauptstrahler mit weichem Schatten,
    // dazu zwei Strahler von hinten, die Kanten und Metall aufblitzen lassen
    this.hemi = new THREE.HemisphereLight('#dfe8f5', '#23201c', 0.5);
    s.add(this.hemi);
    this.spots = [];
    const licht = new THREE.DirectionalLight('#fff3df', 2.1);
    licht.position.set(1.6, 4, 2);
    licht.castShadow = true;
    licht.shadow.mapSize.set(HANDY ? 2048 : 4096, HANDY ? 2048 : 4096); // 4096² allein braucht rund 64 MB
    licht.shadow.radius = 5;
    licht.shadow.blurSamples = 12;
    licht.shadow.bias = -0.0004;
    licht.shadow.normalBias = 0.002;
    for (const [x, z, farbe] of [[-2.6, -2.8, '#cfe0ff'], [2.8, -2.4, '#ffe2c2']]) {
      const sp = new THREE.SpotLight(farbe, 7, 9, 0.5, 1, 1.4);
      sp.position.set(x, 3.1, z);
      sp.target.position.set(-x * 0.15, 0, -z * 0.15);
      s.add(sp, sp.target);
      this.spots.push(sp);
    }
    Object.assign(licht.shadow.camera, { left: -2.3, right: 2.3, top: 2.3, bottom: -2.3, near: 0.5, far: 10 });
    s.add(licht);
    this.hauptLicht = licht;
    for (const [z, farbe] of [[A + 0.4, '#3a86ff'], [-A - 0.4, '#ff3b4a']]) {
      const l = new THREE.PointLight(farbe, 1.5, 6, 1.6);
      l.position.set(0, 1.1, z);
      s.add(l);
    }
    // Aufblitzen an der Trefferstelle
    this.blitze = [0, 1].map(() => {
      const l = new THREE.PointLight('#ffb45a', 0, 1.6, 1.5);
      s.add(l);
      return l;
    });
    // Licht für das Grubenende: leuchtet hinab in die Grube (fest angelegt, damit beim Einschalten nichts neu kompiliert)
    this.grubenLicht = new THREE.PointLight('#ffd9a0', 0, 1.6, 1.2);
    s.add(this.grubenLicht);
    // Farbige Ringe am Boden: man findet den eigenen Bot auch im Getümmel sofort
    const ringTex = this.ringTextur();
    this.ringe = TEAM_FARBEN.map((farbe) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 2.8), new THREE.MeshBasicMaterial({ map: ringTex, color: farbe, transparent: true, opacity: 0.55, depthWrite: false }));
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      s.add(m);
      return m;
    });
    // Brandflecken, die Treffer auf dem Boden hinterlassen
    const fleckTex = this.fleckTextur();
    this.flecken = Array.from({ length: 28 }, (_, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: fleckTex, transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 - i * 0.05 }));
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      s.add(m);
      return m;
    });
    this.fleckNr = 0;
    this.schatten = TEAM_FARBEN.map(() => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: fleckTex, transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }));
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      s.add(m);
      return m;
    });
    // Comic-Stoßwellen: Ringe, die vom Einschlag über den Boden laufen
    this.wellen = Array.from({ length: 8 }, () => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      s.add(m);
      return { m, leben: 0, max: 1, ziel: 1 };
    });
    this.baueArenaOptik();
    // Eigene kleine Szene für die Schadensmodelle im HUD
    this.schadenSzene = new THREE.Scene();
    modellLicht(this.schadenSzene);
    this.schadenSzene.environment = s.environment; // Chrom und Metall spiegeln wie in der Arena
    this.schadenKamera = new THREE.PerspectiveCamera(28, 1, 0.1, 20);
    this.schadenKamera.position.set(1.5, 1.7, 2.1);
    this.schadenKamera.lookAt(0, 0, 0);
    const scheibe = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), new THREE.MeshBasicMaterial({ color: '#0b0c0d', transparent: true, opacity: 0.72, depthWrite: false }));
    scheibe.position.copy(this.schadenKamera.position).multiplyScalar(-0.5);
    scheibe.lookAt(this.schadenKamera.position);
    this.schadenSzene.add(scheibe);
    this.modelle = [];
    // Nachbearbeitung (src/grafik.js): Fugen dunkeln ab, Funken und Glut leuchten über, Kino-Look, Dunst in den Strahlern
    this.grafik = new Grafik(r, s, this.kamera);
    for (const sp of this.spots) this.grafik.kegelFuer(sp);
    this.grafik.geaendert = () => this.grafikKnopfBild?.();

    const funkGeo = new THREE.BoxGeometry(0.003, 0.003, 0.003);
    const funkMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(12, 6, 1.4) });
    for (let i = 0; i < 460; i++) {
      const m = new THREE.Mesh(funkGeo, funkMat);
      m.visible = false;
      s.add(m);
      this.funken.push({ m, v: new V(), leben: 0 });
    }
    // Kleinteile: Splitter und Schrauben, die vom Treffer wegfliegen und liegen bleiben
    this.kleinteile = [];
    const kleinGeo = new THREE.BoxGeometry(1, 1, 1);
    for (let i = 0; i < 220; i++) {
      const m = new THREE.Mesh(kleinGeo, new THREE.MeshStandardMaterial({ color: '#888', metalness: 0.6, roughness: 0.4 }));
      m.visible = false;
      m.castShadow = true;
      s.add(m);
      this.kleinteile.push({ m, v: new V(), w: new V(), leben: 0 });
    }
    // Rauch aus angeschlagenen Sektionen
    this.rauch = [];
    const rauchTex = rauchTextur();
    for (let i = 0; i < 230; i++) {
      // weiche Wolken, die immer zur Kamera zeigen; jede etwas anders gedreht
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: rauchTex, color: '#555a60', transparent: true, opacity: 0.4, depthWrite: false, rotation: Math.random() * Math.PI * 2 }));
      m.visible = false;
      s.add(m);
      this.rauch.push({ m, v: new V(), leben: 0, max: 1 });
    }
    // Feuerbälle der Explosionen: leuchtende Kugeln, die aufblähen und verlöschen
    this.feuer = [];
    const feuerGeo = new THREE.SphereGeometry(1, 28, 18);
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(feuerGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.75, 0.1), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.visible = false;
      s.add(m);
      this.feuer.push({ m, leben: 0, max: 1, ziel: 0.1 });
    }
    // Grubenfeuer: Flammenzungen aus den Brennern, ein flackerndes Licht von unten (fest angelegt wie das Grubenlicht)
    const flammTex = this.flammenTextur();
    this.grillFlammen = Array.from({ length: 48 }, () => {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: flammTex, color: new THREE.Color(2.4, 1, 0.3), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.visible = false;
      s.add(m);
      return { m, v: new V(), leben: 0, max: 1, g: 0.05 };
    });
    this.grillLicht = new THREE.PointLight('#ff7a2a', 0, 1.4, 1.4);
    s.add(this.grillLicht);
    this.grill = [];
    new ResizeObserver(() => this.groesse()).observe(this.container);
    window.addEventListener('resize', () => this.groesse()); // falls der Beobachter beim Verkleinern nicht anspringt
    this.groesse();
    this.uhr = new THREE.Clock();
    r.setAnimationLoop(() => this.frame());
  }

  bodenRechtecke() {
    if (!this.grube) return [[-A, A, -A, A]];
    const { x: gx, z: gz, halb: h } = this.grube;
    return [[-A, gx - h, -A, A], [gx + h, A, -A, A], [gx - h, gx + h, -A, gz - h], [gx - h, gx + h, gz + h, A]];
  }

  // merken = false: nur für diesen Kampf (Turnier), die eigene Wahl im Spielstand bleibt
  setzeArena(id, merken = true) {
    if (merken && ARENEN[id] && this.app.spiel.arena !== id) { this.app.spiel.arena = id; this.app.speichern(); }
    if (!ARENEN[id] || (id === this.arenaId && this.arenaGruppe)) return;
    this.arenaId = id;
    this.grube = this.arenaDef().grube;
    this.baueArenaOptik();
  }

  // Die gewählte Arena, auf die aktuelle Größe gestreckt: Grube, Bodensägen und Hausbot-Ecken rücken mit nach außen
  arenaDef() {
    const d = ARENEN[this.arenaId], f = A / A0;
    return {
      ...d,
      grube: d.grube && { ...d.grube, x: d.grube.x * f, z: d.grube.z * f },
      saegen: d.saegen.map(([x, z]) => [x * f, z * f]),
      haus: d.haus?.map(([x, z]) => [x * f, z * f]),
    };
  }

  // Wo man nicht starten möchte: Grube, Bodensägen, bewachte Ecken der Hausbots (Mitte und Sicherheitsabstand)
  gefahrenOrte() {
    const d = this.arenaDef();
    return [
      ...(d.grube ? [{ x: d.grube.x, z: d.grube.z, r: d.grube.halb * 1.42 + 0.3 }] : []),
      ...d.saegen.map(([x, z]) => ({ x, z, r: SAEGE_R + 0.3 })),
      ...(d.haus || []).map(([x, z]) => ({ x, z, r: HAUS_REICHWEITE + 0.15 })),
    ];
  }

  // Arena auf die Zahl der Bots einstellen (wird beim Bau der Welt aufgerufen)
  arenaFuer(anzahl) {
    const neu = arenaHalb(anzahl);
    if (Math.abs(neu - A) < 1e-6 && this.arenaGruppe) return;
    A = neu;
    this.halb = A;
    this.grube = this.arenaDef().grube;
    Object.assign(this.hauptLicht.shadow.camera, { left: -A - 0.5, right: A + 0.5, top: A + 0.5, bottom: -A - 0.5 });
    this.hauptLicht.shadow.camera.updateProjectionMatrix();
    this.baueArenaOptik();
  }

  baueArenaOptik() {
    if (this.arenaGruppe) this.szene.remove(this.arenaGruppe);
    const s = this.arenaGruppe = new THREE.Group();
    this.szene.add(s);
    const stil = this.ligaStil(), L = this.liga;
    this.optikKey = this.optikSchluessel();
    // Boden mit dem Namen der Liga – je Kampf neu beschriftet, die alte Textur wird freigegeben
    const texKey = `${stil.name}|${L.titel}|${L.unter}`;
    if (this.bodenTexKey !== texKey) { this.bodenTex?.dispose(); this.bodenTex = ligaBoden(stil, L.titel, L.unter); this.bodenTex.anisotropy = 8; this.bodenTexKey = texKey; }
    this.bodenKarten = ligaRelief(stil.boden.art);
    const art = stil.boden.art;
    const bodenMat = new THREE.MeshStandardMaterial({ map: this.bodenTex, roughness: art === 'beton' ? 1 : art === 'holz' ? 0.85 : stil.boden.glanz ? 0.75 : 0.95, roughnessMap: this.bodenKarten.rau, bumpMap: this.bodenKarten.hoehe, bumpScale: art === 'stahl' ? 1.6 : 0.8, metalness: art === 'stahl' ? 0.55 : 0.05, envMapIntensity: stil.boden.glanz ? 0.8 : 0.55 });
    for (const [x0, x1, z0, z1] of this.bodenRechtecke()) {
      const geo = new THREE.BoxGeometry(x1 - x0, 0.05, z1 - z0);
      // Textur nach Weltposition auflegen, damit die Platten auch um die Grube herum durchlaufen
      const pos = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + (x0 + x1) / 2 + A) / (2 * A), 1 - (pos.getZ(i) + (z0 + z1) / 2 + A) / (2 * A));
      const m = new THREE.Mesh(geo, bodenMat);
      m.position.set((x0 + x1) / 2, -0.025, (z0 + z1) / 2);
      m.receiveShadow = true;
      s.add(m);
    }
    // Startfelder
    this.baueStartfelder();
    const streifenTex = this.streifenTextur();
    const warnRahmen = (cx, cz, h) => {
      for (const [dx, dz, w, d] of [[-h - 0.02, 0, 0.04, h * 2 + 0.08], [h + 0.02, 0, 0.04, h * 2 + 0.08], [0, -h - 0.02, h * 2, 0.04], [0, h + 0.02, h * 2, 0.04]]) {
        const rand = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: streifenTex }));
        rand.rotation.x = -Math.PI / 2;
        rand.position.set(cx + dx, 0.0012, cz + dz);
        s.add(rand);
      }
    };
    // Grube
    if (this.grube) {
      const { x: gx, z: gz, halb: h } = this.grube;
      // Ein Loch im Hallenboden: rußgeschwärzte Stahlwände, unten ein Grillrost über Gasbrennern.
      // Fällt ein Bot hinein, zünden die Brenner (grillStart) – bis dahin glimmen nur die Zündflammen.
      const wandMat = new THREE.MeshStandardMaterial({ color: '#2a2724', metalness: 0.55, roughness: 0.8, side: THREE.DoubleSide });
      for (const [dx, dz, w, d] of [[-h, 0, 0.006, h * 2], [h, 0, 0.006, h * 2], [0, -h, h * 2, 0.006], [0, h, h * 2, 0.006]]) {
        const wand = new THREE.Mesh(new THREE.BoxGeometry(w, 0.68, d), wandMat);
        wand.position.set(gx + dx, -0.34, gz + dz);
        wand.receiveShadow = true;
        s.add(wand);
      }
      // Stahlkante oben am Lochrand
      const kanteMat = new THREE.MeshStandardMaterial({ color: '#6d6a66', metalness: 0.8, roughness: 0.45 });
      for (const [dx, dz, w, d] of [[-h, 0, 0.012, h * 2 + 0.012], [h, 0, 0.012, h * 2 + 0.012], [0, -h, h * 2 + 0.012, 0.012], [0, h, h * 2 + 0.012, 0.012]]) {
        const k = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, d), kanteMat);
        k.position.set(gx + dx, -0.0105, gz + dz);
        s.add(k);
      }
      const boden = new THREE.Mesh(new THREE.BoxGeometry(h * 2, 0.02, h * 2), new THREE.MeshStandardMaterial({ color: '#0d0b0a', roughness: 1 }));
      boden.position.set(gx, -0.67, gz);
      s.add(boden);
      // Glut unter dem Rost: leuchtet beim Grillen hell auf (Deckkraft steuert grillUpdate)
      const glut = new THREE.Mesh(new THREE.PlaneGeometry(h * 2, h * 2), new THREE.MeshBasicMaterial({ map: this.glutTextur(), color: new THREE.Color(2.2, 0.7, 0.15), transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending }));
      glut.rotation.x = -Math.PI / 2;
      glut.position.set(gx, -0.655, gz);
      s.add(glut);
      // Brennerrohre quer unter dem Rost
      const rohrMat = new THREE.MeshStandardMaterial({ color: '#3b3632', metalness: 0.7, roughness: 0.5 });
      for (let i = -1; i <= 1; i++) {
        const rohr = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, h * 2 - 0.02, 10), rohrMat);
        rohr.rotation.z = Math.PI / 2;
        rohr.position.set(gx, -0.635, gz + i * h * 0.6);
        s.add(rohr);
      }
      // Grillrost: Oberkante auf -0,6 m, wo der Kollisionsboden der Grube liegt – der Bot liegt sichtbar auf dem Rost
      const rostMat = new THREE.MeshStandardMaterial({ color: '#1c1a19', metalness: 0.75, roughness: 0.55 });
      const staebe = 11;
      for (let i = 0; i < staebe; i++) {
        const stab = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, h * 2), rostMat);
        stab.position.set(gx - h + (i + 0.5) * (h * 2 / staebe), -0.606, gz);
        s.add(stab);
      }
      for (const dz of [-h * 0.66, 0, h * 0.66]) {
        const quer = new THREE.Mesh(new THREE.BoxGeometry(h * 2, 0.008, 0.01), rostMat);
        quer.position.set(gx, -0.614, gz + dz);
        s.add(quer);
      }
      this.grubenGlut = glut;
      this.grubenWand = wandMat;
      warnRahmen(gx, gz, h);
    } else {
      this.grubenGlut = this.grubenWand = null;
    }
    // Bewachte Ecken der Hausbot-Arena: gelber Bogen am Boden
    const def = this.arenaDef();
    for (const [x, z] of def.haus || []) {
      const mitte = Math.atan2(Math.sign(z), -Math.sign(x));
      const bogen = new THREE.Mesh(new THREE.RingGeometry(HAUS_REICHWEITE - 0.035, HAUS_REICHWEITE, 40, 1, mitte - Math.PI / 4 - 0.5, Math.PI / 2 + 1), new THREE.MeshBasicMaterial({ color: '#e0b23a', transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
      bogen.rotation.x = -Math.PI / 2;
      bogen.position.set(x, 0.0016, z);
      const flaeche = new THREE.Mesh(new THREE.CircleGeometry(HAUS_REICHWEITE - 0.035, 40, mitte - Math.PI / 4 - 0.5, Math.PI / 2 + 1), new THREE.MeshBasicMaterial({ color: '#e0b23a', transparent: true, opacity: 0.07, side: THREE.DoubleSide }));
      flaeche.rotation.x = -Math.PI / 2;
      flaeche.position.set(x, 0.0014, z);
      s.add(bogen, flaeche);
    }
    // Bodensägen: Scheibe steht 4 cm aus einem Schlitz im Boden
    this.saegen = def.saegen.map(([x, z]) => {
      const scheibe = new THREE.Mesh(new THREE.CylinderGeometry(SAEGE_R, SAEGE_R, 0.006, 24), new THREE.MeshStandardMaterial({ color: '#c9ced6', metalness: 0.8, roughness: 0.3 }));
      scheibe.rotation.z = Math.PI / 2;
      const dreh = new THREE.Group();
      dreh.add(scheibe);
      dreh.position.set(x, -0.07, z);
      const schlitz = new THREE.Mesh(new THREE.PlaneGeometry(0.02, SAEGE_R * 2.2), new THREE.MeshBasicMaterial({ color: '#050505' }));
      schlitz.rotation.x = -Math.PI / 2;
      schlitz.position.set(x, 0.0013, z);
      s.add(dreh, schlitz);
      warnRahmen(x, z, SAEGE_R + 0.02);
      return { x, z, dreh, takt: new Map() };
    });
    // Wände: Stahlsockel, Rahmen aus Vierkantrohr, dazwischen Polycarbonat-Scheiben, in denen sich die Halle spiegelt
    const Bd = stil.bande;
    const sockelMat = new THREE.MeshStandardMaterial({ color: Bd.sockel, metalness: Bd.gitter ? 0.05 : 0.75, roughness: Bd.gitter ? 0.9 : 0.45, roughnessMap: this.bodenKarten.rau });
    const rahmenMat = new THREE.MeshStandardMaterial({ color: Bd.rahmen, metalness: 0.8, roughness: 0.4 });
    // Hinterhof: Maschendraht statt Polycarbonat
    const gitter = Bd.gitter ? gitterTextur().clone() : null;
    if (gitter) { gitter.needsUpdate = true; gitter.repeat.set(A * 2 / 0.09, 0.6 / 0.09); }
    const scheibeMat = gitter
      ? new THREE.MeshStandardMaterial({ map: gitter, transparent: true, alphaTest: 0.3, metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({ color: '#cfe1f2', transparent: true, opacity: 0.08, roughness: 0.04, metalness: 0, envMapIntensity: 0.9, depthWrite: false });
    this.baendeSicht = [];
    for (const [x, z, w, d] of [[0, -A - 0.025, A * 2 + 0.1, 0.05], [0, A + 0.025, A * 2 + 0.1, 0.05], [-A - 0.025, 0, 0.05, A * 2], [A + 0.025, 0, 0.05, A * 2]]) {
      const sockel = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), sockelMat);
      sockel.position.set(x, 0.05, z);
      sockel.castShadow = sockel.receiveShadow = true;
      const scheibe = new THREE.Mesh(new THREE.BoxGeometry(w > d ? w : w * 0.16, 0.6, w > d ? d * 0.16 : d), scheibeMat.clone());
      scheibe.position.set(x, 0.4, z);
      scheibe.renderOrder = 2;
      // Eigenes Material je Seite: Die Bande, über die die Kamera gerade schaut, wird bis auf den Sockel ausgeblendet (freieSicht)
      const seitenMat = rahmenMat.clone(), rahmen = new THREE.Group();
      seitenMat.transparent = true;
      this.baendeSicht.push({ mat: seitenMat, rahmen, scheibe, deck: scheibeMat.opacity, achse: w > d ? 'z' : 'x', vorz: Math.sign(w > d ? z : x) });
      s.add(rahmen);
      const holm = new THREE.Mesh(new THREE.BoxGeometry(w > d ? w : 0.03, 0.03, w > d ? 0.03 : d), seitenMat);
      holm.position.set(x, 0.715, z);
      s.add(sockel, scheibe);
      rahmen.add(holm);
      const lang = Math.max(w, d), felder = 6;
      for (let i = 1; i < felder; i++) {
        const t = -lang / 2 + lang * i / felder;
        const strebe = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.6, 0.025), seitenMat);
        strebe.position.set(w > d ? x + t : x, 0.4, w > d ? z : z + t);
        rahmen.add(strebe);
      }
    }
    // Die Halle drumherum (src/ligen.js): je Liga eine eigene – vom Hinterhof bis zum Stadion. Zwischengespeichert,
    // damit der Wechsel zwischen zwei Kämpfen derselben Liga nichts kostet
    const uKey = `${this.liga.stufe}|${A.toFixed(3)}|${L.titel}|${L.unter}`;
    let umg = this.umgebungen.get(uKey);
    if (!umg) {
      umg = baueUmgebung(stil, A, L);
      this.umgebungen.set(uKey, umg);
      while (this.umgebungen.size > 3) {
        const [alt, u] = this.umgebungen.entries().next().value;
        this.umgebungen.delete(alt);
        u.entsorgen();
      }
    }
    this.umgebung = umg;
    s.add(umg.gruppe);
    this.sicht.setze(umg.gruppe);
    this.ligaLicht(stil);
    const pfostenMat = new THREE.MeshStandardMaterial({ color: Bd.pfosten, metalness: 0.3, roughness: 0.6 });
    for (const x of [-A, A]) for (const z of [-A, A]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), pfostenMat);
      p.position.set(x + Math.sign(x) * 0.03, 0.36, z + Math.sign(z) * 0.03);
      s.add(p);
    }
    this.zahnraeder = [];
  }

  // Startfelder in Teamfarbe – je nach Spielart zwei bis sechs
  baueStartfelder() {
    if (this.startGruppe) this.arenaGruppe?.remove(this.startGruppe);
    const g = this.startGruppe = new THREE.Group();
    for (const p of this.plaetze || []) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ color: TEAM_FARBEN[p.team] || '#e63946', transparent: true, opacity: 0.09 }));
      f.rotation.x = -Math.PI / 2;
      f.rotation.z = p.yaw;
      f.position.set(p.x, 0.001, p.z);
      f.userData.deck = f.material.opacity;
      g.add(f);
    }
    this.arenaGruppe?.add(g);
  }

  // ---------- Liga ----------
  ligaStil() { return LIGA_STILE[this.liga?.stufe] || LIGA_STILE[0]; }
  optikSchluessel() { return `${this.arenaId}|${A.toFixed(3)}|${this.liga.stufe}|${this.liga.titel}|${this.liga.unter}`; }

  // Licht, Nebel und Sichtweite der Liga
  ligaLicht(stil) {
    const L = stil.licht;
    // Weniger Streulicht, mehr Strahler: Der Ring steht im Licht, die Halle tritt zurück und die Bots heben sich ab
    this.hemi.color.set(L.hemi[0]); this.hemi.groundColor.set(L.hemi[1]); this.hemi.intensity = L.hemi[2] * 0.7;
    this.hauptLicht.color.set(L.haupt[0]); this.hauptLicht.intensity = L.haupt[1] * 1.05;
    this.spots.forEach((sp, i) => { sp.color.set(L.spots[i % L.spots.length]); sp.intensity = L.spotStark * 1.25; });
    this.grafik?.kegelUpdate();
    const [farbe, nah, fern] = stil.nebel;
    this.szene.fog.color.set(farbe); this.szene.fog.near = nah; this.szene.fog.far = fern;
    this.nebelBasis = [nah, fern];
    this.szene.background.set(farbe);
    this.kamera.far = stil.fern;
    this.kamera.updateProjectionMatrix();
  }

  // Kamerafahrt zum Kampfbeginn: Bis sie endet, steht die Welt still und der Countdown wartet. Jede Taste überspringt sie.
  introStarten() {
    const stil = this.ligaStil(), L = this.liga;
    this.intro = this.kampfArt === 'tutorial' ? null : { t: 0, dauer: stil.intro.dauer };
    this.hud.classList.toggle('intro', !!this.intro);
    this.introBox.classList.toggle('versteckt', !this.intro);
    if (!this.intro) return;
    const wer = this.bots.length > 2 ? `${this.bots.length} Bots in der Arena` : `${this.spieler.name}  gegen  ${this.gegner.name}`;
    this.introBox.style.setProperty('--liga', stil.boden.akzent || stil.boden.schrift || '#ffc857');
    this.introBox.replaceChildren(
      el('small', {}, L.kapitel ? `Kapitel ${L.kapitel}` : 'Live aus der Arena'),
      el('b', {}, L.titel), el('span', {}, L.unter || ''), el('em', {}, wer),
      el('i', {}, this.eingabe === 'pad' ? 'Taste drücken: überspringen' : this.eingabe === 'touch' ? 'Tippen: überspringen' : 'Beliebige Taste: überspringen'));
    this.introBox.classList.remove('raus');
  }

  introEnde() {
    if (!this.intro) return;
    this.intro = null;
    this.hud.classList.remove('intro');
    this.introBox.classList.add('raus');
    setTimeout(() => { if (!this.intro) this.introBox.classList.add('versteckt'); }, 450);
  }

  introKamera() {
    const blick = new V(this.kameraZiel.x, 0, this.kameraZiel.z - (this.kameraSeite || 1) * this.zoom * 0.12);
    const { pos, ziel } = introPose(this.ligaStil(), this.intro.t / this.intro.dauer, this.kamera.position.clone(), blick);
    this.kamera.position.copy(pos);
    this.kamera.lookAt(ziel);
  }

  fleckTextur() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, 'rgba(8,8,9,0.95)');
    g.addColorStop(0.45, 'rgba(14,13,12,0.55)');
    g.addColorStop(1, 'rgba(20,18,16,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  // Ring unter dem Bot: vier Bögen, dazu ein Pfeil in Fahrtrichtung – man sieht auf einen Blick, wo vorn ist
  ringTextur() {
    const N = 512, c = document.createElement('canvas');
    c.width = c.height = N;
    const x = c.getContext('2d'), r = N / 2.8;
    x.translate(N / 2, N / 2);
    const schein = x.createRadialGradient(0, 0, r * 0.55, 0, 0, r * 1.32);
    schein.addColorStop(0, 'rgba(255,255,255,0)');
    schein.addColorStop(0.55, 'rgba(255,255,255,0.3)');
    schein.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = schein;
    x.fillRect(-N / 2, -N / 2, N, N);
    x.strokeStyle = x.fillStyle = '#fff';
    x.lineWidth = r * 0.1;
    for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(0, 0, r * 0.95, i * Math.PI / 2 + 0.12 - Math.PI / 4, (i + 1) * Math.PI / 2 - 0.12 - Math.PI / 4); x.stroke(); }
    x.beginPath(); x.moveTo(0, -r * 1.34); x.lineTo(r * 0.19, -r * 1.1); x.lineTo(0, -r * 1.16); x.lineTo(-r * 0.19, -r * 1.1); x.closePath(); x.fill();
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }

  streifenTextur() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffb703';
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = '#111';
    for (let i = -64; i < 128; i += 16) {
      ctx.beginPath();
      ctx.moveTo(i, 0); ctx.lineTo(i + 8, 0); ctx.lineTo(i + 72, 64); ctx.lineTo(i + 64, 64);
      ctx.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 4);
    return t;
  }

  // Flammenzunge: unten breit und hell, nach oben spitz auslaufend
  flammenTextur() {
    const c = document.createElement('canvas');
    c.width = 64; c.height = 128;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 96, 2, 32, 80, 60);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,220,160,0.75)');
    g.addColorStop(0.7, 'rgba(255,120,40,0.25)');
    g.addColorStop(1, 'rgba(255,60,0,0)');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(32, 2);
    x.bezierCurveTo(44, 40, 62, 70, 58, 100);
    x.bezierCurveTo(54, 124, 10, 124, 6, 100);
    x.bezierCurveTo(2, 70, 20, 40, 32, 2);
    x.fill();
    return new THREE.CanvasTexture(c);
  }

  // Glutbett unter dem Rost: unregelmäßige helle Nester
  glutTextur() {
    if (this.glutTex) return this.glutTex;
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 70; i++) {
      const px = 8 + Math.random() * 112, py = 8 + Math.random() * 112, r = 6 + Math.random() * 16;
      const g = x.createRadialGradient(px, py, 0, px, py, r);
      g.addColorStop(0, `rgba(255,${150 + Math.random() * 80},60,${0.35 + Math.random() * 0.4})`);
      g.addColorStop(1, 'rgba(255,80,0,0)');
      x.fillStyle = g;
      x.fillRect(px - r, py - r, r * 2, r * 2);
    }
    return (this.glutTex = new THREE.CanvasTexture(c));
  }

  neueWelt(anzahl = 2) {
    const R = this.R;
    this.arenaFuer(anzahl);
    if (this.world) this.world.free();
    for (const b of this.bots || []) b.entfernen();
    for (const t of this.truemmer) this.szene.remove(t.gruppe);
    this.truemmer = [];
    this.colliderInfo.clear();
    const w = this.world = new R.World({ x: 0, y: -9.81, z: 0 });
    w.timestep = DT;
    const fest = w.createRigidBody(R.RigidBodyDesc.fixed());
    const boden = gruppen(GRUPPE.BODEN, GRUPPE.BOT | GRUPPE.TRUEMMER | GRUPPE.ARM | GRUPPE.ZINKE);
    const wand = gruppen(GRUPPE.WAND, GRUPPE.BOT | GRUPPE.RAD | GRUPPE.TRUEMMER | GRUPPE.ARM | GRUPPE.ZINKE);
    for (const [x0, x1, z0, z1] of this.bodenRechtecke()) {
      w.createCollider(R.ColliderDesc.cuboid((x1 - x0) / 2, 0.025, (z1 - z0) / 2).setTranslation((x0 + x1) / 2, -0.025, (z0 + z1) / 2).setFriction(0.7).setCollisionGroups(boden), fest);
    }
    if (this.grube) {
      const { x: gx, z: gz, halb: h } = this.grube;
      // Grubenboden dick genug, dass ein schnell fallender Bot nicht hindurchtunnelt (Oberkante wie gezeichnet bei -0,6 m)
      w.createCollider(R.ColliderDesc.cuboid(h + 0.2, 0.1, h + 0.2).setTranslation(gx, -0.7, gz).setFriction(0.7).setCollisionGroups(boden), fest);
      // Grubenwände als Kollisionskörper: Ohne sie rutschte ein Bot unter dem Hallenboden seitlich vom Grubenboden und fiel ins Leere
      const t = 0.15, wy = -0.35, wh = 0.35; // Wand von -0,7 m bis knapp unter die Bodenplatte
      for (const [x, z, hx, hz] of [[gx - h - t, gz, t, h + 2 * t], [gx + h + t, gz, t, h + 2 * t], [gx, gz - h - t, h + 2 * t, t], [gx, gz + h + t, h + 2 * t, t]]) {
        w.createCollider(R.ColliderDesc.cuboid(hx, wh, hz).setTranslation(x, wy, z).setFriction(0.4).setCollisionGroups(wand), fest);
      }
    }
    const hoch = 3.4; // unsichtbar höher als die Bande: Platz für hohe Würfe, ohne dass jemand hinausfliegt
    // Die Bande ist als Kollisionskörper 1,2 m dick: Dünne Teile wie Gabelzinken können sich nicht mehr hindurchbohren
    const D = 0.6;
    // … und reicht ebenso tief unter den Boden. Läge ihre Unterkante auf Bodenhöhe, wäre für eine flache Zinke, die ein Stück
    // eindringt, der kürzeste Weg hinaus der nach unten: Die Bande drückte sie in den Boden und die Gabel säße fest.
    const tief = 0.6;
    for (const [x, z, hx, hz] of [[0, -A - D, A + 2 * D, D], [0, A + D, A + 2 * D, D], [-A - D, 0, D, A + 2 * D], [A + D, 0, D, A + 2 * D]]) {
      w.createCollider(R.ColliderDesc.cuboid(hx, (hoch + tief) / 2, hz).setTranslation(x, (hoch - tief) / 2, z).setFriction(0.3).setRestitution(0.3).setCollisionGroups(wand), fest);
    }
    this.decke = w.createCollider(R.ColliderDesc.cuboid(A + 0.1, 0.05, A + 0.1).setTranslation(0, hoch + 0.05, 0).setCollisionGroups(wand), fest);
    // Hausbots der vierten Arena: so stark wie die gewählte Stufe verlangt
    for (const h of this.hausbots || []) h.entfernen();
    this.hausbots = (this.arenaDef().haus || []).map(([x, z], i) => baueHausbot(this, x, z, this.kampf?.stufe ?? this.wahlStufe ?? this.app.spiel.stufe, i === 0 ? 'saege' : 'axt'));
    this.hausBesiegt = 0;
    this.fpAnzeige();
  }

  groesse() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.kamera.aspect = w / h;
    // Hochformat (Handy hochkant): Die Kamera ist für breite Bilder gebaut. Unter Seitenverhältnis 1,2 öffnet sie den
    // Bildwinkel (höchstens 66°) und geht den Rest über den Abstand zurück (formMal), damit die Arena in voller Breite bleibt.
    const breitTan = Math.tan((21 * Math.PI) / 180) * 1.2, a = w / h;
    if (a < 1.2) {
      this.kamera.fov = Math.min(54, (2 * Math.atan(breitTan / a) * 180) / Math.PI);
      this.formMal = Math.max(1, breitTan / (Math.tan((this.kamera.fov * Math.PI) / 360) * a));
    } else { this.kamera.fov = 42; this.formMal = 1; }
    // Hochkant blickt die Kamera steiler von oben – sonst zeigt das hohe Bild unten nur Dunkel vor der Arena
    const steil = Math.min(1, Math.max(0, (1.2 - a) / 0.5));
    this.kippH = 0.95 + 0.4 * steil;
    this.kippZ = 1.05 - 0.5 * steil;
    this.kamera.updateProjectionMatrix();
    this.grafik?.groesse(w, h, this.renderer.getPixelRatio());
  }

  // ---------- Bedienung ----------
  taste(e, runter) {
    if (!this.aktiv) return;
    if (e.key === 'Escape' && e.shiftKey) return; // Umschalt+Esc öffnet die Pause der CoMsole
    if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    const k = e.key.toLowerCase();
    if (runter && this.belegFangTaste(e)) return;
    if (runter && this.intro && !e.repeat) { e.preventDefault(); this.introEnde(); return; }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    // Zusätzlich die Tastenposition merken: Spieler 2 nutzt die rechte Umschalttaste, Spieler 1 die linke
    // Tasten von Spieler 2 schalten Spieler 1 nicht vom Controller auf die Tastatur um
    const vonP2 = !!this.menschen?.some((m) => m.nr && m.tasten === 'pfeile') && Object.values(Arena.TASTEN.pfeile).flat().some((x) => x === k || x === `#${e.code}`);
    if (runter) { this.tasten.add(k); this.tasten.add(`#${e.code}`); if (!vonP2) this.eingabe = 'tasten'; } else { this.tasten.delete(k); this.tasten.delete(`#${e.code}`); }
    // Zwischen den Kämpfen: Leertaste drückt den vorausgewählten Hauptknopf (Weiter, Kampf, Nochmal …) – zum Durchklicken
    if (runter && !e.repeat && k === ' ' && !this.laeuft && !this.siegerShow) { this.hauptknopfDruecken(); return; }
    // Jubel nach dem normalen Finish: Richtung halten (WASD/Pfeile) + Q, E oder R
    if (runter && !e.repeat && this.siegerShow?.tanz) {
      const knopf = Object.keys(JUBEL_TASTEN).find((x) => JUBEL_TASTEN[x] === k || `Key${JUBEL_TASTEN[x].toUpperCase()}` === e.code);
      if (knopf) {
        const b = Arena.tastenAlle(), halt = (id) => [...b[id], ...{ vor: ['arrowup'], zurueck: ['arrowdown'], links: ['arrowleft'], rechts: ['arrowright'] }[id]].some((x) => this.tasten.has(x));
        this.jubelStart(knopf, halt('vor') ? 'hoch' : halt('zurueck') ? 'runter' : halt('links') ? 'links' : halt('rechts') ? 'rechts' : null);
        return;
      }
    }
    if (!runter || e.repeat || !this.laeuft) return;
    // Leertaste: Gelenkwaffe auslösen; ohne Gelenkwaffe schaltet sie den Rotor (Manuell). E schaltet immer den Rotor.
    if (k === 'escape' && this.finisher?.laeuft) { this.finisherUeberspringen(); return; }
    if ((k === ' ' || k === 'enter') && this.finisher?.laeuft) { this.finisherDruck(); return; }
    // Finisher-Angebot: Enter nimmt es an, Rücktaste (oder Esc nach dem K.o.) drückt es weg – die Leertaste bleibt die Waffe
    if (k === 'enter' && this.finisherBestaetigen()) { e.preventDefault(); return; }
    if ((k === 'backspace' || (k === 'escape' && this.ausstehend)) && this.finisherAblehnen()) return;
    const trifft = (id) => trifftTaste(id, k, e.code);
    if (trifft('rotor') || (trifft('waffe') && !this.spieler?.arm)) this.aktion('rotor');
    if (trifft('modus')) this.aktion('modus');
    if (trifft('telemetrie')) this.aktion('telemetrie');
    if (trifft('pause')) this.aktion('pause');
    if (trifft('replay')) this.replaySichern();
    // Esc öffnet (und schließt) das Spielmenü – Aufgeben, Neu beginnen und Hauptmenü stehen darin, mit Rückfrage
    if (k === 'escape' && !trifft('pause')) this.aktion('pause');
  }

  // ---------- Tastenbelegung ändern (Steuerungstafel, src/steuerTafel.js) ----------
  // Wartet die Tafel auf eine Taste, nimmt diese hier die Belegung – Esc bricht ab. Liefert true, wenn die Taste verbraucht ist.
  belegFangTaste(e) {
    const w = this.belegWarten;
    if (!w) return false;
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return true;
    const k = e.key.toLowerCase();
    if (k === 'escape') { this.belegWarten = null; this.steuerTafelnNeu(); return true; }
    // Wartet sie auf einen Controller-Knopf, bleibt die Tastatur außen vor
    if (w.art !== 'tasten') return true;
    if (TASTEN_FEST.includes(k) || /^f\d+$/.test(k)) { this.hinweis(`${e.key} bleibt fest belegt`); return true; }
    setzeTaste(w.aktion, e);
    this.belegWarten = null;
    this.steuerTafelnNeu();
    return true;
  }

  // Dasselbe für den Controller: erster neu gedrückter belegbarer Knopf. Steuerkreuz bricht ab, ○ auch beim Warten auf eine Taste.
  belegFangPad(p) {
    const w = this.belegWarten;
    if (!w) return false;
    const K = KNOPF;
    const abbruch = [K.hoch, K.runter, K.links, K.rechts].some((i) => p.neu(i)) || (w.art === 'tasten' && p.neu(K.kreis));
    if (abbruch) { this.belegWarten = null; this.steuerTafelnNeu(); return true; }
    if (w.art !== 'pad') return true;
    const nr = PAD_KNOEPFE.find((i) => p.neu(i));
    if (nr == null) return true;
    setzePad(w.aktion, nr);
    this.belegWarten = null;
    this.steuerTafelnNeu();
    return true;
  }

  // Alle sichtbaren Tafeln neu zeichnen (Pausenmenü und Klappe vor dem Kampf)
  steuerTafelnNeu() {
    for (const t of document.querySelectorAll('.steuer-tafel')) t.zeichne?.();
    // Die Controller-Hilfe beim Countdown baut sich beim nächsten Einblenden mit der neuen Belegung auf
    this.padHilfe?.classList.add('versteckt');
    if (this.pauseKnopf) this.pauseKnopf.title = `Menü (${tastenName('pause')})`;
  }

  // Pausenmenü: Hauptansicht (Weiter, Replay, Aufgeben) oder Steuerungstafel
  pauseAnsicht(steuerung) {
    this.pauseSteuerung = steuerung;
    this.belegWarten = null;
    this.pauseHaupt.classList.toggle('versteckt', steuerung);
    this.pauseTafel.classList.toggle('versteckt', !steuerung);
    this.pauseBox.classList.toggle('mit-tafel', steuerung);
    this.pauseTitel.textContent = steuerung ? 'Steuerung' : 'Pause';
    if (steuerung) this.pauseTafel.zeichne();
    this.menue.rahmenWeg();
    this.menue.letzterOrt = null;
    if (this.eingabe === 'pad') this.menue.waehle(steuerung ? this.pauseTafel.querySelector('.beleg-feld') : this.pauseSteuerKnopf);
  }

  // Hauptknopf des obersten offenen Fensters, sonst des Ergebnis- oder Kampf-Vorbereitungsblatts
  hauptknopfDruecken() {
    // Erst das oberste offene Fenster (Hinweisblase, Dialog …); hat es keinen Hauptknopf, das Blatt darunter
    const fenster = this.menue.bereich();
    const box = [this.ergebnisBox, this.setupBox].find((b) => !b.classList.contains('versteckt'));
    const knopf = (fenster !== document.body && hauptknopfIn(fenster)) || (box && hauptknopfIn(box));
    if (!knopf) return false;
    this.menue.rahmenWeg();
    this.menue.letzterOrt = null;
    knopf.click();
    return true;
  }

  // Pause-/Menüknopf (Standard: Options/START) frisch gedrückt – aber nicht zusammen mit Create/Select: Select+Start gehört der CoMsole
  padPause(p) { return padNeu(p, 'pause') && !(p.an(KNOPF.create) && p.an(KNOPF.options)); }

  // Wie viele Controller hängen gerade am Rechner?
  zahlPads() {
    return navigator.getGamepads ? [...navigator.getGamepads()].filter((p) => p && p.connected).length : 0;
  }

  // Wer ist Spieler 2 in diesem Kampf? (Bot und Eingabe) – gesetzt heißt: mehr als ein Mensch fährt
  get mensch2() { return this.menschen?.[1] || null; }

  // Gehört der Controller im Kampf einem anderen Menschen als Spieler 1?
  padFremd(p) { return !!this.menschen?.some((m) => m.nr && m.pad === p); }

  // Controller von Spieler 1 im Kampf (null: er fährt nur mit der Tastatur)
  get padP1() { return this.menschen ? this.menschen[0]?.pad || null : this.pad; }

  // Aktionen im Kampf – Tastatur und Controller lösen dieselben aus
  aktion(name) {
    if (!this.laeuft) return;
    // Gast einer CoMsole-Runde: Der Kampf läuft beim Gastgeber – nur die Pause geht (als Start-Knopf) zu ihm
    if (this.puppe) { if (name === 'pause') this.mitStartKnopf(); return; }
    if (name === 'rotor' && this.modus === 'manuell') this.waffeAn = !this.waffeAn;
    if (name === 'modus') {
      const liste = Object.keys(MODI);
      this.modus = liste[(liste.indexOf(this.modus) + 1) % liste.length];
      this.meldung(`Waffenmodus: ${MODI[this.modus]}`, 'info');
    }
    if (name === 'telemetrie') this.telemetrie = !this.telemetrie;
    if (name === 'pause') { this.pause = !this.pause; if (this.pauseSteuerung) this.pauseAnsicht(false); this.pauseFrageSetzen(null); }
    if (name === 'aufgeben') {
      // Mit mehreren Bots gewinnt nicht irgendein Gegner: Wer aufgibt, ist raus, die übrigen Teams wertet die Jury
      if (this.bots.length > 2) {
        this.spieler.raus ||= { t: this.zeit, grund: 'hat aufgegeben' };
        return this.juryTeams({ ohne: this.spieler.teamNr, grund: `${this.spieler.name} gibt auf`, art: 'Aufgabe' });
      }
      this.beenden({ sieger: this.gegner, verlierer: this.spieler, grund: 'aufgegeben', art: 'Aufgabe', ohneFinisher: this.bots.some((b) => b.mensch > 0) });
    }
  }

  // ---------- Spielmenü (im Pausenmenü): Neu beginnen, Hauptmenü ----------
  // Was den laufenden Kampf kostet, fragt einmal nach: Der erste Druck zeigt „Wirklich? Noch mal drücken“.
  // In der CoMsole-Runde entscheidet nur der Gastgeber (bei ihm läuft der Kampf für alle): „Neu beginnen“ startet ihn für
  // alle neu, statt ins Hauptmenü geht es für alle zurück in die Lobby. Gast-Geräte haben dieses Menü nicht.
  pauseFrageSetzen(frage) {
    this.pauseFrage = frage;
    if (!this.pauseNeuKnopf) return;
    const runde = this.rundeAn?.();
    this.pauseNeuKnopf.lastElementChild.textContent = frage === 'neu' ? 'Wirklich? Noch mal drücken' : 'Neu beginnen';
    this.pauseRausKnopf.lastElementChild.textContent = frage === 'raus' ? 'Wirklich? Noch mal drücken' : runde ? 'Zur Lobby' : 'Hauptmenü';
    this.pauseNeuKnopf.title = runde ? 'Den Kampf für alle von vorn starten, ohne Wertung' : 'Diesen Kampf von vorn starten, ohne Wertung';
    this.pauseRausKnopf.title = runde ? 'Kampf für alle abbrechen, zurück in die Lobby' : 'Kampf ohne Wertung abbrechen, zurück ins Hauptmenü';
  }

  pauseMenuePunkt(was) {
    if (!this.laeuft) return;
    if (this.pauseFrage !== was) { this.pauseFrageSetzen(was); return; }
    this.pauseFrageSetzen(null);
    const runde = this.rundeAn?.();
    const tutorial = this.kampf?.art === 'tutorial';
    this.kampfAbbrechen();
    if (was === 'neu') {
      if (runde) this.rundeStarten(); // prüft, ob noch alle bereit sind – sonst geht es in die Lobby
      else this.start();
      return;
    }
    if (tutorial) { // Die Probefahrt endet ohne Wertung; das Tutorial lässt sich unter „Spielstand“ wiederholen
      this.app.tutorial?.zeige(null);
      if (this.app.tutorial) this.app.tutorial.kampf = null;
      this.kampfArt = 'leiter';
    }
    if (runde) { this.rundeErgebnis('Kampf abgebrochen'); this.zeigeSetup(); }
    else this.app.zeigeTab('menue');
  }

  // Kampf ohne Wertung beenden: kein Ergebnis, keine Punkte, keine Aufträge
  kampfAbbrechen() {
    if (!this.laeuft) return;
    this.siegerShow = null;
    this.ausstehend = null;
    if (this.finisher) { this.finisherAufraeumen(); this.finisher = null; }
    this.leicht = null;
    this.finisherBox.classList.add('versteckt');
    this.kinoBox.className = 'kino versteckt';
    this.container.classList.remove('standbild');
    this.zeitlupe = 0;
    this.stopp = 0;
    this.tutHalt = false;
    this.laeuft = false;
    this.pause = false;
    this.pauseBox.classList.add('versteckt');
    if (this.pauseSteuerung) this.pauseAnsicht(false);
    this.hud.classList.add('versteckt');
    this.tasten.clear();
    ton.still();
    kommentar.weg();
  }

  // Controller einmal pro Bild abfragen: Tasten im Kampf, ✕/○ und Steuerkreuz in den Menüs
  padUpdate() {
    // Gast in einer CoMsole-Runde: Im Kampf liegt die Fernsteuerung über dem Spiel, der Controller gehört dann ihr
    if (this.rundeFernAn) return;
    const p = this.pad, K = KNOPF;
    const zahl = this.zahlPads();
    // Weitere Controller: im Kampf gehören sie den anderen Menschen (nur Pause hier, fahren fragt ihre Steuerung selbst ab),
    // im Menü dürfen sie mitbedienen
    for (const q of this.pads.slice(1)) q.poll();
    const zweiterDa = this.pad2.verbunden;
    // Wird ein Controller erst im Kampf erkannt, fährt der Spieler, dem er zugeteilt ist, ab jetzt damit
    if (this.laeuft) for (const m of this.menschen || []) {
      if (!m.nr || !m.pad) continue;
      if (m.pad.verbunden && !m.padDa) this.hinweis(`Spieler ${m.nr + 1} fährt mit Controller ${this.pads.indexOf(m.pad) + 1}`);
      m.padDa = m.pad.verbunden;
      if (m.pad !== p && this.padPause(m.pad) && !this.belegWarten) this.aktion('pause');
    }
    // Menü neu zeichnen, wenn sich die Zahl der Controller ändert (Mehrspieler zeigt, wer welchen hat)
    if (zahl !== this.padZahl) {
      const vorher = this.padZahl;
      this.padZahl = zahl;
      if (vorher !== undefined && zahl > vorher && zahl > 1) this.hinweis(`${zahl} Controller verbunden`);
      if (vorher !== undefined && this.aktiv && !this.laeuft && !this.setupBox.classList.contains('versteckt')) this.zeigeSetup();
      this.padAnzeige();
    }
    if (!p.poll()) {
      if (this.padDa) {
        this.padDa = false;
        this.hinweis('Controller getrennt');
        if (this.laeuft && this.eingabe === 'pad') this.pause = true;
        this.eingabe = 'tasten';
        this.padAnzeige();
        if (this.aktiv && !this.laeuft && !this.setupBox.classList.contains('versteckt')) this.zeigeSetup();
      }
      return;
    }
    if (!this.padDa) {
      this.padDa = true;
      this.hinweis(`${p.name} verbunden`);
      this.padAnzeige();
      if (this.aktiv && !this.laeuft && !this.setupBox.classList.contains('versteckt')) this.zeigeSetup();
    }
    if (this.intro && this.laeuft && this.pads.some((q) => q.jetzt.some((_, i) => q.neu(i)))) { if (!this.padFremd(p)) this.eingabe = 'pad'; this.introEnde(); return; }
    // Wartet die Steuerungstafel auf einen neuen Knopf, gehört der Controller ihr
    if (this.belegFangPad(p)) return;
    // Außerhalb des Kampfes bedient der Controller die Menüs – der zuletzt benutzte, wenn zwei dran sind
    if (!this.laeuft) {
      // Schlussszene nach dem Kampf: Der Kampf ist vorbei, aber noch kein Blatt da. ✕/Options überspringen sie
      // (siegerSchritt) – das Menü darf hier nichts wählen, sonst drückt ✕ den einzigen Knopf in Reichweite: „Menü“.
      if (this.siegerShow) { if (this.siegerShow.tanz && p.benutzt) this.eingabe = 'pad'; this.menue.rahmenWeg(); return; }
      const anderer = zweiterDa && !p.benutzt ? this.pads.slice(1).find((q) => q.benutzt) : null;
      if (anderer) this.menuePad = anderer;
      else if (p.benutzt || !zweiterDa) this.menuePad = p;
      const mp = this.menuePad || p;
      if (this.aktiv && mp.benutzt) this.eingabe = 'pad';
      const box = this.aktiv ? [this.setupBox, this.ergebnisBox].find((b) => !b.classList.contains('versteckt')) : null;
      // Neues Blatt oder Fenster (Ergebnis, Vorbereitung, Hilde …): Auswahl vergessen – dann drückt ✕ den vorausgewählten Hauptknopf
      const ort = this.menue.bereich() !== document.body ? this.menue.bereich() : box;
      if (ort !== this.menueOrt) { this.menueOrt = ort; this.menue.rahmenWeg(); this.menue.letzterOrt = null; }
      this.menue.update(mp, () => { if (box === this.ergebnisBox) this.zeigeSetup(); }, !!box);
      return;
    }
    // Pausenmenü: wie ein Fenster mit dem Controller bedienen – Steuerkreuz wählt, ✕ drückt (ohne Auswahl: „Weiter“),
    // ○ oder Options machen weiter. Beim Öffnen ist „Weiter“ schon gewählt, damit man sieht, wo man ist.
    const pauseOffen = this.aktiv && this.laeuft && this.pause && !this.finisher?.laeuft && !this.padFremd(p);
    if (pauseOffen) {
      if (!this.pauseWarOffen) { this.pauseWarOffen = true; this.menue.rahmenWeg(); this.menue.waehle(this.pauseBox.querySelector('button.primaer')); }
      if (this.padPause(p)) { this.aktion('pause'); return; }
      // ○: aus der Steuerungstafel zurück ins Pausenmenü, sonst weiter
      this.menue.update(p, () => (this.pauseSteuerung ? this.pauseAnsicht(false) : this.aktion('pause')), true);
      return;
    }
    if (this.pauseWarOffen) { this.pauseWarOffen = false; this.menue.rahmenWeg(); }
    if (this.menue.zeiger) this.menue.zeigerWeg(); // Im Kampf gehört der rechte Stick nicht dem Menü-Zeiger
    if (!this.aktiv) return;
    if (this.laeuft && this.padFremd(p)) {
      // Der erste Controller gehört einem anderen Spieler: Er kann pausieren, schaltet aber nichts an Spieler 1 um
      if (this.padPause(p)) this.aktion('pause');
      // Fährt Spieler 1 mit einem anderen Controller, gelten dessen Knöpfe für ihn
      const eigen = this.padP1;
      if (eigen && eigen !== p) this.padAktionen(eigen);
      return;
    }
    this.padAktionen(p);
  }

  // Knöpfe von Spieler 1 im Kampf: Pause, Finisher, Waffenmodus, Rotor, Telemetrie, Replay
  padAktionen(p) {
    const K = KNOPF;
    if (p.benutzt) this.eingabe = 'pad';
    if (this.laeuft) {
      if (this.padPause(p)) this.aktion('pause');
      if (p.neu(K.kreis) && this.finisher?.laeuft) { this.finisherUeberspringen(); return; }
      if ((p.neu(K.kreuz) || p.neu(K.dreieck)) && this.finisher?.laeuft) { this.finisherDruck(); return; }
      // Finisher-Angebot: △ nimmt es an, ○ drückt es weg – ✕ bleibt die Waffe
      if (p.neu(K.dreieck) && this.finisherBestaetigen()) return;
      if (p.neu(K.kreis) && this.finisherAblehnen()) return;
      if (padNeu(p, 'modus')) this.aktion('modus');
      if (padNeu(p, 'rotor') || (padNeu(p, 'waffe') && !this.spieler?.arm)) this.aktion('rotor');
      if (padNeu(p, 'telemetrie')) this.aktion('telemetrie');
      if (padNeu(p, 'replay')) this.replaySichern();
    }
  }

  // Kurzer Hinweis oben in der Mitte (auch außerhalb des Kampfes sichtbar)
  hinweis(text) {
    const z = el('div', { class: this.aktiv ? 'toast' : 'toast frei' }, text);
    (this.aktiv ? this.container.parentElement : document.body).append(z);
    setTimeout(() => z.remove(), 2600);
  }

  // Controller-Knopf in der Kopfzeile: zeigt in jedem Reiter, ob ein Controller erkannt ist
  padAnzeige() {
    const k = document.getElementById('pad-knopf');
    if (!k) return;
    const n = this.zahlPads();
    k.classList.toggle('verbunden', n > 0);
    k.title = n ? `${this.pad.name} verbunden${n > 1 ? ` (${n} Controller)` : ''}` : 'Kein Controller erkannt – anklicken für Hilfe';
  }

  // Klick auf den Controller-Knopf: sagen, was los ist
  padHinweis() {
    const n = this.zahlPads();
    this.hinweis(n ? `${this.pad.name} verbunden${n > 1 ? ` · ${n} Controller` : ''}`
      : 'Kein Controller erkannt: anschließen, ins Spiel klicken und am Controller eine Taste drücken');
  }

  rumble(dauer, stark, schwach) {
    if (this.eingabe === 'pad') this.padP1?.rumble(dauer, stark, schwach);
  }

  // Steuerung von Spieler 1 (in der Messung wird sie durch einen Computer-Piloten ersetzt)
  spielerSteuerung(dist, dt = 1 / 60) {
    return this.menschSteuerung(this.menschen?.[0] || { nr: 0, bot: this.spieler, tasten: 'alle', pad: this.pad }, dist, dt, this.gegner);
  }

  // Tastenbelegung je Spieler: allein fährt man mit WASD oder Pfeilen; zu zweit hat jeder seine Hälfte der Tastatur
  static TASTEN = {
    // allein: die einstellbare Belegung aus src/belegung.js (siehe tastenAlle)
    wasd: { vor: ['w'], zurueck: ['s'], links: ['a'], rechts: ['d'], waffe: [' '], auf: ['r'], sprint: ['#ShiftLeft'], schleich: ['#KeyC'] },
    keine: { vor: [], zurueck: [], links: [], rechts: [], waffe: [], auf: [], sprint: [], schleich: [] }, // fährt nur mit Controller
    pfeile: { vor: ['arrowup'], zurueck: ['arrowdown'], links: ['arrowleft'], rechts: ['arrowright'], waffe: ['enter', '#NumpadEnter'], auf: ['-', '#Numpad0', '#Slash'], sprint: ['#ShiftRight'], schleich: ['#Period', '#Numpad1'] },
  };

  static tastenAlle() {
    return Object.fromEntries(['vor', 'zurueck', 'links', 'rechts', 'waffe', 'auf', 'sprint', 'schleich'].map((id) => [id, tastenListe(id)]));
  }

  // Hat der Bot vorne bzw. hinten eine funktionierende Waffe (Rotor oder Gelenkwaffe)?
  static vornBewaffnet(b) { return b.waffen.some((W) => W.zone === 'waffe' && W.rt.alive) || b.arme.some((X) => !X.heck && X.rt.alive); }
  static heckBewaffnet(b) { return b.waffen.some((W) => W.zone === 'heck' && W.rt.alive) || b.arme.some((X) => X.heck && X.rt.alive); }

  // Richtungssteuerung: (x, z) zeigt aus Sicht der Kamera, wohin es gehen soll (Stick oder Tasten) –
  // der Bot dreht sich selbst dorthin und fährt los, sobald die Nase ungefähr stimmt. Rückgabe [gas, lenk].
  richtungFahren(m, sp, x, z, mag, dt) {
    const f = TMP.set(0, 0, -1).applyQuaternion(sp.pose().quat);
    const fl = Math.hypot(f.x, f.z) || 1;
    const fx = f.x / fl, fz = f.z / fl, dx = x / mag, dz = z / mag;
    const fehlerVorn = Math.atan2(dx * -fz + dz * fx, dx * fx + dz * fz);
    // Mit Heckwaffe fährt der Bot mit dem Ende voran, das schon eher in Stickrichtung zeigt: Zeigt der Stick nach hinten,
    // geht es rückwärts statt erst umzudrehen. Etwas Spiel beim Wechsel, damit er nicht hin- und herspringt.
    // Die Lenkung dreht Front und Heck gleich herum – rückwärts bleibt ihr Vorzeichen.
    if (!Arena.heckBewaffnet(sp)) m.heckVoran = false;
    else {
      const hinten = Math.abs(fehlerVorn) > Math.PI / 2;
      const spiel = Math.abs(Math.abs(fehlerVorn) - Math.PI / 2) > 0.35;
      if (spiel) m.heckVoran = hinten;
    }
    const s = m.heckVoran ? -1 : 1;
    const fehler = m.heckVoran ? Math.atan2(dx * fz - dz * fx, -dx * fx - dz * fz) : fehlerVorn;
    const dreh = sp.body.angvel().y;
    const lenk = clamp(fehler * 2.2 + dreh * 0.1, -1, 1);
    let gas = s * mag * Math.max(0, Math.cos(fehler)) ** 2;
    // Klemmt das führende Ende an Wand oder Gegner und der Bot kommt nicht herum, setzt er kurz zurück
    const klemmt = Math.abs(fehler) > 0.7 && Math.abs(dreh) < 0.8;
    m.klemmZeit = klemmt ? (m.klemmZeit || 0) + dt : 0;
    if (m.klemmZeit > 0.3) { m.rueckZeit = 0.35; m.klemmZeit = 0; }
    if (m.rueckZeit > 0) { m.rueckZeit -= dt; gas = -s * mag; }
    return [gas, lenk];
  }

  // m: { nr, bot, tasten, pad } – Spieler 1 nutzt den zuletzt benutzten Weg (Tastatur oder Controller), Spieler 2 seinen eigenen
  menschSteuerung(m, dist, dt = 1 / 60, ziel = this.gegner) {
    const t = this.tasten, sp = m.bot, belegung = Arena.TASTEN[m.tasten] || Arena.tastenAlle();
    const halt = (liste) => liste.some((x) => t.has(x));
    // Spieler 1 lenkt nur dann mit dem ersten Controller, wenn der nicht Spieler 2 gehört
    const erster = m.nr === 0;
    // Touch-Steuerung (nur Spieler 1) verhält sich wie ein Controller mit Stick und Knöpfen
    const touch = erster && this.eingabe === 'touch' ? this.touch : null;
    const p = touch || m.pad || null;
    if (!erster && p?.benutzt) m.eingabe = 'pad';
    if (!erster && ['vor', 'zurueck', 'links', 'rechts', 'waffe'].some((x) => halt(belegung[x]))) m.eingabe = 'tasten';
    const padAktiv = !!touch || (!!p?.verbunden && (erster ? this.eingabe === 'pad' : m.eingabe === 'pad'));
    // Fernsteuerung eines Gasts in der CoMsole-Runde (runde.js): immer Richtungssteuerung und Standard-Knöpfe – die
    // Einstellungen des Gastgebers für seinen eigenen Controller gelten für sie nicht
    const fern = !touch && /\(CoMsole Platz \d+\)$/.test(String(p?.roh?.id || ''));
    const modus = erster ? this.modus : 'auto';
    let gas, lenk;
    if (padAktiv) {
      const K = KNOPF;
      const kreuzGas = (p.an(K.hoch) ? 1 : 0) - (p.an(K.runter) ? 1 : 0);
      const kreuzLenk = (p.an(K.rechts) ? 1 : 0) - (p.an(K.links) ? 1 : 0);
      const trigger = p.r2 - p.l2;
      const mag = Math.hypot(p.lx, p.ly);
      if (touch?.rueckwaerts) {
        // Touch-Knopf „Zurück“: volle Fahrt rückwärts, der Stick lenkt wie beim Auto (rechts zieht das Heck nach rechts)
        gas = -1;
        lenk = -Math.sign(p.lx) * Math.abs(p.lx) ** 1.4;
      } else if (trigger || kreuzGas || kreuzLenk) {
        // Rennspiel-Belegung: R2 Gas, L2 rückwärts, Stick lenkt. Kleine Ausschläge lenken fein.
        gas = clamp(trigger + kreuzGas, -1, 1);
        const x = clamp(p.lx + kreuzLenk, -1, 1);
        lenk = Math.sign(x) * Math.abs(x) ** 1.5 * (0.8 + 0.2 * Math.abs(gas));
        if (gas < -0.15) lenk = -lenk; // rückwärts wie beim Auto: Stick nach rechts zieht das Heck nach rechts
      } else if (mag > 0 && this.app.spiel.stick === 'rc' && !fern) {
        // Fernsteuerung (wählbar): Stick nach vorn = Gas, zurück = rückwärts, links/rechts = lenken – aus Sicht des Bots
        gas = -p.ly;
        const rueck = gas < -0.15 ? -1 : 1; // rückwärts wie beim Auto lenken
        lenk = rueck * Math.sign(p.lx) * Math.abs(p.lx) ** 1.4 * (0.8 + 0.2 * Math.abs(gas));
      } else if (mag > 0) {
        // Richtungssteuerung (Standard): Der Stick zeigt, wohin es gehen soll (aus Sicht der Kamera)
        [gas, lenk] = this.richtungFahren(m, sp, p.lx, p.ly, mag, dt);
      } else gas = lenk = 0;
      m.gasGlatt = gas;
      m.lenkGlatt = lenk;
    } else if (this.app.spiel?.tastatur === 'richtung') {
      // Tastatur mit Richtungssteuerung (wählbar): WASD bzw. Pfeile zeigen wie der Stick, wohin es gehen soll –
      // oben = vom Bildschirm weg, zwei Tasten zusammen schräg. Der Bot dreht sich selbst dorthin.
      const x = (halt(belegung.rechts) ? 1 : 0) - (halt(belegung.links) ? 1 : 0);
      const z = (halt(belegung.zurueck) ? 1 : 0) - (halt(belegung.vor) ? 1 : 0);
      const mag = Math.hypot(x, z);
      if (mag > 0) [gas, lenk] = this.richtungFahren(m, sp, x / mag, z / mag, 1, dt); // schräg nicht schneller
      else { gas = lenk = 0; m.klemmZeit = m.rueckZeit = 0; }
      // Anfahren kurz weich wie bei der Tastatur sonst, bremsen sofort
      m.gasGlatt = nachfuehren(m.gasGlatt || 0, gas, Math.abs(gas) > Math.abs(m.gasGlatt || 0) ? 9 : 20, dt);
      m.lenkGlatt = lenk;
      gas = m.gasGlatt;
    } else {
      // Tastatur: Gas und Lenkung laufen kurz an, statt zu springen – kurzes Tippen korrigiert fein,
      // gehalten dreht der Bot voll. Im Stand etwas langsamer drehen als in voller Fahrt lenken.
      const gasZiel = (halt(belegung.vor) ? 1 : 0) - (halt(belegung.zurueck) ? 1 : 0);
      const richtung = (halt(belegung.rechts) ? 1 : 0) - (halt(belegung.links) ? 1 : 0);
      // Rückwärts wie beim Auto: „rechts“ zieht das Heck nach rechts
      const lenkZiel = richtung * (gasZiel < 0 ? -1 : 1) * (0.82 + 0.18 * Math.abs(gasZiel));
      m.gasGlatt = nachfuehren(m.gasGlatt || 0, gasZiel, gasZiel && Math.sign(gasZiel) === Math.sign(m.gasGlatt || gasZiel) ? 7 : 14, dt);
      m.lenkGlatt = nachfuehren(m.lenkGlatt || 0, lenkZiel, lenkZiel && Math.sign(lenkZiel) === Math.sign(m.lenkGlatt || lenkZiel) ? 11 : 18, dt);
      gas = m.gasGlatt;
      lenk = m.lenkGlatt;
    }
    if (erster) { this.gasGlatt = m.gasGlatt; this.lenkGlatt = m.lenkGlatt; }
    // Auto-Attack reagiert auch auf Hausbots – sonst bliebe der Rotor aus, solange der eigentliche Gegner weit weg ist
    const haus = (this.hausbots || []).filter((h) => h.alive);
    const spPos = sp.pose().pos;
    const nah = Math.min(dist, ...haus.map((h) => h.pose().pos.distanceTo(spPos)));
    const armZiele = ziel ? [ziel, ...haus] : haus;
    const waffe = modus === 'dauer' || (modus === 'auto' && nah < 0.9) || (modus === 'manuell' && this.waffeAn);
    // Gelenkwaffe: Leertaste / ✕ gedrückt halten; bei Auto-Attack zusätzlich automatisch, sobald der Gegner im Wirkbereich ist
    // Die Kanone schießt einmal je Tastendruck – gedrückt halten ist kein Dauerfeuer
    // Touch-Knöpfe hängen an den Standardknöpfen, ein echter Controller folgt der Belegung
    const knopf = (id, standard) => (touch || fern ? !!p?.an(standard) : padAn(p, id));
    const taste = halt(belegung.waffe) || knopf('waffe', KNOPF.kreuz);
    let arm = taste;
    if (sp.sonder?.typ === 'kanone') { const neu = arm && !m.schussVorher; m.schussVorher = arm; arm = neu; }
    // Flipper: Taste halten lädt auf, Loslassen wirft. Gerade losgelassen – dann diesen Takt nicht automatisch weiterladen.
    const losgelassen = !taste && m.tasteVorher;
    m.tasteVorher = taste;
    // Auto-Attack beim Flipper: lädt ohne Taste von selbst, aber nur halb so schnell, und wirft ab der Nennkraft
    const autoFlipper = (A, imZiel) => A.abkuehlen <= 0 && !(imZiel && sp.flipperKraft(A) >= 1);
    const istFlipper = (A) => A.pneumatik && A.def.ausloesen === 'stoss';
    let halb = false;
    if (!arm && !losgelassen && modus !== 'manuell' && sp.arm && armZiele.length) {
      const imZiel = armZiele.some((z) => sp.inArmZone(z));
      m.armPuls = !m.armPuls;
      if (istFlipper(sp.arm)) { arm = autoFlipper(sp.arm, imZiel); halb = arm; }
      else arm = imZiel && (sp.arm.def.ausloesen === 'halten' || m.armPuls);
    }
    this.armPuls = m.armPuls;
    // Heckwaffe: dieselbe Taste löst beide Gelenkwaffen aus; bei Auto-Attack feuert die hintere, sobald der Gegner hinter dem Bot steht
    const hinten = sp.arme?.find((a) => a.heck && a.rt.alive);
    let armHeck = taste;
    if (!armHeck && !losgelassen && modus !== 'manuell' && hinten && armZiele.length) {
      const imZiel = armZiele.some((z) => sp.inArmZone(z, 0, hinten));
      if (istFlipper(hinten)) { armHeck = autoFlipper(hinten, imZiel); halb ||= armHeck; }
      else armHeck = imZiel && (hinten.def.ausloesen === 'halten' || m.armPuls);
    }
    if (sp.arm?.heck) arm = false; // nur eine Heckwaffe: die läuft über armHeck
    [gas, lenk] = this.fahrAssistent(gas, lenk, sp, ziel, erster);
    // Aufrichter: R / ○ auslösen; außer im Modus Manuell richtet sich der Bot auch von selbst auf
    sp.autoAufrichten = modus !== 'manuell';
    return { gas, lenk, waffe, arm, armHeck, armHalb: halb && !taste, aufrichten: halt(belegung.auf) || knopf('auf', KNOPF.kreis),
      // Schultertasten: R1 (oder L3) sprintet, L1 schleicht; auf der Tastatur Umschalt und C
      sprint: halt(belegung.sprint) || knopf('sprint', KNOPF.r1), schleich: halt(belegung.schleich) || knopf('schleich', KNOPF.l1) };
  }

  // Fahrassistent (Slot „Fahrassistent“, Stufe I–III): mischt sich in Gas und Lenkung, solange der Spieler nicht selbst lenkt.
  //   I   Zielhilfe: Waffe auf den Gegner drehen, wenn er ungefähr davor steht
  //   II  Stabilisator: Schleudern und Übersteuern abfangen, Richtung halten; Zielhilfe auch seitlich
  //   III Kopilot: Abstand zur Bande, rechtzeitig bremsen, Nase von der Wand weg; Zielhilfe rundum
  //   Vor Grube und Bodensägen hilft jede Stufe ausweichen: I bremst und lenkt nur ein wenig mit, II deutlich, III meidet sie ganz.
  fahrAssistent(gas, lenk, sp = this.spieler, ge = this.gegner, anzeigen = true) {
    const st = sp.wk?.assistent || 0;
    if (anzeigen) this.assistAktiv = '';
    if (!st || !sp.kannFahren() || this.finisher?.laeuft || !ge) return [gas, lenk];
    const { pos, quat } = sp.pose();
    const f = new V(0, 0, -1).applyQuaternion(quat).setY(0);
    if (f.lengthSq() < 0.2) return [gas, lenk]; // liegt auf der Seite
    f.normalize();
    const lv = sp.body.linvel(), dreh = sp.body.angvel().y;
    // Winkel von der Fahrtrichtung zu einer Wunschrichtung – gleiche Vorzeichen wie die Lenkung
    const winkelZu = (dx, dz, fx = f.x, fz = f.z) => Math.atan2(dx * -fz + dz * fx, dx * fx + dz * fz);
    const hin = (fehler) => clamp(fehler * 2.2 + dreh * 0.1, -1, 1);
    const eigen = Math.abs(lenk); // so stark lenkt der Spieler selbst
    const aktiv = [];
    // --- Rand: Grube und Bodensägen (jede Stufe), Bande (Stufe III) ---
    let rand = false;
    {
      const r = Math.hypot(sp.zonenInfo.L, sp.zonenInfo.B) * 0.0005 + 0.14; // gewünschter Abstand der Bot-Mitte zum Rand
      const tempo = Math.hypot(lv.x, lv.z);
      const vor = 0.18 + tempo * 0.3; // Bremsweg voraus
      const sinn = gas >= 0 ? 1 : -1;  // wohin es geht
      const px = pos.x + f.x * sinn * vor, pz = pos.z + f.z * sinn * vor;
      let raus = null; // Richtung, in der die Gefahr liegt
      if (st >= 3 && (Math.abs(px) > A - r || Math.abs(pz) > A - r)) raus = new V(Math.abs(px) > A - r ? Math.sign(px) : 0, 0, Math.abs(pz) > A - r ? Math.sign(pz) : 0).normalize(); // in der Ecke beide Banden
      // Grube und Bodensägen sind tabu – auch wenn der Gegner davorsteht
      // Niedrige Stufen schauen weniger weit voraus und merken die Gefahr später
      let tabu = false;
      const sicht = [0, 0.3, 0.5, 1][st], gx = pos.x + f.x * sinn * vor * sicht, gz = pos.z + f.z * sinn * vor * sicht;
      const g = this.grube;
      if (g && Math.abs(gx - g.x) < g.halb + r * 0.6 && Math.abs(gz - g.z) < g.halb + r * 0.6) { raus = new V(g.x - pos.x, 0, g.z - pos.z).normalize(); tabu = true; }
      for (const s of this.saegen || []) {
        const nah = (x, z) => Math.hypot(x - s.x, z - s.z) < SAEGE_R + 0.06 + r * 0.6;
        if (nah(gx, gz) || nah(pos.x, pos.z)) { raus = new V(s.x - pos.x, 0, s.z - pos.z).normalize(); tabu = true; break; }
      }
      // Steht der Gegner zwischen mir und der Bande, will ich ihn dort hindrücken – dann greift der Wächter nicht
      const zuGe = ge.pose().pos.sub(pos).setY(0);
      const drueckt = !tabu && zuGe.length() < 0.55 && zuGe.normalize().dot(f) * sinn > 0.6;
      if (raus && Math.abs(gas) > 0.1 && !drueckt) {
        rand = true;
        // Wie stark der Assistent eingreift: an Grube und Sägen je nach Stufe nur ein Stück, der Kopilot ganz
        const k = tabu ? [0, 0.2, 0.35, 1][st] : 1;
        const zu = (f.x * raus.x + f.z * raus.z) * sinn; // wie frontal es auf die Gefahr zugeht
        if (zu > 0.2) {
          if (k >= 1) gas = tempo > 0.5 ? -sinn * Math.min(1, zu * 1.3) : gas * Math.max(0, 1 - zu * 1.3); // schnell und frontal: Gegenschub
          else gas *= 1 - k * Math.min(1, zu); // Stufe I/II: nur Gas wegnehmen, kein Gegenschub
        }
        // wegdrehen: an der Gefahr vorbei in die Richtung, in die die Nase schon eher zeigt
        if (eigen < 0.5) {
          const tx = -raus.z, tz = raus.x, seite = (f.x * tx + f.z * tz) >= 0 ? 1 : -1;
          const wx = tx * seite - raus.x * 1.1, wz = tz * seite - raus.z * 1.1;
          lenk += (hin(winkelZu(wx, wz)) * sinn - lenk) * (1 - eigen * 2) * k;
          if (k >= 1 && tempo <= 0.5 && gas * sinn < 0.35) gas = 0.35 * sinn; // nicht stehen bleiben, sondern herumfahren
        }
        aktiv.push(tabu ? 'Gefahr' : 'Rand');
      }
    }
    // --- Zielhilfe ---
    if (!rand && !ge.ko) {
      const zu = ge.pose().pos.sub(pos).setY(0), dist = zu.length();
      const vorn = Arena.vornBewaffnet(sp), heck = Arena.heckBewaffnet(sp);
      const fehlerZu = (s) => dist > 0.01 ? winkelZu(zu.x / dist, zu.z / dist, f.x * s, f.z * s) : 0;
      // Mit welchem Ende zielen: nur eine Waffe – mit der. Vorne und hinten – mit dem Ende, mit dem der Spieler gerade fährt;
      // steht er fast, mit dem, das schon eher zum Gegner zeigt.
      let s = heck && !vorn ? -1 : 1;
      if (vorn && heck) s = gas < -0.1 ? -1 : gas > 0.1 ? 1 : Math.abs(fehlerZu(-1)) < Math.abs(fehlerZu(1)) ? -1 : 1;
      const fehler = fehlerZu(s);
      const frei = 1 - Math.min(1, eigen / [0, 0.2, 0.4, 0.7][st]);
      if (dist < [0, 1.1, 1.6, 4][st] && Math.abs(fehler) < [0, 0.9, 1.8, 3.2][st] && frei > 0 && Math.abs(fehler) > 0.03) {
        lenk += (hin(fehler) - lenk) * frei * [0, 0.6, 0.85, 1][st];
        aktiv.push('Ziel');
      }
    }
    // --- Stabilisator (ab Stufe II) ---
    if (st >= 2) {
      // Querrutschen: Fahrt quer zur Nase heißt, der Bot schleudert – Gas zurück, gegenlenken
      const quer = lv.x * -f.z + lv.z * f.x;
      if (Math.abs(quer) > 0.35) {
        gas *= 0.65;
        if (eigen < 0.6) lenk = clamp(lenk + clamp(quer * 0.5, -0.4, 0.4) * (gas >= 0 ? 1 : -1), -1, 1);
        aktiv.push('Stabil');
      } else if (eigen < 0.08 && !aktiv.length && Math.abs(dreh) > 0.6) {
        // Niemand lenkt, der Bot dreht trotzdem (Treffer, Waffenzug): Drehung herausnehmen
        lenk = clamp(dreh * 0.3, -0.7, 0.7);
        aktiv.push('Stabil');
      }
    }
    if (anzeigen) this.assistAktiv = aktiv.join(' · ');
    return [clamp(gas, -1, 1), clamp(lenk, -1, 1)];
  }

  // ---------- Setup & Start ----------
  zeigen() {
    this.aktiv = true;
    this.groesse();
    if (!this.laeuft) this.zeigeSetup();
  }

  verbergen() {
    this.siegerFertig(); // Schlussszene nicht hängen lassen – das Ergebnis muss gewertet werden
    this.aktiv = false;
    ton.musikStil('menue');
    ton.still();
    kommentar.weg();
    this.tasten.clear();
    if (this.laeuft) this.pause = true;
  }

  zeigeSetup() {
    this.ergebnisBox.classList.add('versteckt');
    this.hud.classList.add('versteckt');
    const box = this.setupBox;
    box.classList.remove('versteckt');
    box.innerHTML = '';
    requestAnimationFrame(() => this.app.tutorial?.setupGezeigt(this));
    // CoMsole-Runde: nur die Runden-Arena (src/rundeView.js)
    if (this.rundeAn()) { this.ansicht = 'mehr'; this.app.bauModus(); return this.zeigeRunde(box); }
    // Das Menü folgt dem Spielmodus: Story → Leiter, Turnier → Turnier, Arena → freies Duell oder Mehrspieler
    const m = this.app.spiel.modus || 'story';
    if (m === 'story') this.ansicht = 'leiter';
    else if (m === 'turnier') this.ansicht = 'turnier';
    else if (this.ansicht !== 'frei' && this.ansicht !== 'mehr') this.ansicht = this.freiAnsicht || 'frei';
    this.app.bauModus();
    if (this.ansicht === 'mehr') return this.zeigeMehr(box);
    if (this.ansicht === 'turnier') return this.zeigeTurnier(box);
    if (this.ansicht === 'frei') return this.zeigeFrei(box);
    return this.zeigeStory(box);
  }

  // Karte je Bot: drehbares 3D-Modell, Name, das Wichtigste als Icon-Chips – Details stehen im Tooltip
  // Mitte des Kampfplakats: VS-Emblem und darunter die wichtigsten Kennwerte beider Bots als gespiegelte Balken –
  // wer vorn liegt, sieht man ohne zu lesen. a = eigene Werte, b = die des Gegners.
  duellMitte(vs, a, b) {
    const REIHE = ['angriff', 'panzerung', 'tempo', 'schub', 'wendigkeit', 'stabilitaet'];
    return el('div', { class: 'duell-mitte' },
      el('div', { class: 'vs-emblem', 'aria-hidden': 'true' }, el('b', {}, vs)),
      a && b ? el('div', { class: 'vs-band', role: 'img', 'aria-label': `Kennwerte im Vergleich: ${REIHE.map((w) => `${WERT_NAMEN[w]} ${a[w]} gegen ${b[w]}`).join(', ')}` },
        ...REIHE.map((w) => el('div', { class: 'vs-zeile', title: `${WERT_NAMEN[w]}\n${a[w]} gegen ${b[w]}` },
          el('b', { class: a[w] > b[w] ? 'vorn' : '' }, a[w]),
          el('span', { class: 'vs-balken links' }, el('i', { style: `width:${a[w]}%` })),
          icon(w, 15),
          el('span', { class: 'vs-balken rechts' }, el('i', { style: `width:${b[w]}%` })),
          el('b', { class: b[w] > a[w] ? 'vorn' : '' }, b[w])))) : null);
  }

  duellKarte(seite, name, k, bp, zusatz = []) {
    const chip = (symbol, text, titel = '') => el('span', { class: 'chip-info', title: titel }, icon(symbol, 14), text);
    // Nebensachen nur als Zeichen: was es ist, sagt der Tooltip
    const zeichen = (symbol, titel, kurz = null) => el('span', { class: 'chip-info nur', title: titel, 'aria-label': titel }, icon(symbol, 14), kurz);
    const w = SLOTS.waffe.optionen[k.waffe], p = waffenProfil(k.waffe);
    return el('div', { class: `duell-seite ${seite}` },
      modellAnsicht(bp, this.app.kat, { drehung: seite.startsWith('spieler') ? 0.6 : -0.6, hoehe: window.innerHeight < 860 ? 176 : 230 }),
      el('div', { class: 'duell-text' },
        el('h3', {}, name),
        el('div', { class: 'chip-reihe' },
          chip(w.typ, w.name, `${ARTEN[p.art].name}-Schaden · Krit ${Math.round(p.krit * 100)} %${p.risiko ? ` · Rückschlag ${Math.round(p.risiko * 100)} %` : ''}`),
          w.typ === 'keine' ? null : zeichen('krit', `Kritische Treffer: ${Math.round(p.krit * 100)} % Chance, ${fmt(p.kritSchaden, 1)}-facher Schaden`, `${Math.round(p.krit * 100)} %`),
          hatHeckwaffe(k) ? zeichen(SLOTS.heckwaffe.optionen[k.heckwaffe].typ, `Heckwaffe: ${SLOTS.heckwaffe.optionen[k.heckwaffe].name}`) : null,
          zeichen('material', `Material: ${SLOTS.material.optionen[k.material].name}\n${materialText(k.material)}`),
          zeichen('antrieb', `Antrieb: ${SLOTS.antrieb.optionen[k.antrieb].name}`),
          ...zusatz)));
  }

  // Chips für die Gegnerkarte: Klasse, Pilot, Feinschliff, offene Stellen
  gegnerChips(g, n = g.stufe, neuZeigen = true) {
    const zeichen = (symbol, titel, kurz = null) => el('span', { class: 'chip-info nur', title: titel, 'aria-label': titel }, icon(symbol, 14), kurz);
    const schwach = ZONEN_IDS.filter((z) => z !== 'waffe' && !(g.bp.zonen.panzer[z] > 0));
    const neu = neuZeigen && !g.variante && neueKlasse(n);
    return [
      KLASSEN[g.klasse] ? el('span', { class: 'chip-info klasse', title: `${KLASSEN[g.klasse].info}${neu ? '\nNeue Gegnerklasse!' : ''}` }, icon(KLASSEN[g.klasse].icon, 14), KLASSEN[g.klasse].name, neu ? el('b', { class: 'neu-marke' }, 'neu') : null) : null,
      zeichen('pilot', `Pilot: ${PILOT_STUFEN[g.pilot - 1].name} (Stufe ${g.pilot})${g.stil ? ` · ${g.stil}` : ''}${KAMPFWEISEN[g.art] ? `\nKampfweise: ${KAMPFWEISEN[g.art]}` : ''}`, `${g.pilot}`),
      tuningText(g.bp.tuning || g.tuning) ? zeichen('uebersetzung', `Feinschliff: ${tuningText(g.bp.tuning || g.tuning)}`) : null,
      schwach.length ? el('span', { class: 'chip-info schwach', title: `Hier hat der Gegner keine Panzerung: ${schwach.map((z) => ZONEN[z].name).join(', ')}` }, icon('krit', 14), `Offen: ${schwach.map((z) => ZONEN[z].name.replace('Räder ', '')).join(', ')}`) : null,
    ];
  }

  // Klappe mit der Steuerungshilfe (Tastatur, Controller, Menü)
  steuerKlappe() {
    return el('details', { class: 'steuer-klappe', open: this.steuerOffen ? '' : null }, el('summary', {}, icon('controller', 14), this.pad.verbunden ? `${this.pad.name} verbunden` : 'Steuerung'),
        steuerTafel(this),
        el('div', { class: 'steuerhilfe' },
          el('b', {}, 'Controller im Menü'),
          el('span', {}, el('kbd', {}, 'Steuerkreuz'), ' Knopf wählen, ', el('kbd', {}, '✕'), ' drücken, ', el('kbd', {}, '○'), ' zurück'),
          el('span', {}, el('kbd', {}, 'R-Stick'), ' freier Zeiger – ', el('kbd', {}, '✕'), ' klickt, halten und ziehen dreht 3D-Ansichten'),
          el('span', {}, el('kbd', {}, 'L2 / R2'), ' scrollen (auch: Zeiger an den Rand einer Liste)'),
          el('span', {}, el('kbd', {}, 'L1 / R1'), ' Reiter wechseln')),
        this.pad.verbunden ? null : el('p', { class: 'hinweis' }, 'Controller verbinden und eine Taste drücken.'));
  }

  // Reiter oben im Arena-Menü – nur im Arenamodus: freies Duell oder Mehrspieler
  modusTabs() {
    if ((this.app.spiel.modus || 'story') !== 'arena') return null;
    const reiter = [['frei', 'Duell', 'arena'], ['mehr', 'Mehrspieler', 'controller']];
    return el('div', { class: 'modus-tabs' }, ...reiter.map(([id, name, sym]) => el('button', {
      class: `chip-knopf ${this.ansicht === id ? 'gewaehlt' : ''}`, onclick: () => { this.ansicht = this.freiAnsicht = id; this.zeigeSetup(); },
    }, icon(sym, 16), name)));
  }

  // Wer tritt an? Liste der Teilnehmer mit Team, Bauplan und Pilot (oder Mensch)
  aufstellung() {
    const sp = this.app.spiel;
    const eigen = { bp: clone(this.app.bp), team: 0, mensch: 0 };
    if (this.kampfArt === 'mehr') return this.mehrAufstellung();
    if (this.kampfArt === 'tutorial') {
      // Probefahrt (src/tutorial.js): geliehener Bot gegen einen Gegner aus der Mitte der Leiter, immer in der Werkhalle
      const t = this.app.tutorial.aufstellung();
      this.setzeArena('werkhalle', false);
      this.gegnerDaten = t.g;
      return { teams: [1, 1], stufe: t.g.stufe, liste: [t.eigen, { bp: clone(t.g.bp), team: 1, pilot: t.g.pilot, seed: 4711, daten: t.g }] };
    }
    if (this.kampfArt === 'turnier' && sp.turnier?.zweier) return this.turnierAufstellung();
    if (this.kampfArt === 'turnier') return this.turnierAufstellungEinzel();
    if (this.kampfArt === 'leiter') return this.storyAufstellung(eigen);
    const g = this.kampfArt === 'frei' ? gegnerFuerStufe(sp.frei?.stufe || 1, sp.frei?.variante || 0) : gegnerFuerStufe(this.wahlStufe ?? sp.stufe);
    this.gegnerDaten = g;
    return { teams: [1, 1], stufe: g.stufe, liste: [eigen, { bp: clone(g.bp), team: 1, pilot: g.pilot, seed: 1234 + g.stufe + (g.variante || 0) * 97, daten: g }] };
  }

  start() {
    const auf = this.aufstellung();
    this.kampf = { art: this.kampfArt, ...auf };
    const n = auf.liste.length;
    this.liga = auf.liga || ligaFuer(this.kampfArt, this.app.spiel, auf.stufe); // auf.liga: Gast einer CoMsole-Runde, die Halle des Gastgebers
    this.arenaFuer(n);
    if (this.optikKey !== this.optikSchluessel()) this.baueArenaOptik();
    this.plaetze = auf.plaetze || startPlaetze(auf.teams, A, this.gefahrenOrte());
    this.neueWelt(n);
    this.baueStartfelder();
    const zweiMenschen = auf.liste.some((t) => t.mensch > 0);
    this.bots = auf.liste.map((t, i) => {
      const p = this.plaetze[i];
      const b = new Bot(this, t.bp, this.app.kat, { x: p.x, z: p.z, yaw: p.yaw }, t.team === 0 ? 'spieler' : 'gegner', t.team);
      b.mensch = t.mensch ?? null;
      b.raus = null;
      b.daten = t.daten || null;
      if (b.mensch === null && !this.puppe) b.pilot = new Pilot(t.pilot, b, null, this, t.seed); // Puppen (src/mitsehen.js) fährt der Gastgeber
      return b;
    });
    // auf.ich: Als Gast einer CoMsole-Runde ist der eigene Bot nicht der von Spieler 1 (src/mitsehen.js)
    this.spieler = this.bots.find((b) => b.mensch === (auf.ich ?? 0)) || this.bots[0];
    this.gegner = this.naechsterFeind(this.spieler) || this.bots[1];
    this.fansEinkleiden();
    this.pilot = this.gegner.pilot;
    this.stufe = this.gegner.daten?.pilot ?? 1;
    // Wer steuert womit: allein Tastatur und Controller; mehrere Menschen teilen sich die Tastatur (WASD und Pfeile),
    // alle weiteren bekommen je einen Controller (src/mehrspieler.js)
    const menschBots = this.bots.filter((b) => b.mensch !== null).sort((a, b) => a.mensch - b.mensch);
    const vert = auf.eingaben || eingabenVerteilen(menschBots.length, this.zahlPads(), this.kampf.p2Eingabe === 'pad' ? 'pad' : 'tasten').liste;
    this.menschen = menschBots.map((b, i) => {
      const v = vert[i] || { tasten: 'keine', pad: null }, pad = v.pad === null || v.pad === undefined ? null : this.pads[v.pad];
      return { nr: i, bot: b, tasten: v.tasten, pad, eingabe: pad && v.tasten === 'keine' ? 'pad' : 'tasten', padDa: !!pad?.verbunden };
    });
    if (this.menschen.length > 1 && !this.menschen[0].pad && this.eingabe !== 'touch') this.eingabe = 'tasten';
    // Finisher nur im Zweikampf gegen den Computer
    this.finisherErlaubt = n === 2 && !zweiMenschen;
    this.ziele = new Map();
    this.rammPaare = new Map();
    this.fokusWechsel = 0;
    for (const b of this.bots) { b.immobil = 0; b.festZeit = 0; b.wegZeit = 0; b.lageZeit = 0; b.festOrt = b.lageOrt = null; b.pinZeit = 0; b.pinSperre = 0; b.gepinnt = b.pinnt = false; }
    this.zeit = 0;
    this.akku = 0;
    this.countdown = 3;
    this.laeuft = true;
    this.pause = false;
    this.waffeAn = false;
    this.logBox.innerHTML = '';
    this.zeitlupe = 0;
    this.zeitlupeFokus = null;
    this.letzteZeitlupe = -10;
    this.replayStart();
    for (const l of this.labels || []) l.el.remove();
    this.labels = [];
    for (const k of this.kleinteile) { k.leben = 0; k.m.visible = false; }
    for (const f of this.feuer) { f.leben = 0; f.m.visible = false; }
    for (const f of this.flecken) f.visible = false;
    this.grillZurueck();
    this.ringe.forEach((ring, i) => {
      const b = this.bots[i];
      if (!b) return;
      const z = b.zonenInfo;
      ring.scale.setScalar(Math.max(0.13, Math.hypot(z.L, z.B) * 0.001 * 0.62));
      ring.material.color.set(TEAM_FARBEN[b.teamNr] || '#ff3b4a');
    });
    this.stopp = 0;
    this.finisherAufraeumen();
    this.finisher = null;
    this.leicht = null;
    this.ausstehend = null;
    this.finisherWeg = false;
    this.erstErgebnis = null;
    this.erstBericht = null;
    this.finisherAlt = null;
    this.finisherBox.classList.add('versteckt');
    this.kinoBox.className = 'kino versteckt';
    this.kinoBox.removeAttribute('style');
    this.container.classList.remove('standbild');
    this.gasGlatt = this.lenkGlatt = 0;
    this.baueSchadensModelle();
    this.baueTeilnehmer();
    for (const h of this.hudSeiten) { h.statusAlt = null; h.status.replaceChildren(); }
    this.setupBox.classList.add('versteckt');
    this.ergebnisBox.classList.add('versteckt');
    this.hud.classList.remove('versteckt');
    this.hudNamen();
    this.jubel = 0.3;
    ton.setzeHalle?.(this.ligaStil().ton);
    this.introStarten();
    this.kampfZeit = auf.regel?.kampfzeit || KAMPFZEIT;
    this.regelAnwenden(auf.regel);
    const gd = this.kampfArt === 'mehr' ? null : this.gegnerDaten;
    // Der Kommentar kennt den Aufbau beider Bots, um darüber zu fachsimpeln (nur im Zweikampf)
    const eigenK = auf.eigenKonfig || this.app.spiel.konfig, eigenBp = auf.eigenKonfig ? auf.liste[0].bp : this.app.bp;
    const aufbau = gd ? { sp: eigenK, ge: gd.konfig, werteSp: kennzahlen(eigenBp, eigenK).werte, werteGe: kennzahlen(gd.bp, gd.konfig).werte, pilot: gd.pilot } : null;
    const modus = this.kampfArt === 'mehr' ? (this.kampf?.kommentarModus || this.mehrWahl?.().modus) : null, runde = this.kampfArt === 'turnier' ? this.app.spiel.turnier?.runde : null;
    // Für die Turnier-Ansage: Format, Energieklasse samt Preis, Spieltag, wer gegen wen fährt
    const tu = this.kampfArt === 'turnier' ? this.app.spiel.turnier : null, kl = tu && GRADE[tu.grad];
    const turnier = tu ? { format: tu.format, klasse: kl && (kl.energie === Infinity ? 'offen' : String(kl.energie)), preis: kl?.preis,
      spieltag: tu.spieltag, tage: tu.plan?.length, menschen: zweiMenschen, forschung: tu.bau === 'forschung', zweier: !!tu.zweier } : null;
    if (!this.puppe) kommentar.start(this, { art: this.kampfArt, stufe: auf.stufe ?? this.stufe, boss: !!gd?.boss, legende: !!gd?.legende, anzahl: n, aufbau, modus, runde, turnier, story: this.kampf?.story, halle: this.arenaId,
      kampfname: this.kampfArt === 'leiter' ? gesprochenerName(this.app.spiel?.aussehen) : null });
    this.tutHalt = false;
    this.app.tutorial?.kampfStart(this);
    this.mitKampfSenden(); // CoMsole-Runde: Die Gäste sehen den Kampf auf ihrem Gerät mit (src/mitsehen.js)
  }

  // ---------- Spielschleife ----------
  frame() {
    const echt = Math.min(this.uhr.getDelta(), 0.05);
    // Controller auch außerhalb der Arena erkennen – sonst passiert in Garage und Forschung beim Tastendruck nichts
    this.padUpdate();
    this.touch.update();
    this.mitTakt(); // CoMsole-Runde: Lage der Bots an die Gäste
    if (!this.aktiv) return;
    // Zeitlupe nach kritischen Treffern: kurz fast stehen, dann langsam, dann wieder normal
    let faktor = 1;
    // Treffer-Stopp: harte Treffer halten das Bild für einen Wimpernschlag an
    if (this.stopp > 0 && !this.pause) { faktor = 0.06; this.stopp -= echt; }
    if (this.zeitlupe > 0 && !this.pause) {
      const t = ZEITLUPE - this.zeitlupe;
      faktor = t < 0.12 ? 0.03 : t < ZEITLUPE - 0.25 ? 0.2 : 0.2 + 0.8 * (1 - this.zeitlupe / 0.25);
      this.zeitlupe -= echt;
    }
    if (this.finisher?.laeuft && !this.pause) faktor = this.finisherSchritt(echt);
    if (this.siegerShow && !this.pause) faktor = this.siegerSchritt(echt);
    const dt = echt * faktor;
    // tutHalt: das Tutorial erklärt gerade etwas – die Welt steht still, und der Kommentar wartet mit
    if (this.intro && (this.intro.t += echt) >= this.intro.dauer) this.introEnde();
    // Gast einer CoMsole-Runde: Der Gastgeber rechnet, hier folgen die Bots nur seinen Lagebildern (src/mitsehen.js)
    if (this.puppe) this.mitSchritt(echt);
    else if (this.laeuft && !this.pause && !this.tutHalt && !this.intro) this.simuliere(dt);
    // Halle: Publikum wippt (beim Jubel stärker), Lichtkegel schwenken, Flammen flackern, im Stadion Feuerwerk
    this.jubel = Math.max(this.laeuft ? 0.12 : 0, this.jubel - echt * 0.45 * Math.max(0.3, this.jubel));
    const choreo = !!this.intro || !!(this.siegerShow && [...this.siegerShow.sieger].some((b) => b.teamNr === this.spieler?.teamNr));
    this.umgebung?.update(echt, (this.umgebungZeit += echt), { jubel: this.jubel, feuerwerk: !!this.intro || !!this.siegerShow, choreo, kamera: this.kamera });
    if (this.laeuft && !this.tutHalt && !this.puppe) kommentar.takt(this);
    if (this.kampf?.art === 'tutorial') this.app.tutorial?.arenaTick(this);
    this.tonUpdate();
    for (const b of [...(this.bots || []), ...(this.hausbots || [])]) b.sync(dt);
    for (const t of this.truemmer) {
      const p = t.body.translation(), q = t.body.rotation();
      t.gruppe.position.set(p.x, p.y, p.z);
      t.gruppe.quaternion.set(q.x, q.y, q.z, q.w);
    }
    this.finisherStuecke(dt);
    for (const s of this.saegen) s.dreh.rotation.x += dt * 30;
    for (const z of this.zahnraeder || []) z.rad.rotation.z += dt * z.tempo;
    for (const f of this.funken) {
      if (f.leben <= 0) continue;
      f.leben -= dt;
      f.v.y -= 9.81 * dt;
      f.m.position.addScaledVector(f.v, dt);
      if (f.m.position.y < 0.003 && f.v.y < 0 && !this.ueberGrube(f.m.position)) { f.m.position.y = 0.003; f.v.y *= -0.35; f.v.x *= 0.7; f.v.z *= 0.7; }
      // Als Leuchtspur in Flugrichtung strecken
      f.m.lookAt(TMP.copy(f.m.position).add(f.v));
      f.m.scale.set(1, 1, 1 + f.v.length() * 5);
      f.m.visible = f.leben > 0;
    }
    // Startfelder gehören zum Countdown: Danach verblassen sie, damit nichts Farbiges mehr unter den Bots liegt
    if (this.startGruppe) {
      const ziel = this.laeuft && !this.intro && this.countdown <= 0 ? 0 : 1;
      this.startSicht = nachfuehren(this.startSicht ?? 1, ziel, ziel ? 9 : 1.4, echt);
      this.startGruppe.visible = this.startSicht > 0.01;
      for (const f of this.startGruppe.children) f.material.opacity = f.userData.deck * this.startSicht;
    }
    for (const w of this.wellen) {
      if (w.leben <= 0) continue;
      w.leben -= dt;
      const t = 1 - w.leben / w.max;
      w.m.scale.setScalar(0.03 + w.ziel * (1 - (1 - t) ** 3));
      w.m.material.opacity = 0.35 * (1 - t) ** 1.5;
      w.m.visible = w.leben > 0;
    }
    for (const l of this.blitze) l.intensity = l.intensity > 0.02 ? l.intensity * Math.exp(-dt * 16) : 0;
    this.ringe.forEach((ring, i) => {
      const b = this.bots?.[i];
      ring.visible = !!b && this.laeuft;
      // weicher Schatten direkt unter dem Bot: erdet ihn am Boden, auch wo der Schlagschatten des Strahlers nicht hinfällt
      const sch = this.schatten[i];
      sch.visible = ring.visible && b.root.visible;
      if (sch.visible) {
        const q = b.pose().pos, g = Math.hypot(b.zonenInfo.L, b.zonenInfo.B) * 0.001 * 1.25;
        sch.position.set(q.x, 0.0019, q.z);
        sch.scale.set(g * (1 + q.y * 1.5), g * (1 + q.y * 1.5), 1);
        sch.material.opacity = q.y < -0.05 ? 0 : 0.62 / (1 + Math.max(0, q.y - 0.04) * 6);
      }
      if (!ring.visible) return;
      const p = b.pose().pos;
      ring.position.set(p.x, 0.0025, p.z);
      const vorn = TMP.set(0, 0, -1).applyQuaternion(b.pose().quat);
      if (Math.hypot(vorn.x, vorn.z) > 0.3) ring.rotation.z = Math.atan2(-vorn.x, -vorn.z); // steht er senkrecht, bleibt der Pfeil, wo er war
      ring.material.opacity = p.y < -0.05 ? 0 : (b.raus ? 0.12 : 0.5 + 0.35 * Math.max(0, 1 - p.y * 4));
    });
    for (const k of this.kleinteile) {
      if (k.leben <= 0) continue;
      k.leben -= dt;
      k.v.y -= 9.81 * dt;
      k.m.position.addScaledVector(k.v, dt);
      if (k.m.position.y < k.m.scale.y / 2 && !(this.ueberGrube(k.m.position) && k.m.position.y > -0.6)) {
        // Aufprall auf dem Boden: abbremsen, liegen bleiben
        k.m.position.y = k.m.scale.y / 2;
        k.v.y = Math.abs(k.v.y) * 0.3;
        k.v.x *= 0.6; k.v.z *= 0.6;
        k.w.multiplyScalar(0.6);
      }
      k.m.rotation.x += k.w.x * dt; k.m.rotation.y += k.w.y * dt; k.m.rotation.z += k.w.z * dt;
      k.m.visible = k.leben > 0;
    }
    this.rauchUpdate(dt);
    this.grillUpdate(this.pause ? 0 : echt);
    this.labelsUpdate(echt);
    for (const h of this.hausbots || []) h.labelUpdate(this.kamera, this.container.clientWidth, this.container.clientHeight);
    this.ladeAnzeige();
    this.kameraUpdate(echt);
    this.freieSicht(echt);
    if (this.laeuft) { this.hudUpdate(); this.comboAnzeige(); } else this.rauschRand?.classList.remove('an');
    this.grafik.render(echt, this.wackeln / 0.09, this.laeuft && !this.pause);
    this.replayBild(echt);
    this.schadenRender(echt);
    this.leistungPruefen();
  }

  // Letzte Stufe von „Grafik: Auto“: ruckelt es selbst auf „Einfach“ noch (unter ~50 Bildern/s), rechnet die Arena
  // in kleinerer Auflösung. Nur abwärts, damit es nicht hin- und herspringt; ein neuer Seitenaufruf beginnt wieder scharf.
  leistungPruefen() {
    const jetzt = performance.now(), m = this.leistung ||= { zuletzt: jetzt, dts: [] };
    const dt = jetzt - m.zuletzt;
    m.zuletzt = jetzt;
    if (!this.laeuft || this.pause || dt > 250 || document.hidden) return; // Tab im Hintergrund, Ladepause
    if (this.grafik.wahl !== 'auto' || this.grafik.stufe !== 'einfach') { m.dts = []; return; }
    m.dts.push(dt);
    if (m.dts.length < 120) return;
    const mitte = m.dts.sort((a, b) => a - b)[60];
    m.dts = [];
    if (mitte < 20 || this.aufloesung <= 1) return;
    this.aufloesung = Math.max(1, Math.round((this.aufloesung - 0.25) * 4) / 4);
    this.renderer.setPixelRatio(this.aufloesung);
    this.groesse();
  }

  // Nächster Bot eines anderen Teams. bisher: bleibt Ziel, solange er nicht deutlich weiter weg ist als der nächste
  naechsterFeind(b, bisher = null) {
    if (!b) return null;
    const f = b.feinde();
    if (f.length < 2) return f[0] || null;
    const p = b.pose().pos;
    const weg = (x) => { const q = x.pose().pos; return Math.hypot(q.x - p.x, q.z - p.z); };
    let best = null, d = Infinity;
    for (const x of f) { const e = weg(x); if (e < d) { d = e; best = x; } }
    if (bisher && bisher !== best && f.includes(bisher) && weg(bisher) < d * 1.3 + 0.15) return bisher;
    return best;
  }

  // Paare von Bots verschiedener Teams, die beide noch im Kampf sind
  feindPaare() {
    const drin = this.bots.filter((b) => !b.raus), paare = [];
    for (let i = 0; i < drin.length; i++) for (let j = i + 1; j < drin.length; j++) if (drin[i].teamNr !== drin[j].teamNr) paare.push([drin[i], drin[j]]);
    return paare;
  }

  // Mehrspieler: Das rechte HUD-Feld zeigt den Gegner, mit dem es Spieler 1 gerade zu tun hat
  fokusPruefen(dt) {
    const basis = !this.spieler.raus ? this.spieler : this.bots.find((b) => b.teamNr === this.spieler.teamNr && !b.raus) || this.spieler;
    const wunsch = this.naechsterFeind(basis, this.gegner);
    if (!wunsch || wunsch === this.gegner) { this.fokusWechsel = 0; return; }
    this.fokusWechsel += dt;
    if (this.fokusWechsel < 0.6 && !this.gegner.raus) return;
    this.fokusWechsel = 0;
    this.gegner = wunsch;
    this.baueSchadensModelle();
    this.hudNamen();
    this.hudSeiten[1].statusAlt = null;
  }

  simuliere(dt) {
    // Die Messung im Balance-Tab ruft simuliere() ohne start() auf
    this.ziele ||= new Map();
    this.rammPaare ||= new Map();
    const mehr = this.bots.length > 2;
    if (mehr) this.fokusPruefen(dt);
    const sp = this.spieler, ge = this.gegner;
    // Jeder Bot nimmt sich den nächsten Gegner vor (einmal je Bild, mit etwas Trägheit, damit niemand hin und her springt)
    for (const b of this.bots) this.ziele.set(b, this.naechsterFeind(b, this.ziele.get(b)));
    const ruhe = () => ({ gas: 0, lenk: 0, waffe: false, arm: false, aufrichten: false });
    const abstand = (a, b) => (b ? a.pose().pos.distanceTo(b.pose().pos) : 99);
    if (this.countdown > 0) {
      this.countdown -= dt;
      for (const b of this.bots) b.steuer = ruhe();
    } else {
      for (const b of this.bots) {
        const ziel = this.ziele.get(b);
        if (b.raus || !ziel) { b.steuer = ruhe(); continue; }
        if (b === sp) { b.steuer = this.spielerSteuerung(abstand(b, ziel), dt); continue; }
        if (b.mensch > 0) { b.steuer = this.menschSteuerung(this.menschen[b.mensch], abstand(b, ziel), dt, ziel); continue; }
        if (b.ruhig) { b.steuer = ruhe(); continue; } // wartet (Tutorial)
        const pilot = b.pilot || (b === ge ? this.pilot : null);
        if (!pilot) { b.steuer = ruhe(); continue; }
        if (pilot.gegner !== ziel) { pilot.gegner = ziel; pilot.verlauf = []; }
        b.steuer = pilot.update(dt);
      }
      this.zeit += dt;
    }
    // Finisher: Beide Bots werden geführt; die Waffe läuft von selbst, der Arm schlägt auf Kommando
    const F = this.finisher;
    if (F?.laeuft) sp.steuer = { gas: 0, lenk: 0, waffe: true, arm: !!F.armHalten || F.t < (F.armBis || 0), armVoll: true, aufrichten: false };
    // Hausbots fahren und kämpfen wie echte Bots mit – gesteuert von ihrem eigenen Piloten
    const ruheH = ruhe();
    for (const h of this.hausbots) h.steuer = h.alive && this.countdown <= 0 ? h.pilot.update(dt) : ruheH;
    const alle = [...this.bots, ...this.hausbots];
    const treffer = () => this.bots.reduce((s, b) => s + b.statistik.treffer, 0);
    this.akku += dt;
    let n = 0;
    while (this.akku >= DT && n < 10) {
      for (const b of alle) b.schritt(DT);
      this.world.step();
      this.akku -= DT;
      n++;
      if (F?.laeuft || this.leicht) continue; // im Finisher gibt es keine Treffer mehr, nur noch Inszenierung
      const trefferVorher = treffer();
      for (const b of alle) b.pruefeTreffer(DT);
      this.rammPruefen(treffer() > trefferVorher);
      for (const b of this.bots) b.landungPruefen(this.ziele.get(b) || this.bots.find((x) => x !== b));
      for (const h of this.hausbots) h.landungPruefen(sp);
    }
    if (this.countdown > 0) return;
    this.saegenPruefen();
    if (!this.ausstehend && !this.finisher?.laeuft) this.bauteilPruefen();
    // Hausbots: besiegt ist, wer K.o. geht oder sechs Sekunden nicht mehr fahren kann
    for (const h of this.hausbots) {
      if (!h.alive) continue;
      h.zustandPruefen(sp);
      if (h.kannFahren()) h.immobil = 0; else h.immobil += dt;
      if (h.ko || h.immobil >= 6) this.hausZerstoert(h, h.letzterTrefferEin?.von === sp.name ? sp : null);
    }

    // Jury-Statistik: Aggression und Kontrolle – zählt einmal je Bot, egal gegen wie viele Gegner gleichzeitig
    for (const a of this.bots) {
      if (a.raus) continue;
      const pa = a.pose().pos, lv = a.body.linvel();
      let agg = false, kon = false;
      for (const b of a.feinde()) {
        if (b.raus) continue;
        const zu = b.pose().pos.sub(pa).setY(0);
        const d = zu.length();
        const vZu = d > 0 ? (lv.x * zu.x + lv.z * zu.z) / d : 0;
        if (d < 0.6 && vZu > 0.1) agg = true;
        if (d < 0.32 && vZu > 0.15) kon = true;
      }
      if (agg) a.statistik.aggression += dt;
      if (kon) a.statistik.kontrolle += dt;
    }

    // Gegner ist K.o. und der Finisher steht im Raum: Das Fenster läuft ab, danach normales Ende.
    // Ist der Finisher scharf, bleibt noch Zeit, hinzufahren.
    if (this.ausstehend) {
      if (this.finisher?.laeuft) return;
      // Leichter Finisher läuft (Waffe auf den Besiegten, siehe leichtFinisher.js)
      if (this.leicht) return this.leichtSchritt(dt);
      // Schiebt der Spieler den besiegten Gegner noch in die Grube, ist das das Ende – kein Finisher mehr
      if (this.grube && ge.pose().pos.y < -0.12) {
        this.grillStart(ge);
        return this.beenden({ ...this.ausstehend, grund: 'ist in die Grube gefallen', grube: true, ohneFinisher: true });
      }
      if (this.finisher?.scharf) {
        const a = sp.pose().pos, b = ge.pose().pos;
        const r = (x) => Math.hypot(x.zonenInfo.L, x.zonenInfo.B) * 0.0005 + 0.05;
        if (Math.hypot(a.x - b.x, a.z - b.z) < r(sp) + r(ge)) return this.finisherStart();
        // Kommt der Spieler nicht hin (selbst fahrunfähig) oder dauert es zu lange, zündet der Finisher aus der Ferne
        this.finisher.seit = (this.finisher.seit || 0) + dt;
        if ((!sp.kannFahren() && this.finisher.seit > 1) || this.finisher.seit > 8) return this.finisherStart();
        return;
      }
      this.koAlter += dt;
      // Fährt der Spieler den Besiegten an, statt den großen Finisher scharf zu schalten: leichter Finisher
      if (this.leichtPruefen()) return;
      // Drückt niemand, endet der Kampf ganz normal – der Finisher ist ein Angebot, kein Muss
      if (this.koAlter >= FINISHER_BEREIT + FINISHER_SELBST) return this.finisherAblehnen();
      return;
    }
    // K.-o.-Bedingungen: Im Zweikampf ist damit Schluss, im Mehrspieler scheidet der Bot aus und die anderen kämpfen weiter
    for (const b of this.bots) {
      if (b.raus) continue;
      const andere = this.ziele.get(b) || this.bots.find((x) => x !== b);
      b.zustandPruefen(andere);
      let grund = null;
      if (this.grube && b.pose().pos.y < -0.12) { grund = 'ist in die Grube gefallen'; this.grillStart(b); }
      // Akku oder Steuerung zerstört: sofort K.o. – nach einer kurzen Flugphase, damit man den Treffer sieht
      else if (b.ko && this.zeit - b.ko.t > 0.7) grund = `ist raus – ${ZONEN[b.ko.code].name} zerstört`;
      else {
        if (b.kannFahren()) b.immobil = 0;
        else b.immobil += dt;
        // Ist der Finisher scharf, bekommt der Spieler etwas mehr Zeit, den Gegner noch zu erreichen
        if (this.finisher?.laeuft) continue;
        if (b.immobil >= KO_ZEIT + (b === ge && this.finisher?.scharf ? 8 : 0)) {
          const d = b.fahrDiagnose() || b.zustand.diagnose;
          grund = d ? `fährt nicht mehr – ${URSACHEN[d.code].titel}` : 'bewegt sich nicht mehr';
        }
      }
      if (!grund) continue;
      // Grube: Da braucht es keinen Finisher mehr – Grubenende mit eigener Schlussszene
      const grube = grund === 'ist in die Grube gefallen';
      if (!mehr) return this.beenden({ sieger: andere, verlierer: b, grund, art: 'K.o.', ...(grube ? { grube: true, ohneFinisher: true } : {}) });
      this.ausscheiden(b, grund);
      if (!this.laeuft) return;
    }
    if (!this.ausstehend && !this.finisher?.laeuft) this.schiedsrichter(dt);
    // Finisher scharf: Beim nächsten Kontakt wird der Gegner zerlegt
    if (this.finisher?.scharf && !this.finisher.laeuft) {
      const a = sp.pose().pos, b = ge.pose().pos;
      const r = (x) => Math.hypot(x.zonenInfo.L, x.zonenInfo.B) * 0.0005 + 0.05;
      if (Math.hypot(a.x - b.x, a.z - b.z) < r(sp) + r(ge)) this.finisherStart();
    }
    if (this.zeit >= this.kampfZeit && !this.finisher?.laeuft) this.jury();
  }

  // Mehrspieler: Ein Bot scheidet aus. Er bleibt als Wrack liegen; ist nur noch ein Team übrig, ist der Kampf vorbei.
  ausscheiden(b, grund) {
    b.raus = { t: this.zeit, grund };
    b.steuer = { gas: 0, lenk: 0, waffe: false, arm: false, aufrichten: false };
    const p = b.pose().pos.setY(0.12);
    this.comic(p, 'RAUS!', 1.3, true);
    this.welle(p.clone().setY(0.02), 0.9);
    this.funkenSchauer(p, 30, 2.6);
    ton.zerstoert();
    this.meldung(`${b.name} ${grund}`, b.team);
    kommentar.melde('raus', { z: b });
    if (b === this.spieler) this.rumble(400, 1, 1);
    const teams = new Set(this.bots.filter((x) => !x.raus).map((x) => x.teamNr));
    if (teams.size <= 1) this.beenden({ siegerTeam: [...teams][0] ?? b.teamNr, grund: 'als Einzige übrig', art: 'K.o.', ohneFinisher: true });
  }

  // Zusammenstoß Chassis gegen Chassis: Die Bots prallen sichtbar voneinander ab, statt sich ineinander zu verhaken.
  // Erkannt wird der Stoß daran, dass die Annäherungsgeschwindigkeit in einem Physikschritt einbricht.
  rammPruefen(waffenTreffer) {
    const vor = new Map();
    const nah = new Set();
    for (const [a, b] of this.feindPaare()) this.rammPaar(a, b, waffenTreffer, vor, nah);
    // Anlauf je Bot: eigenes Tempo in Richtung Gegner, kurz gehalten, damit es beim Aufprall noch zählt
    for (const b of this.bots) b.anlauf = Math.max(vor.get(b) ?? -Infinity, (b.anlauf || 0) - DT * 2);
    // Ruhe je Bot (0–1): baut sich auf, solange er dicht und langsam am Gegner steht – Schleichen beschleunigt das.
    // Fährt er weg oder schnell herum, verfliegt sie wieder. Daraus wird der Krit-Bonus der nicht drehenden Waffen.
    const T = balance.teile;
    for (const b of this.bots) {
      const v = b.body.linvel();
      const ruhig = nah.has(b) && Math.hypot(v.x, v.z) < T.ruheTempo * (b.schleicht ? 1.5 : 1);
      b.ruhe = ruhig ? Math.min(1, (b.ruhe || 0) + DT / T.ruheAufbau * (b.schleicht ? 1.6 : 1))
        : Math.max(0, (b.ruhe || 0) - DT * (nah.has(b) ? 0.6 : 1.5));
    }
  }

  rammPaar(sp, ge, waffenTreffer, vor, nah) {
    const pa = sp.body.translation(), pb = ge.body.translation();
    const dx = pb.x - pa.x, dz = pb.z - pa.z, d = Math.hypot(dx, dz) || 1;
    const nx = dx / d, nz = dz / d;
    const va = sp.body.linvel(), vb = ge.body.linvel();
    const zu = (va.x - vb.x) * nx + (va.z - vb.z) * nz;
    const paar = this.rammPaare.get(sp)?.get(ge) || {};
    if (!this.rammPaare.has(sp)) this.rammPaare.set(sp, new Map());
    this.rammPaare.get(sp).set(ge, paar);
    const vorher = paar.zu ?? 0;
    paar.zu = zu;
    vor.set(sp, Math.max(vor.get(sp) ?? -Infinity, va.x * nx + va.z * nz));
    vor.set(ge, Math.max(vor.get(ge) ?? -Infinity, -(vb.x * nx + vb.z * nz)));
    const radius = (b) => Math.hypot(b.zonenInfo.L, b.zonenInfo.B) * 0.0005 + 0.06;
    if (nah && d < radius(sp) + radius(ge) + balance.teile.ruheAbstand) { nah.add(sp); nah.add(ge); }
    if (waffenTreffer || d > radius(sp) + radius(ge) || vorher < 0.4 || vorher - zu < 0.25) return;
    if (this.zeit - (paar.zeit ?? -1) < 0.3) return;
    paar.zeit = this.zeit;
    const wucht = Math.min(vorher, 2.5);
    // Kein Waffen-Rabatt: Wer dranbleiben will (Crusher, Säge), muss langsam anfahren oder schleichen.
    // Schleichen: Man prallt kaum ab und bleibt am Gegner dran; Sprint: Es kracht stärker auseinander
    const modus = (b) => (b.schleicht ? balance.teile.schleichAbprall : b.sprintet ? balance.teile.sprintAbprall : 1);
    const halt = Math.min(1.6, modus(sp) * modus(ge));
    const J = sp.masse * ge.masse / (sp.masse + ge.masse) * wucht * 1.25 * halt;
    const hoch = 0.12 * wucht * halt;
    // Kunststoff und Magnete halten den Bot am Platz
    // Rammkeil: Wer frontal in die steile Front fährt, prallt weiter zurück
    const vorneZu = (b, s) => { const v = new V(0, 0, -1).applyQuaternion(b.pose().quat); return (v.x * nx + v.z * nz) * s > 0.7; };
    const sa = (sp.wk?.stoss ?? 1) * (vorneZu(ge, -1) ? ge.wk?.rammMal ?? 1 : 1), sb = (ge.wk?.stoss ?? 1) * (vorneZu(sp, 1) ? sp.wk?.rammMal ?? 1 : 1);
    sp.body.applyImpulse({ x: -nx * J * sa, y: sp.masse * hoch * sa, z: -nz * J * sa }, true);
    ge.body.applyImpulse({ x: nx * J * sb, y: ge.masse * hoch * sb, z: nz * J * sb }, true);
    // Beide drehen sich beim Abprallen etwas weg – der Leichtere stärker
    for (const b of [sp, ge]) {
      b.schleudern = (0.18 + 0.1 * wucht) * halt;
      const av = b.body.angvel();
      b.body.setAngvel({ x: av.x, y: av.y + (Math.random() - 0.5) * 5 * wucht * Math.min(1.5, 1.4 / b.masse) * halt, z: av.z }, true);
    }
    const k = radius(sp) / (radius(sp) + radius(ge));
    const punkt = new V(pa.x + dx * k, 0.04, pa.z + dz * k);
    // Angeklebte Deko wackelt bei jedem Rums los
    for (const [b, r] of [[sp, new V(-nx, 0.3, -nz)], [ge, new V(nx, 0.3, nz)]]) if (b.zonen) b.dekoSchuetteln(b.waehleZone(punkt, 'wucht', r.clone().negate()), r, wucht * 8);
    // Rammsporn: Wer mit der Spitze voran trifft, bohrt sich in den Gegner – je schneller, desto tiefer
    for (const [a, b, vz] of [[sp, ge, 1], [ge, sp, -1]]) {
      if (a.sonder?.typ !== 'ramme' || !a.sonderBereit()) continue;
      const vorne = new V(0, 0, -1).applyQuaternion(a.pose().quat);
      if (vorne.x * nx * vz + vorne.z * nz * vz < 0.6) continue;
      const krit = Math.random() < a.kritChance(a.sonder.profil, { anlauf: true });
      a.trifft(b, punkt, wucht * [0, 10, 14, 18][a.sonder.st] * (krit ? a.kritMal(a.sonder.profil) : 1), new V(nx * vz, 0.1, nz * vz), wucht * 25, { profil: a.sonder.profil, krit, waffe: { typ: 'ramme', zone: 'waffe' } });
    }
    this.funkenSchauer(punkt, Math.round(8 + wucht * 18), 1.8 + wucht * 1.2);
    this.welle(punkt, 0.2 + wucht * 0.2);
    ton.ramm(wucht);
    kommentar.einschlag();
    if (wucht > 1.8) kommentar.melde('ramm', { a: sp, z: ge });
    if (wucht > 1.5) this.comic(punkt, WORTE.ramm[Math.floor(Math.random() * WORTE.ramm.length)], wucht * 0.6);
    const blitz = this.blitze.reduce((a, b) => (a.intensity <= b.intensity ? a : b));
    blitz.position.copy(punkt).setY(0.1);
    blitz.intensity = Math.max(blitz.intensity, 0.8 + wucht);
    this.wackeln = Math.min(0.06, this.wackeln + wucht * 0.02);
    this.rumble(110, Math.min(1, 0.25 + wucht * 0.3), 0.4);
  }

  funkenSchauer(punkt, anzahl, tempo) {
    let n = 0;
    for (const f of this.funken) {
      if (f.leben > 0) continue;
      f.m.position.copy(punkt);
      f.v.set((Math.random() - 0.5) * tempo, Math.random() * tempo * 0.8, (Math.random() - 0.5) * tempo);
      f.leben = 0.2 + Math.random() * 0.35;
      f.m.visible = true;
      if (++n >= anzahl) break;
    }
  }

  // Schadensmodell: der Bot als kleines 3D-Modell in seinen echten Farben, getroffene Sektionen glühen kurz auf, Verlorenes fehlt
  baueSchadensModelle() {
    for (const m of this.modelle) { this.schadenSzene.remove(m.gruppe); m.weg(); }
    this.modelle = [this.spieler, this.gegner].map((b, i) => {
      const m = baueEchtModell(b.bp, this.app.kat);
      m.gruppe.rotation.y = i === 0 ? 0.5 : -0.5;
      this.schadenSzene.add(m.gruppe);
      return { bot: b, ...m, hp: {}, blitz: {} };
    });
  }

  modellUpdate(i) {
    const m = this.modelle[i];
    if (!m) return;
    for (const z of ZONEN_IDS) {
      const zone = m.bot.zonen[z];
      // Frisch getroffene Sektionen glühen kurz auf
      if (m.hp[z] !== undefined && zone.hp < m.hp[z] - 0.5) m.blitz[z] = 1;
      m.hp[z] = zone.hp;
      const vorher = m.blitz[z] || 0;
      m.blitz[z] = vorher * 0.55;
      if (vorher > 0.01 || m.blitz[z] > 0.01) m.gluehen(z, m.blitz[z] * 0.8);
    }
    for (const t of m.bot.teile) { const o = m.teile.get(t.part.id); if (o) o.visible = t.alive; }
  }

  schadenRender(echt) {
    if (!this.laeuft || this.pause || this.intro || !this.modelle.length || this.hud.classList.contains('versteckt')) return; // in der Pause ist die Kampfanzeige ausgeblendet
    const r = this.renderer, cr = r.domElement.getBoundingClientRect();
    r.setRenderTarget(null);
    r.autoClear = false;
    r.setScissorTest(true);
    this.modelle.forEach((m, i) => {
      const k = this.hudSeiten[i].modell.getBoundingClientRect();
      if (k.width < 4) return;
      const x = k.left - cr.left, y = cr.bottom - k.bottom;
      r.setViewport(x, y, k.width, k.height);
      r.setScissor(x, y, k.width, k.height);
      for (const o of this.modelle) o.gruppe.visible = o === m;
      m.gruppe.rotation.y += echt * 0.35;
      this.schadenKamera.aspect = k.width / k.height;
      this.schadenKamera.updateProjectionMatrix();
      r.clearDepth();
      r.render(this.schadenSzene, this.schadenKamera);
    });
    r.setScissorTest(false);
    r.setViewport(0, 0, cr.width, cr.height);
    r.autoClear = true;
  }

  tonZerstoert() { ton.zerstoert(); }

  // ---------- Finisher ----------
  // Ist der Gegner fahrunfähig, kann der Spieler den Finisher scharf schalten. Beim nächsten Kontakt
  // wird der Gegner in Zeitlupe komplett zerlegt – Teile, Flammen, Funken – und der Kampf ist entschieden.
  // Sekunden, seit der Gegner K.o. ist oder stillsteht; -1 = kein Finisher in Sicht
  finisherAlter() {
    if (!this.laeuft || this.finisher || this.leicht || this.countdown > 0 || !this.finisherErlaubt) return -1;
    if (this.finisherWeg && !this.ausstehend) return -1;
    if (this.ausstehend) return this.koAlter;
    if (!this.spieler.kannFahren()) return -1;
    return this.gegner.ko ? -1 : this.gegner.immobil;
  }

  finisherMoeglich() {
    return this.finisherAlter() >= FINISHER_BEREIT;
  }

  finisherBestaetigen() {
    if (!this.finisherMoeglich()) return false;
    this.finisher = { scharf: true };
    this.mitteBlitz('KINO-FINISH!');
    this.meldung('Kino-Finish scharf – berühr den Gegner!', 'spieler');
    ton.zaehlen(true);
    this.rumble(250, 0.8, 0.8);
    return true;
  }

  // Finisher wegdrücken: Ist der Gegner schon K.o., gibt es sofort den normalen Sieg; steht er nur still,
  // verschwindet das Angebot für den Rest des Kampfes.
  finisherAblehnen() {
    const alter = this.finisherAlter();
    if (alter < 0 || (!this.ausstehend && alter < FINISHER_ZEIGEN)) return false;
    this.finisherWeg = true;
    if (!this.ausstehend) { this.meldung('Kein Kino-Finish', 'info'); return true; }
    const e = this.ausstehend;
    this.ausstehend = null;
    this.beenden({ ...e, ohneFinisher: true });
    return true;
  }

  // Ablauf, Choreografien und Kamera des Finishers: finisher.js
  tonRamm(wucht) { ton.ramm(wucht); }

  // Punkte-Multiplikator der Hausbot-Arena: einer zerstört ×3, beide ×10 – aber nur, wenn der Spieler es war
  hausMal() { return this.kampf?.art === 'frei' ? 1 : [1, 3, 10][Math.min(2, this.hausBesiegt || 0)]; }
  // Was der nächste zerstörte Hausbot bringen würde
  hausMalNaechst() { return (this.hausBesiegt || 0) >= 1 ? 10 : 3; }

  // Dauerhafte Anzeige unter der Uhr, sobald ein Multiplikator gilt
  fpAnzeige() {
    if (!this.fpBox) return;
    const mal = this.hausMal();
    this.fpBox.classList.toggle('versteckt', mal <= 1);
    this.fpBox.replaceChildren(el('b', {}, `FP ×${mal}`), el('small', {}, mal >= 10 ? 'beide Hausbots zerlegt' : 'ein Hausbot zerlegt'));
  }

  // Hinweis beim Angreifen: Was der Hausbot wert ist – beim ersten Treffer, danach höchstens alle 10 s, und einmal, wenn er fast hin ist
  hausAngegriffen(haus) {
    if (!haus.alive) return;
    const mal = this.hausMalNaechst();
    const knapp = haus.integritaet() < 0.35 && !haus.fpKnappGemeldet;
    if (!knapp && this.zeit - (haus.fpHinweisZeit ?? -99) < 10) return;
    haus.fpHinweisZeit = this.zeit;
    if (knapp) haus.fpKnappGemeldet = true;
    const was = mal >= 10 ? 'Zweiter Hausbot' : 'Hausbot';
    this.fpHinweis(knapp ? `Fast geschafft – noch ein paar Treffer: FP ×${mal}` : `${was} angegriffen – zerlegst du ihn: FP ×${mal}`);
    if (!knapp) this.meldung(`Zerlegst du ${haus.name}, werden die FP dieser Runde ${mal >= 10 ? 'verzehnfacht' : 'verdreifacht'}`, 'spieler');
  }

  fpHinweis(text) {
    this.hud.querySelector('.fp-hinweis')?.remove();
    const z = el('div', { class: 'fp-hinweis' }, text);
    this.hud.append(z);
    setTimeout(() => z.remove(), 2600);
  }

  fpBlitz(mal) {
    this.hud.querySelector('.fp-blitz')?.remove();
    const z = el('div', { class: 'fp-blitz' }, el('b', {}, `FP ×${mal}`),
      el('small', {}, mal >= 10 ? 'Beide Hausbots zerlegt – alle FP dieser Runde zählen zehnfach!' : 'Hausbot zerlegt – alle FP dieser Runde zählen dreifach!'));
    this.hud.append(z);
    setTimeout(() => z.remove(), 3200);
  }

  hausZerstoert(haus, angreifer) {
    haus.alive = false;
    haus.label.remove();
    const punkt = haus.pose().pos.setY(0.12);
    this.funkenSchauer(punkt, 70, 4);
    this.welle(punkt, 1.1);
    this.wackeln = 0.08;
    ton.krit();
    ton.zerstoert();
    this.comic(punkt, 'KAWUMM!', 1.4, true);
    if (angreifer === this.spieler) {
      this.hausBesiegt++;
      kommentar.melde('hausbot');
      this.meldung(`${haus.name} besiegt – FP dieser Runde ×${this.hausMal()}!`, 'spieler');
      this.fpBlitz(this.hausMal());
      this.fpAnzeige();
      this.rumble(500, 1, 1);
    } else this.meldung(`${haus.name} ist ausgefallen – ohne dein Zutun, kein Bonus`, 'info');
  }

  // Musik je nach Lage (Kampf oder Menü); als Dauergeräusch läuft nur der Flammenwerfer
  tonUpdate() {
    ton.musikStil(!this.laeuft || !this.aktiv ? 'menue' : this.pause ? 'pause' : 'kampf');
    // Finisher: Musik auf volle Stufe, egal wo sie gerade steht
    ton.musikVoll(this.laeuft && this.finisher?.laeuft && this.aktiv);
    if (!this.laeuft || this.pause || !this.aktiv || this.countdown > 0) { for (const b of this.bots || []) b.tonV = null; return ton.still(); }
    // Aufprall: Bremst ein Bot schlagartig ab (Landung nach einem Wurf, Einschlag in die Bande), kracht es
    for (const b of this.bots) {
      const lv = b.body.linvel();
      if (b.tonV) {
        const dv = Math.hypot(lv.x - b.tonV.x, (lv.y - b.tonV.y) * 1.4, lv.z - b.tonV.z);
        if (dv > AUFPRALL_AB) ton.aufprall(Math.min(1, 0.3 + (dv - AUFPRALL_AB) / 3));
      }
      b.tonV = { x: lv.x, y: lv.y, z: lv.z };
    }
    // Dauergeräusche (Fahren, Waffe, Rutschen) gibt es für zwei Kanäle: den eigenen Bot und den Gegner im Blick
    [this.spieler, this.gegner].forEach((b, i) => {
      const lv = b.body.linvel();
      const W = b.waffen.find((w) => w.rt.alive);
      // Rutschen: wie schnell der Bot quer zu seiner Fahrtrichtung schmiert (Haken, Rammstoß von der Seite) – nur am Boden
      const rechts = TMP.set(1, 0, 0).applyQuaternion(b.pose().quat);
      const quer = Math.abs(lv.x * rechts.x + lv.z * rechts.z);
      ton.lauf(i, {
        rutschen: Math.abs(lv.y) < RUTSCH_HOEHE ? clamp((quer - RUTSCH_AB) / 0.7, 0, 1) : 0,
        tempo: b.kannFahren() ? Math.min(1, Math.hypot(lv.x, lv.z) / 1.6) * (0.4 + 0.6 * Math.abs(b.steuer.gas)) + Math.abs(b.steuer.lenk) * 0.15 : 0,
        waffe: W ? Math.min(1, W.omega / W.omegaFrei) : 0, typ: W?.typ,
        flamme: this.bots.some((x) => x.sonder?.typ === 'flamme' && x.sonder.aktiv),
      });
    });
  }

  jury() {
    if (this.bots.length > 2) return this.juryTeams();
    const sp = this.spieler, ge = this.gegner;
    const sch = [1 - ge.integritaet(), 1 - sp.integritaet()];
    const agg = [sp.statistik.aggression, ge.statistik.aggression];
    const kon = [sp.statistik.kontrolle, ge.statistik.kontrolle];
    const teil = (arr, i, max) => (arr[0] + arr[1] > 0 ? Math.round(max * arr[i] / (arr[0] + arr[1])) : Math.round(max / 2));
    const punkte = [0, 1].map((i) => ({ schaden: teil(sch, i, 5), aggression: teil(agg, i, 3), kontrolle: teil(kon, i, 3) }));
    const summe = punkte.map((p) => p.schaden + p.aggression + p.kontrolle);
    const sieger = summe[0] >= summe[1] ? sp : ge;
    this.beenden({ sieger, verlierer: sieger === sp ? ge : sp, grund: `Jury-Entscheidung ${Math.max(...summe)} : ${Math.min(...summe)}`, art: 'Jury', punkte });
  }

  // Mehrspieler nach Ablauf der Zeit: Je Team zählen Unversehrtheit (wer noch steht), ausgeteilter Schaden und Aggression
  // ohne: Team, das nicht mehr gewertet wird (hat aufgegeben)
  juryTeams({ ohne = null, grund = 'Jury-Entscheidung', art = 'Jury' } = {}) {
    const alle = [...new Set(this.bots.map((b) => b.teamNr))];
    const teams = alle.length > 1 ? alle.filter((t) => t !== ohne) : alle;
    const roh = teams.map((t) => {
      const m = this.bots.filter((b) => b.teamNr === t);
      return {
        heil: m.reduce((s, b) => s + (b.raus ? 0 : b.integritaet()), 0) / m.length,
        schaden: m.reduce((s, b) => s + b.statistik.schadenAusgeteilt, 0),
        aggression: m.reduce((s, b) => s + b.statistik.aggression + b.statistik.kontrolle, 0),
      };
    });
    const anteil = (k, max) => { const sum = roh.reduce((s, r) => s + r[k], 0); return roh.map((r) => (sum > 0 ? max * r[k] / sum * teams.length / 2 : max / 2)); };
    const h = anteil('heil', 5), sch = anteil('schaden', 5), ag = anteil('aggression', 3);
    const punkte = teams.map((t, i) => ({ team: t, summe: Math.round(h[i] + sch[i] + ag[i]) }));
    const best = punkte.reduce((a, b) => (b.summe > a.summe ? b : a));
    this.beenden({ siegerTeam: best.team, grund, art, teamPunkte: punkte, ohneFinisher: true });
  }

  beenden(ergebnis) {
    if (!this.laeuft) return;
    // Mehrspieler: Das Ergebnis nennt das Siegerteam; als „Sieger“ gilt dessen erster Bot, der noch steht
    if (ergebnis.siegerTeam !== undefined && !ergebnis.sieger) ergebnis.sieger = this.bots.find((b) => b.teamNr === ergebnis.siegerTeam && !b.raus) || this.bots.find((b) => b.teamNr === ergebnis.siegerTeam);
    ergebnis.siegerTeam ??= ergebnis.sieger?.teamNr;
    if (!this.finisherErlaubt || this.finisherWeg) ergebnis.ohneFinisher = true;
    // Ist der Gegner K.o., kommt nicht sofort der Sieg: Erst wird der Finisher angeboten. Lässt der Spieler
    // das Fenster verstreichen, endet der Kampf ganz normal.
    if (!this.ausstehend && !ergebnis.ohneFinisher && ergebnis.art !== 'Finisher' && ergebnis.sieger === this.spieler && !this.finisher?.laeuft) {
      this.ausstehend = ergebnis;
      this.erstErgebnis = { ...ergebnis, zeit: this.zeit }; // für die Aufträge: wann und wodurch der Gegner wirklich raus war
      this.erstBericht = this.berichtDaten(ergebnis);
      // Stand der Gegner schon still, lief das Angebot bereits – dann nicht noch einmal von vorn zählen
      this.koAlter = this.finisher?.scharf ? FINISHER_BEREIT : Math.min(FINISHER_BEREIT, this.gegner.immobil || 0);
      this.gegner.aussetzerBis = Infinity; // der Gegner rührt sich nicht mehr
      this.meldung(`${this.gegner.name} ist besiegt – Finish?`, 'spieler');
      kommentar.melde('finisherAngebot', { sp: this.spieler, ge: this.gegner });
      return;
    }
    this.ausstehend = null;
    this.laeuft = false;
    this.pause = false;
    this.pauseBox.classList.add('versteckt');
    this.tasten.clear();
    ton.still();
    ton.ende(ergebnis.siegerTeam === this.spieler.teamNr);
    kommentar.ende(this, ergebnis);
    const zeigen = () => (this.kampf?.art === 'mehr' || this.kampf?.zweier ? this.zeigeMehrErgebnis(ergebnis) : this.zeigeErgebnis(ergebnis));
    // Ohne Finisher (Turnier zu zweit, Mehrspieler, Jury, Niederlage …) erst der Sieger mit einer kurzen Schlussszene
    // Nach dem leichten Finisher gibt es die Siegerszene trotzdem – er lief ja ohne Kino
    if ((ergebnis.art === 'Finisher' && !ergebnis.leicht) || this.kampf?.art === 'tutorial' || !ergebnis.sieger) return zeigen();
    this.siegerSequenz(ergebnis, zeigen);
  }

  // Schlussszene: Die Welt läuft in Zeitlupe aus, die Kamera kreist um den Sieger (bzw. das Siegerteam), groß steht
  // sein Name im Bild. Nach gut vier Sekunden – oder auf Tastendruck, Klick, Controller – kommt das Ergebnis.
  siegerSequenz(e, fertig) {
    this.jubel = 1.3;
    const sieger = this.bots.filter((b) => b.teamNr === e.siegerTeam);
    const stehen = sieger.filter((b) => !b.raus);
    const zwei = this.menschen?.length > 1;
    const mehrTeams = this.bots.length > 2 || zwei;
    const menschDabei = sieger.filter((b) => b.mensch !== null && b.mensch !== undefined);
    // Überschrift: zu zweit gegeneinander zählt, welcher Spieler gewonnen hat; sonst, ob das eigene Team vorn ist
    const gegeneinander = zwei && new Set(this.menschen.map((m) => m.bot.teamNr)).size > 1;
    const grube = e.grube && e.verlierer && this.grube ? e.verlierer : null;
    const kopf = grube ? 'Grubenende' : gegeneinander && menschDabei.length ? (menschDabei.length > 1 ? `Spieler ${menschDabei.map((b) => b.mensch + 1).sort().join(' & ')} gewinnen` : `Spieler ${menschDabei[0].mensch + 1} gewinnt`)
      : e.siegerTeam === this.spieler.teamNr ? (zwei ? 'Ihr gewinnt' : 'Sieg') : 'Sieger';
    const namen = (stehen.length ? stehen : sieger).map((b) => b.name);
    const titel = mehrTeams && sieger.length > 1 ? `${TEAM_NAMEN[e.siegerTeam]}: ${namen.join(' & ')}` : namen.join(' & ');
    const unter = e.verlierer && e.art === 'K.o.' ? `${e.verlierer.name} ${e.grund}` : e.art === 'Aufgabe' ? e.grund
      : e.grund === 'als Einzige übrig' ? 'Als Letzte übrig – alle anderen sind raus' : e.grund || '';
    const farbe = TEAM_FARBEN[e.siegerTeam] || '#3a86ff';
    const banner = el('div', { class: `sieger-banner ${e.siegerTeam === this.spieler.teamNr || gegeneinander ? 'gewonnen' : 'verloren'}`, style: `--team:${farbe}` },
      el('small', {}, kopf), el('b', {}, titel), unter ? el('span', {}, unter) : null, el('i', {}, 'Weiter mit Taste oder Klick'));
    this.hud.classList.add('versteckt');
    this.labels.forEach((l) => l.el.remove());
    this.labels = [];
    const cam = this.kamera.position, m = this.siegerMitte(sieger);
    // Blickrichtung: von der Arenamitte her auf den Sieger – steht er an der Bande, bleibt die Kamera trotzdem drinnen
    const w0 = Math.hypot(m.x, m.z) > A * 0.35 ? Math.atan2(-m.x, -m.z) : Math.atan2(cam.x - m.x, cam.z - m.z);
    // Grubenende: erst Blick hinab in die Grube, wo der Gefallene gegrillt wird, dann wie gewohnt zum Sieger
    const wechsel = grube ? GRILL_DURCH + 0.9 : 0; // lang genug, um zu sehen, wie der Bot durchgegrillt wird
    const stempel = grube ? el('div', { class: 'grubenende-stempel' }, el('b', {}, 'GRUBENENDE!'), el('span', {}, `${grube.name} ist in die Grube gefallen`)) : null;
    if (sieger[0]) this.umgebung?.treffer?.(sieger[0].teamNr, 'sieg');
    // Nach dem normalen Finish darf der Spieler einmal jubeln: Richtung + Knopf startet eine Choreo, danach endet die Szene
    const tanz = e.art === 'Finisher' && e.leicht && this.spieler && !this.spieler.raus && sieger.includes(this.spieler) && !grube
      ? new Jubel(this, this.spieler, A - 0.25) : null;
    const leiste = tanz ? el('div', { class: 'jubel-leiste' }) : null;
    const S = this.siegerShow = { t: 0, dauer: tanz ? 60 : 4.6 + wechsel, wechsel, grube, stempel, sieger: new Set(sieger), banner, effekt: false, w0, blick: grube ? grube.pose().pos : m.clone(), fertig: null, tanz, leiste, ruhig: 0 };
    // Beim Jubeln beenden nur Enter, Esc und ein Klick die Szene – die anderen Tasten wählen den Jubel
    const weiter = (ev) => {
      if (S.t <= 0.8 || this.siegerShow !== S) return;
      if (S.tanz && ev?.type === 'keydown' && !['Enter', 'Escape', 'NumpadEnter'].includes(ev.key)) return;
      ev?.preventDefault?.();
      this.siegerFertig();
    };
    window.addEventListener('keydown', weiter);
    this.container.parentElement.addEventListener('pointerdown', weiter);
    S.fertig = () => {
      window.removeEventListener('keydown', weiter);
      this.container.parentElement.removeEventListener('pointerdown', weiter);
      banner.remove();
      stempel?.remove();
      leiste?.remove();
      tanz?.loslassen();
      if (S.licht) S.licht.intensity = 0;
      fertig();
    };
  }

  // Jubel starten: knopf 'spring' (△ / Q), 'pose' (□ / E) oder 'waffe' (○ / R), richtung hoch/runter/links/rechts oder null
  jubelStart(knopf, richtung) {
    const S = this.siegerShow;
    if (!S?.tanz || S.t - S.wechsel < 1.4) return;
    if (S.tanz.start(richtung, knopf)) { S.ruhig = 0; this.rumble(120, 0.4, 0.3); S.banner.classList.add('jubelt'); S.leiste?.classList.add('weg'); }
  }

  // Kleiner Hinweis unten: Richtung + zwei Knöpfe – folgt dem Wechsel zwischen Tastatur und Controller
  jubelLeiste(S) {
    const pad = this.eingabe === 'pad';
    S.leiste.replaceChildren(el('span', {}, el('kbd', {}, pad ? '✛' : 'WASD'), '+', el('kbd', {}, pad ? padName(JUBEL_KNOEPFE.spring) : 'Q'), el('kbd', {}, pad ? padName(JUBEL_KNOEPFE.pose) : 'E'), el('kbd', {}, pad ? padName(JUBEL_KNOEPFE.waffe) : 'R'), 'Jubel'),
      el('span', {}, el('kbd', {}, pad ? 'Options' : 'Enter'), 'Weiter'));
    S.banner.querySelector('i').textContent = pad ? 'Weiter mit Options' : 'Weiter mit Enter';
  }

  siegerFertig() {
    const S = this.siegerShow;
    if (!S) return;
    this.siegerShow = null;
    S.fertig();
  }

  // Mitte des Siegerteams (wer noch steht)
  siegerMitte(liste) {
    const drin = liste.filter((b) => !b.raus);
    const pos = (drin.length ? drin : liste).map((b) => b.pose().pos);
    return pos.reduce((m, p) => m.addScaledVector(p, 1 / pos.length), new V()).setY(0);
  }

  // Ein Bild der Schlussszene: Physik in Zeitlupe weiterlaufen lassen (ohne Treffer und Regeln), Effekte, Banner
  siegerSchritt(echt) {
    const S = this.siegerShow;
    S.t += echt;
    const padWeiter = S.tanz ? [9] : [0, 9];
    if (S.t >= S.dauer || (S.tanz && S.ruhig > 12) || (navigator.getGamepads && S.t > 0.8 && [...navigator.getGamepads()].some((g) => padWeiter.some((i) => g?.buttons?.[i]?.pressed)))) { this.siegerFertig(); return 1; }
    // Grubenende: Der Sturz läuft in Zeitlupe, danach geht es normal weiter zum Sieger
    const t = S.t - S.wechsel;
    let faktor = S.grube && t < 0 ? (S.t < 1.8 ? 0.3 : 0.3 + 0.7 * (S.t - 1.8) / 0.8)
      : t < 0.4 ? 0.15 : t < 1.4 ? 0.15 + 0.85 * (t - 0.4) : 1;
    // Jubel: Zeitlupe am Höhepunkt der Choreo; ist der eine Jubel vorbei, endet die Szene kurz danach
    if (S.tanz) {
      faktor *= S.tanz.lupe;
      if (S.tanz.fertig) { S.ende ??= S.t + 1.8; if (S.t >= S.ende) { this.siegerFertig(); return 1; } }
    }
    const dt = echt * faktor;
    const ruhe = { gas: 0, lenk: 0, waffe: false, arm: false, aufrichten: false };
    for (const b of this.bots) b.steuer = S.sieger.has(b) && !b.raus ? { ...ruhe, waffe: true } : ruhe;
    // Jubel: Richtung (Stick oder Steuerkreuz) + △ / □ / ○ startet eine Choreo
    if (S.tanz) {
      const p = this.pad;
      if (p?.verbunden) {
        const K = KNOPF;
        const x = p.lx + (p.an(K.rechts) ? 1 : 0) - (p.an(K.links) ? 1 : 0), y = p.ly + (p.an(K.runter) ? 1 : 0) - (p.an(K.hoch) ? 1 : 0);
        const richtung = Math.hypot(x, y) < 0.5 ? null : Math.abs(y) >= Math.abs(x) ? (y < 0 ? 'hoch' : 'runter') : x < 0 ? 'links' : 'rechts';
        for (const knopf of Object.keys(JUBEL_KNOEPFE)) if (p.neu(JUBEL_KNOEPFE[knopf])) { this.eingabe = 'pad'; this.jubelStart(knopf, richtung); }
      }
      S.ruhig = S.tanz.frei ? S.ruhig + echt : 0;
    }
    for (const h of this.hausbots || []) h.steuer = ruhe;
    const alle = [...this.bots, ...(this.hausbots || [])];
    this.akku += dt;
    for (let n = 0; this.akku >= DT && n < 10; n++) {
      if (S.tanz && this.spieler.steuer) this.spieler.steuer = { ...this.spieler.steuer, arm: S.tanz.arm };
      for (const b of alle) b.schritt(DT);
      if (S.tanz) S.tanz.schritt(DT);
      this.world.step();
      this.akku -= DT;
    }
    if (S.leiste && !S.leiste.isConnected && t > 1 && S.tanz.frei && !S.tanz.fertig) this.container.parentElement.append(S.leiste);
    if (S.leiste && S.leisteArt !== this.eingabe) { S.leisteArt = this.eingabe; this.jubelLeiste(S); }
    if (S.grube && !S.grubeEffekt && S.t > 0.25) {
      S.grubeEffekt = true;
      const g = this.grube;
      this.container.parentElement.append(S.stempel);
      // Licht hinab in die Grube, sonst verschwindet der Gefallene im Schwarz
      S.licht = this.grubenLicht;
      S.licht.position.set(g.x, 0.25, g.z);
      this.welle(new V(g.x, 0.02, g.z), 1.4);
      ton.aufprall(1.4);
      this.rumble(500, 1, 0.8);
    }
    if (S.licht) S.licht.intensity = (this.grill.length ? 1.2 : 4) * Math.min(1, S.t / 0.4) * clamp(-t / 0.6, 0, 1);
    if (S.stempel?.isConnected && t > -0.3) S.stempel.classList.add('weg');
    if (!S.banner.isConnected && t > 0.3) this.container.parentElement.append(S.banner);
    if (!S.effekt && t > 0.5) {
      S.effekt = true;
      const p = this.siegerMitte([...S.sieger]).setY(0.15);
      this.funkenSchauer(p, 40, 2.4);
      this.welle(p.clone().setY(0.02), 1.1);
      this.comic(p, 'SIEG!', 1.4, true);
      this.rumble(300, 0.6, 0.6);
    }
    return faktor;
  }

  // Kamera der Schlussszene: langsam um den Sieger kreisen und dabei näher heran
  siegerKamera(dt) {
    const S = this.siegerShow, liste = [...S.sieger];
    if (S.grube && S.t < S.wechsel) return this.grubenKamera(dt);
    const m = this.siegerMitte(liste);
    const breite = liste.length > 1 ? Math.max(...liste.map((b) => b.pose().pos.setY(0).distanceTo(m))) : 0;
    const t = S.t - S.wechsel;
    const k = Math.min(1, t / 3);
    let w = S.w0 + Math.sin(t * 0.55) * 0.75; // pendelt um die Blickrichtung, statt hinter die Bande zu kreisen
    // Beim Jubel steht die Kamera immer zwischen Bot und Arenamitte – auch wenn er an die Bande oder auf den Gegner springt
    if (S.tanz) {
      const zurMitte = Math.hypot(m.x, m.z) > A * 0.2 ? Math.atan2(-m.x, -m.z) : S.w0;
      S.wTanz ??= S.w0;
      const d = Math.atan2(Math.sin(zurMitte - S.wTanz), Math.cos(zurMitte - S.wTanz));
      S.wTanz += d * Math.min(1, dt * 1.5);
      w = S.wTanz + Math.sin(t * 0.4) * 0.3;
    }
    // Beim Jubel weiter weg und etwas höher – Salto und Würfe gehen fast einen Meter hoch, die Kamera schaut mit nach oben
    const tanzHoch = S.tanz ? Math.max(0, this.spieler.pose().pos.y - 0.05) : 0;
    const r = S.tanz ? 1.45 + tanzHoch * 0.4 : 1.25 - 0.5 * k + breite * 1.2;
    const h = S.tanz ? 0.62 + tanzHoch * 1.1 : 0.62 - 0.27 * k + breite * 0.5;
    const ziel = new V(clamp(m.x + Math.sin(w) * r, -A * 0.92, A * 0.92), h, clamp(m.z + Math.cos(w) * r, -A * 0.92, A * 0.92));
    this.kamera.position.lerp(ziel, Math.min(1, dt * (t < 1 ? 2.2 : 4)));
    S.blick.lerp(m.setY(0.05 + tanzHoch * 0.7), Math.min(1, dt * (S.grube && t < 1 ? 2.5 : S.tanz ? 7 : 4)));
    this.kamera.lookAt(S.blick);
  }

  // Grubenende: Die Kamera steht über der Grubenkante auf der Arenaseite und schaut hinab auf den Gefallenen,
  // sinkt dabei langsam tiefer und schwenkt ein Stück zur Seite
  grubenKamera(dt) {
    const S = this.siegerShow, g = this.grube;
    const w0 = Math.atan2(-g.x, -g.z) || 0; // Richtung Arenamitte
    const k = Math.min(1, S.t / S.wechsel);
    const w = w0 + (k - 0.5) * 0.7;
    const r = g.halb * (1.9 - 0.5 * k), h = 1.05 - 0.4 * k;
    const ziel = new V(clamp(g.x + Math.sin(w) * r, -A * 0.95, A * 0.95), h, clamp(g.z + Math.cos(w) * r, -A * 0.95, A * 0.95));
    this.kamera.position.lerp(ziel, Math.min(1, dt * (S.t < 0.4 ? 3 : 5)));
    const p = S.grube.pose().pos;
    S.blick.lerp(new V(p.x, Math.max(-0.58, p.y), p.z), Math.min(1, dt * 5));
    this.kamera.lookAt(S.blick);
  }

  // ---------- Grubenfeuer ----------
  // Wer in die Grube fällt, landet auf dem Rost: Die Brenner zünden mit einem Fauchen, die Flammen schlagen hoch und
  // grillen den Bot durch – er verkohlt und glüht, zum Schluss verpufft er. Danach glimmt die Grube nur noch nach.
  grillStart(b) {
    if (!this.grube || this.grill.some((x) => x.bot === b)) return;
    this.grill.push({ bot: b, t: 0, durch: false });
    ton.fauchen(1);
    this.rumble(350, 0.7, 0.5);
    // Stichflamme beim Zünden
    for (let i = 0; i < 26; i++) this.grillFlamme(1.6);
  }

  grillZurueck() {
    this.grill = [];
    for (const f of this.grillFlammen) { f.leben = 0; f.m.visible = false; }
    this.grillLicht.intensity = 0;
  }

  // Liegt der Punkt über dem Grubenloch? Dann gibt es dort keinen Boden, auf dem etwas liegen bleiben könnte.
  ueberGrube(p) {
    const g = this.grube;
    return !!g && Math.abs(p.x - g.x) < g.halb && Math.abs(p.z - g.z) < g.halb;
  }

  grillFlamme(staerke) {
    const g = this.grube, f = this.grillFlammen.find((x) => x.leben <= 0);
    if (!f || !g) return;
    f.m.position.set(g.x + (Math.random() - 0.5) * g.halb * 1.8, -0.62, g.z + (Math.random() - 0.5) * g.halb * 1.8);
    f.v.set((Math.random() - 0.5) * 0.08, 0.25 + Math.random() * 0.55 * staerke, (Math.random() - 0.5) * 0.08);
    f.max = f.leben = 0.35 + Math.random() * 0.4;
    f.g = (0.05 + Math.random() * 0.06) * Math.min(1.4, 0.6 + staerke * 0.5);
    f.m.material.rotation = (Math.random() - 0.5) * 0.4;
    f.m.visible = true;
  }

  // echt: echte Zeit – das Feuer läuft auch in der Zeitlupe des Grubenendes in voller Geschwindigkeit
  grillUpdate(echt) {
    for (const f of this.grillFlammen) {
      if (f.leben <= 0) continue;
      f.leben -= echt;
      f.m.position.addScaledVector(f.v, echt);
      const t = 1 - Math.max(0, f.leben) / f.max;
      f.m.scale.set(f.g * (1 - t * 0.55), f.g * (1.4 + t * 1.2), 1);
      f.m.material.opacity = Math.sin(Math.PI * Math.min(1, 0.08 + t)) * 0.95;
      f.m.material.color.setRGB(2.4, 1.1 - t * 0.7, Math.max(0, 0.35 - t * 0.35));
      f.m.visible = f.leben > 0;
    }
    if (!this.grubenGlut) return;
    if (!this.grill.length) { this.grubenGlut.material.opacity = 0.12; this.grillLicht.intensity = 0; return; }
    const g = this.grube;
    let voll = 0;
    for (const G of this.grill) {
      G.t += echt;
      const t = G.t;
      // Zündet schlagartig, brennt voll, bis der Bot durch ist, und sinkt danach auf ein Nachglimmen
      const v = t < 0.25 ? t / 0.25 : t < GRILL_DURCH + 0.6 ? 1 : Math.max(0.15, 1 - (t - GRILL_DURCH - 0.6) / 2.5);
      voll = Math.max(voll, v);
      const flacker = 0.75 + 0.15 * Math.sin(t * 23) + 0.1 * Math.sin(t * 41 + 1);
      // Der Bot verkohlt: Farbe Richtung Kohle, dazu Glut, die mit dem Feuer flackert
      const k = clamp(t / GRILL_DURCH, 0, 1);
      G.bot.root.traverse((o) => {
        if (!o.isMesh || !o.userData.farbe0) return;
        const m = o.material, r = (o.userData.grill0 ||= { rau: m.roughness, metall: m.metalness, lack: m.clearcoat, env: m.envMapIntensity });
        m.color.copy(o.userData.farbe0).lerp(KOHLE, k * 0.94);
        m.emissive?.copy(GRILL_GLUT).multiplyScalar(k * v * (0.12 + 0.28 * flacker));
        // Ruß glänzt nicht: Lack, Metallglanz und Spiegelung gehen mit
        if (r.rau !== undefined) m.roughness = r.rau + (1 - r.rau) * k;
        if (r.metall !== undefined) m.metalness = r.metall * (1 - k * 0.8);
        if (r.lack) m.clearcoat = r.lack * (1 - k);
        if (r.env !== undefined) m.envMapIntensity = r.env * (1 - k * 0.85);
      });
      const p = G.bot.pose().pos;
      if (Math.random() < echt * 10 * v) this.qualm(new V(p.x + (Math.random() - 0.5) * 0.08, p.y + 0.06, p.z + (Math.random() - 0.5) * 0.08), Math.random() < 0.7 ? '#1b1917' : '#3a3633', 0.5);
      // Durch: Der Akku verpufft, der Bot ist gegrillt
      if (!G.durch && t >= GRILL_DURCH) {
        G.durch = true;
        const q = new V(p.x, p.y + 0.05, p.z);
        this.explosion(q, 1.1);
        // Im Grubenende wechselt der Stempel, sonst (Mehrspieler, Kampf läuft weiter) ein Comic-Schriftzug
        const stempel = this.siegerShow?.grube === G.bot && this.siegerShow.stempel?.querySelector('b');
        if (stempel) stempel.textContent = 'GEGRILLT!';
        else this.comic(q.clone().setY(0.18), 'GEGRILLT!', 1.4, true);
        for (let i = 0; i < 20; i++) this.grillFlamme(1.8);
      }
    }
    const flacker = 0.78 + 0.14 * Math.sin(this.umgebungZeit * 19) + 0.08 * Math.sin(this.umgebungZeit * 47);
    this.grubenGlut.material.opacity = 0.12 + 0.85 * voll * flacker;
    this.grillLicht.position.set(g.x, -0.3, g.z); // halbe Grubenhöhe: leuchtet Wände und Bot an, ohne ihn zu überstrahlen
    this.grillLicht.intensity = 1.8 * voll * flacker;
    for (this.grillAkku = (this.grillAkku || 0) + 75 * voll * echt; this.grillAkku >= 1; this.grillAkku--) this.grillFlamme(voll);
  }

  // ---------- Effekte ----------
  // Bodensägen: wer darüberfährt, nimmt Schaden und wird angehoben (höchstens alle 0,3 s pro Bot)
  // Ladeanzeige direkt über dem eigenen Bot: Schlagwaffen (vor allem die Axt) zeigen als Ring, wie lange sie noch ausholen.
  // Ist der Ring voll, blitzt „BEREIT“ kurz auf. Der Flipper hat stattdessen ein Druckrohr, das sich beim Halten füllt.
  ladeAnzeige() {
    const sp = this.spieler;
    const arme = this.laeuft && sp && !this.finisher?.laeuft ? sp.arme.filter((A) => A.rt.alive && A.def.ausloesen === 'stoss') : [];
    while (this.ladeBox.children.length > arme.length) this.ladeBox.lastChild.remove();
    while (this.ladeBox.children.length < arme.length) this.ladeBox.append(el('div', { class: 'lade' }, el('b', {}), el('small', {})));
    if (!arme.length) return;
    const w = this.container.clientWidth, h = this.container.clientHeight;
    const p = sp.pose().pos.setY(0.2).project(this.kamera);
    arme.forEach((A, i) => {
      let e = this.ladeBox.children[i];
      const x = (p.x + 1) / 2 * w, y = (1 - p.y) / 2 * h;
      // Flipper: eigenes Druckrohr neben dem Bot – füllt sich beim Halten von grün über gelb nach rot
      if (A.pneumatik) {
        if (!e.classList.contains('druck')) {
          const neu = el('div', { class: 'druck' }, el('b', {}), el('div', { class: 'dr-rohr' }, el('i', { class: 'dr-fuell' }), el('i', { class: 'dr-marke' })), el('small', {}));
          e.replaceWith(neu); e = neu;
        }
        const W = sp.flipperWerte(A), ladung = sp.flipperLadung(A), kraft = sp.flipperKraft(A);
        const nachladen = A.abkuehlen > 0, voll = !nachladen && ladung >= 0.999;
        if (voll && e.dataset.voll !== '1') ton.zaehlen(false);
        e.dataset.voll = voll ? '1' : '0';
        e.className = `druck ${A.laedt ? 'laedt' : ''} ${voll ? 'voll' : ''} ${nachladen ? 'nach' : ''} ${A.heck ? 'heck' : ''}`;
        // links neben dem Bot (Heck-Flipper rechts), damit der Bot selbst frei bleibt
        e.style.transform = `translate(${x + (A.heck ? 54 : -54)}px, ${y}px) translate(-50%, -85%)`;
        e.style.setProperty('--ladung', nachladen ? 0 : ladung.toFixed(3));
        // Marke bei der Nennkraft (×1): ab da wirft der Flipper so hoch wie angegeben
        e.style.setProperty('--marke', (Math.max(0, (1 - W.min) / (W.max - W.min)) ** 1.25).toFixed(3));
        const de = (z) => z.toFixed(1).replace('.', ',');
        e.firstChild.textContent = nachladen ? `${de(A.abkuehlen)} s` : voll ? `VOLL ${de(kraft)}×` : ladung > 0.01 ? `${de(kraft)}×` : 'HALTEN';
        e.lastChild.textContent = A.heck ? 'Flipper hinten' : 'Flipper';
        return;
      }
      if (e.classList.contains('druck')) { const neu = el('div', { class: 'lade' }, el('b', {}), el('small', {})); e.replaceWith(neu); e = neu; }
      const gesamt = A.dauer + (A.rt.part.form === 'hammer' ? balance.teile.axtPause : A.pneumatik ? 0.5 : 0.25);
      const rest = Math.max(0, A.abkuehlen), anteil = 1 - Math.min(1, rest / gesamt);
      const bereit = rest <= 0;
      if (bereit && e.dataset.bereit !== '1') { e.dataset.seit = this.zeit; if (e.dataset.bereit === '0' && gesamt > 1) ton.zaehlen(false); }
      e.dataset.bereit = bereit ? '1' : '0';
      // nur zeigen, wenn es etwas zu warten gibt – und kurz danach als „bereit“
      const frisch = bereit && this.zeit - (+e.dataset.seit || -9) < 0.7;
      e.className = `lade ${bereit ? 'bereit' : ''} ${A.heck ? 'heck' : ''} ${!bereit && gesamt > 0.9 || frisch ? '' : 'versteckt'}`;
      e.style.transform = `translate(${x + (arme.length > 1 ? (i - 0.5) * 64 : 0)}px, ${y}px) translate(-50%, -100%)`;
      e.style.setProperty('--anteil', `${Math.round(anteil * 360)}deg`);
      e.firstChild.textContent = bereit ? 'BEREIT' : rest.toFixed(1).replace('.', ',');
      e.lastChild.textContent = A.rt.part.form === 'hammer' ? (A.heck ? 'Axt hinten' : 'Axt') : (A.heck ? 'Flipper hinten' : 'Flipper');
    });
  }

  // Schiedsrichter: Wer aufsitzt, auf der Seite liegt oder feststeckt, wird nach FREI_ZEIT Sekunden befreit.
  // Wer den Gegner aktiv einklemmt – an die Bande drückt, mit dem Crusher hält oder die Säge festbeißt –, muss nach KLEMM_ZEIT Sekunden lösen.
  schiedsrichter(dt) {
    const radius = (b) => Math.hypot(b.zonenInfo.L, b.zonenInfo.B) * 0.0005 + 0.075;
    const drin = this.bots.filter((b) => !b.raus);
    for (const b of drin) { b.gepinnt = false; b.gepinntVon = null; }
    for (const a of drin) {
      const pa = a.pose();
      // Wen drückt a an die Bande oder hält ihn mit dem Crusher? (im Mehrspieler zählt der erste, den es trifft)
      let fall = null;
      for (const b of drin) {
        if (b.teamNr === a.teamNr) continue;
        const pb = b.pose();
        const n = pb.pos.clone().sub(pa.pos).setY(0);
        const d = n.length() || 1;
        n.divideScalar(d);
        const schaut = new V(0, 0, -1).applyQuaternion(pa.quat).dot(n) > 0.6;
        const vb = b.body.linvel();
        const anWand = Math.max(Math.abs(pb.pos.x), Math.abs(pb.pos.z)) > A - radius(b) - 0.06;
        const drueckt = d < radius(a) + radius(b) + 0.05 && schaut && a.gasF > 0.3 && anWand && Math.hypot(vb.x, vb.z) < 0.15 && a.kannFahren();
        const greift = a.arme.some((X) => X.griff === b) || a.waffen.some((W) => W.festBiss === b);
        if (drueckt || greift) { fall = { b, pb, n, drueckt }; break; }
      }
      // Sperre nach dem Lösen: Wer gleich wieder drückt, verliert die Haftung
      if (this.zeit < (a.pinSperre || 0)) { if (fall?.drueckt) a.haltlosBis = Math.max(a.haltlosBis, this.zeit + 0.3); a.pinZeit = 0; a.pinnt = false; continue; }
      a.pinZeit = fall ? (a.pinZeit || 0) + dt : Math.max(0, (a.pinZeit || 0) - dt * 2);
      a.pinnt = !!fall;
      if (fall) { fall.b.gepinnt = true; if (fall.drueckt) fall.b.gepinntVon = { a, n: fall.n }; }
      if (!fall || a.pinZeit < KLEMM_ZEIT) continue;
      const { b, pb, n } = fall;
      a.pinZeit = 0;
      a.pinSperre = this.zeit + 2;
      for (const X of a.arme) if (X.griff === b) { X.griff = null; X.griffPause = this.zeit + 2.5; }
      for (const W of a.waffen) if (W.festBiss === b) { W.festBiss = null; W.bissPause = this.zeit + 2.5; }
      a.haltlosBis = Math.max(a.haltlosBis, this.zeit + 0.8);
      a.body.applyImpulse({ x: -n.x * a.masse * 1.6, y: a.masse * 0.3, z: -n.z * a.masse * 1.6 }, true);
      const punkt = pa.pos.clone().lerp(pb.pos, 0.5).setY(0.06);
      this.comic(punkt, 'LÖSEN!', 1.2, true);
      this.welle(punkt.clone().setY(0.02), 0.6);
      this.meldung(`${KLEMM_ZEIT} Sekunden um – ${a.name} muss ${b.name} freigeben`, b.team);
      kommentar.melde('klemm', { a, z: b });
      ton.zaehlen(true);
    }
    // Ausbrechen: Wer an die Bande gedrückt wird, kann sich selbst befreien – kräftig lenken (oder Gas geben) dreht ihn an der
    // Front des Schiebers vorbei. Das dauert je nach Glück und Gewichtsverhältnis rund ausbruchZeit Sekunden, dann rutscht der
    // Schieber seitlich ab. So kommt auch ein leichterer Bot aus der Ecke, ohne auf den Schiedsrichter zu warten.
    const TB = balance.teile;
    for (const b of drin) {
      const g = b.gepinntVon;
      if (!g || !b.kannFahren()) { b.ausbruch = Math.max(0, (b.ausbruch || 0) - dt); continue; }
      const st = b.steuer || {};
      const muehe = Math.abs(st.lenk || 0) > 0.5 ? 1 : Math.abs(st.gas || 0) > 0.5 ? 0.45 : 0;
      const gewicht = clamp(b.masse / g.a.masse, 0.6, 1.3);
      b.ausbruch = (b.ausbruch || 0) + dt * muehe * gewicht * (0.6 + 0.8 * Math.random());
      if (b.ausbruch < TB.ausbruchZeit) continue;
      b.ausbruch = 0;
      const a = g.a, n = g.n;
      // seitlich entlang der Bande, in die Richtung, in die er lenkt (sonst zufällig)
      const seite = Math.sign(st.lenk || 0) || (Math.random() < 0.5 ? -1 : 1);
      const t = new V(-n.z * seite, 0, n.x * seite);
      a.haltlosBis = Math.max(a.haltlosBis, this.zeit + 0.6);
      a.pinZeit = 0;
      a.body.applyImpulse({ x: (-t.x * 0.6 - n.x * 0.8) * a.masse, y: 0, z: (-t.z * 0.6 - n.z * 0.8) * a.masse }, true);
      b.body.applyImpulse({ x: (t.x * 1.3 - n.x * 0.3) * b.masse, y: b.masse * 0.15, z: (t.z * 1.3 - n.z * 0.3) * b.masse }, true);
      const av = b.body.angvel();
      b.body.setAngvel({ x: av.x, y: av.y - seite * 3, z: av.z }, true);
      const punkt = b.pose().pos.clone().setY(0.06);
      this.comic(punkt, 'AUSGEBROCHEN!', 1, true);
      this.funkenSchauer(punkt, 14, 2);
      this.meldung(`${b.name} bricht aus`, b.team);
    }
    for (const b of drin) {
      const andere = this.ziele.get(b);
      const diag = b.fahrDiagnose();
      const will = Math.abs(b.steuer.gas) > 0.4 || Math.abs(b.steuer.lenk) > 0.4;
      const p = b.pose();
      // Feststecken wird am zurückgelegten Weg gemessen, nicht am Tempo: Wer verkeilt ist (Gabel in der Bande), ruckelt
      // und dreht die Räder durch, kommt aber nicht vom Fleck. Jede Sekunde mit Gas ohne Ortswechsel zählt.
      const vorn = new V(0, 0, -1).applyQuaternion(p.quat);
      const kurs = Math.atan2(vorn.x, vorn.z);
      const o = b.festOrt;
      const gedreht = o ? Math.abs(Math.atan2(Math.sin(kurs - o.kurs), Math.cos(kurs - o.kurs))) : 9;
      if (!o || Math.hypot(p.pos.x - o.x, p.pos.z - o.z) > 0.09 || gedreht > 0.7) { b.festOrt = { x: p.pos.x, z: p.pos.z, kurs }; b.wegZeit = 0; }
      else if (will && !b.gepinnt && !b.pinnt) b.wegZeit = (b.wegZeit || 0) + dt;
      // Fahrbereit, aber ohne Bodenkontakt – oder Gas und trotzdem nicht vom Fleck. Eingeklemmte regelt die Klemmregel.
      // Die Uhr fürs Aufsitzen läuft nur rückwärts, wenn ein Rad kurz den Boden berührt, statt auf null zu springen: Wer mit der
      // Gabel in der Bande hängt, wippt bei jedem Stoß des Gegners und käme sonst nie frei. Erst ein Ortswechsel beendet sie.
      const lage = !!diag && ['aufgesessen', 'seitlich'].includes(diag.code);
      const l = b.lageOrt;
      if (l && Math.hypot(p.pos.x - l.x, p.pos.z - l.z) > 0.2) { b.lageZeit = 0; b.lageOrt = null; }
      if (lage) { b.lageOrt ||= { x: p.pos.x, z: p.pos.z }; b.lageZeit = (b.lageZeit || 0) + dt; }
      else if ((b.lageZeit = Math.max(0, (b.lageZeit || 0) - dt)) === 0) b.lageOrt = null;
      b.festZeit = Math.max(b.lageZeit, diag ? 0 : b.wegZeit || 0);
      if (b.festZeit < FREI_ZEIT) continue;
      b.festZeit = b.lageZeit = b.wegZeit = 0;
      b.festOrt = b.lageOrt = null;
      b.immobil = 0;
      const zurMitte = new V(-p.pos.x, 0, -p.pos.z);
      const weg = andere ? p.pos.clone().sub(andere.pose().pos).setY(0) : new V();
      if (zurMitte.lengthSq() > 1e-4) zurMitte.normalize();
      if (weg.lengthSq() > 1e-4) weg.normalize();
      const r = zurMitte.multiplyScalar(0.7).addScaledVector(weg, 0.5);
      if (r.lengthSq() < 1e-4) r.set(0, 0, 1);
      r.normalize();
      vorn.setY(0);
      const quat = new THREE.Quaternion().setFromAxisAngle(new V(0, 1, 0), vorn.lengthSq() > 1e-4 ? Math.atan2(-vorn.x, -vorn.z) : 0);
      // weit genug von der Bande weg, dass auch lange Fronten frei sind
      const ziel = new V(clamp(p.pos.x + r.x * 0.2, -A + 0.45, A - 0.45), b.startPos.y + 0.07, clamp(p.pos.z + r.z * 0.2, -A + 0.45, A - 0.45));
      this.fVersetze(b, ziel, quat); // aufrecht hinstellen, Gelenkarme wandern mit
      b.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      b.body.setLinvel({ x: r.x * 1.1, y: 0.6, z: r.z * 1.1 }, true);
      this.comic(ziel, 'FREI!', 1.2, true);
      this.welle(ziel.clone().setY(0.02), 0.7);
      this.funkenSchauer(ziel, 12, 2);
      this.meldung(`Schiedsrichter befreit ${b.name}`, b.team);
      kommentar.melde('befreit', { z: b });
      ton.zaehlen(false);
    }
  }

  // Wirkungen, die vom Zusammenspiel zweier Bots abhängen: Unterfahren, an die Wand quetschen, Rückwärtsrammen
  bauteilPruefen() {
    for (const [a, b] of this.feindPaare()) this.bauteilPaar(a, b);
  }

  // Front-Vorteil beim Unterfahren: Gabel schlägt Keil, Keil schlägt Kufen und nackte Fronten, die Flipper-Schaufel würfelt.
  // Er zählt nur vorne: Wer von der Seite oder von hinten erwischt wird, hat keine Front – da kommt jeder Keil, jede Gabel
  // und jede Schaufel drunter. schaut: wie genau der Bot zum anderen zeigt (1 = frontal).
  frontRang(x, schaut) { return schaut > 0.7 && x.zonen.front.hp > 0 ? x.wk.frontRang || 0 : 0; }
  // Flipper-Schaufel: kommt unter nackte Fronten und Kufen immer, unter Keil und Gabel nur mit Glück (je Zusammenstoß gewürfelt)
  schaufelVorn(x, schaut) { return schaut > 0.7 && !!x.wk.schaufel && !!x.arm?.rt.alive && x.zonen[x.arm.zone]?.hp > 0; }
  // Wie genau zeigt x mit der Nase zu y? (1 = frontal, 0 = quer, −1 = Heck)
  schautZu(x, y) {
    const px = x.pose(), py = y.pose().pos;
    const n = py.clone().sub(px.pos).setY(0).normalize(), v = new V(0, 0, -1).applyQuaternion(px.quat).setY(0).normalize();
    return v.dot(n);
  }
  // Kommt a gerade unter b? aRang ersetzt bei Bedarf a's Front (z. B. die Unterbacke eines Heck-Crushers).
  // Keil und Gabel würfeln wie die Schaufel: Die Gabel kommt meist unter den Keil, der Keil meist unter Kufen – aber nicht
  // immer, und gleiche Fronten kommen mal so, mal so drunter (keilUnter/gabelUnter). Je Zusammenstoß teilen sich beide
  // einen Wurf (a.unterWurf = 1 − b.unterWurf), deshalb kommen nie beide zugleich drunter.
  kommtUnter(a, b, aSchaut = this.schautZu(a, b), bSchaut = this.schautZu(b, a), aRang = null) {
    const T = balance.teile;
    const sx = aRang == null && this.schaufelVorn(a, aSchaut), sy = this.schaufelVorn(b, bSchaut);
    const rx = aRang ?? this.frontRang(a, aSchaut), ry = this.frontRang(b, bSchaut);
    if (sx && sy) return a.schaufelWurf < b.schaufelWurf;
    if (sx) return a.schaufelWurf < (T.schaufelUnter[ry] ?? 1);
    if (sy) return rx >= 2 && (b.schaufelWurf ?? 0) >= (T.schaufelUnter[rx] ?? 1);
    if (rx < 2) return false;
    // Keilform: der flache Auffahrkeil kommt sicherer drunter, das Schild schlechter (aRang: Crusher-Unterbacke, ohne Keilform)
    return (a.unterWurf ?? 0.5) < ((rx >= 3 ? T.gabelUnter : T.keilUnter)[ry] ?? 0) * (aRang == null ? a.wk.unterMal ?? 1 : 1);
  }

  bauteilPaar(sp, ge) {
    const T = balance.teile;
    const pa = sp.pose(), pb = ge.pose();
    const dx = pb.pos.x - pa.pos.x, dz = pb.pos.z - pa.pos.z, d = Math.hypot(dx, dz) || 1;
    const radius = (b) => Math.hypot(b.zonenInfo.L, b.zonenInfo.B) * 0.0005 + 0.075;
    if (d > radius(sp) + radius(ge)) return;
    // Neuer Zusammenstoß (über 0,6 s ohne Berührung): Die Flipper-Schaufel würfelt neu, ob sie unter die Front kommt
    for (const x of [sp, ge]) if (x.wk.schaufel) { if (this.zeit - (x.schaufelZeit ?? -9) > 0.6) x.schaufelWurf = Math.random(); x.schaufelZeit = this.zeit; }
    // … und Keil und Gabel würfeln, wer unter wen kommt (ein Wurf für beide, siehe kommtUnter)
    if (this.zeit - (sp.kontaktZeit ?? -9) > 0.6 || this.zeit - (ge.kontaktZeit ?? -9) > 0.6) { const u = Math.random(); sp.unterWurf = u; ge.unterWurf = 1 - u; }
    sp.kontaktZeit = ge.kontaktZeit = this.zeit;
    for (const [a, b, qa, qb, pB, s] of [[sp, ge, pa.quat, pb.quat, pb.pos, 1], [ge, sp, pb.quat, pa.quat, pa.pos, -1]]) {
      const nx = s * dx / d, nz = s * dz / d; // von a nach b
      const va = a.body.linvel();
      const zu = va.x * nx + va.z * nz;
      const vA = new V(0, 0, -1).applyQuaternion(qa), vB = new V(0, 0, -1).applyQuaternion(qb);
      const aSchaut = vA.x * nx + vA.z * nz, bSchaut = -(vB.x * nx + vB.z * nz);
      const unter = (x, xS, y, yS) => this.kommtUnter(x, y, xS, yS);
      const punkt = new V(pB.x - nx * radius(b) * 0.8, 0.04, pB.z - nz * radius(b) * 0.8);
      // Unterfahren (Regeln in kommtUnter)
      if (unter(a, aSchaut, b, bSchaut) && zu > 0.25 && pB.y < 0.15 && this.zeit - (a.unterfahrZeit ?? -9) > 2.5) {
        a.unterfahrZeit = this.zeit;
        // Die Flipper-Schaufel kommt nur drunter, um zu werfen: kurz haltlos, kaum angehoben, kein Krit-Bonus
        const sch = this.schaufelVorn(a, aSchaut);
        b.haltlosBis = this.zeit + (sch ? T.schaufelDauer : T.unterfahrDauer);
        if (!sch) a.kritBonusBis = this.zeit + 2.5;
        b.body.applyImpulseAtPoint({ x: nx * b.masse * 0.3, y: b.masse * 0.9 * (b.wk.hub ?? 1) * (sch ? T.schaufelHub : a.wk.unterHub ?? 1), z: nz * b.masse * 0.3 }, punkt, true);
        // Pflug: schiebt den Gegner zur Seite weg und dreht ihn dabei
        if (!sch && a.wk.unterDreh) { const w = b.body.angvel(); b.body.setAngvel({ x: w.x, y: w.y + a.wk.unterDreh * (Math.random() < 0.5 ? -1 : 1), z: w.z }, true); }
        // Der Stoß sitzt an der Kante und hebelt den Bot an. Ungebremst wären das rund 20 rad/s – dann rollte er jedes Mal ganz
        // auf den Rücken. Die Kippdrehung wird gedeckelt: Die Kante hebt sich sichtbar an, der Bot fällt zurück auf die Räder.
        const av = b.body.angvel(), kipp = Math.hypot(av.x, av.z);
        if (kipp > T.unterfahrKipp) b.body.setAngvel({ x: av.x * T.unterfahrKipp / kipp, y: av.y, z: av.z * T.unterfahrKipp / kipp }, true);
        this.meldung(`${a.name} unterfährt ${b.name}`, a.team);
        kommentar.melde('wand', { a, z: b });
        this.funkenSchauer(punkt, 10, 1.6);
      }
      // Allrad: Wer den Gegner mit Anlauf gegen die Wand rammt, quetscht ihn. Stehendes Drücken beschleunigt nichts und macht
      // deshalb keinen Schaden – zählt nur das Tempo beim Aufprall (anlauf hält es kurz über den Stoß hinaus)
      const anWand = Math.max(Math.abs(pB.x), Math.abs(pB.z)) > A - radius(b) - 0.03;
      const wucht = Math.max(zu, a.anlauf || 0) - T.wandAb;
      if (a.wk.allrad && anWand && wucht > 0 && aSchaut > 0.7 && a.gasF > 0.6 && a.kannFahren() && this.zeit - (a.wandZeit ?? -9) > 1.2) {
        a.wandZeit = this.zeit;
        const wand = new V(pB.x + nx * radius(b) * 0.8, 0.04, pB.z + nz * radius(b) * 0.8);
        const r = b.schaden(wand, T.wandSchaden * Math.min(wucht, 2), new V(-nx, 0, -nz), a, 12 * wucht, { art: 'druck' });
        a.statistik.schadenAusgeteilt += r.gesamt;
        this.trefferEffekt(wand, 12, a, b, { ergebnis: r });
        if (r.gesamt > 0 && this.zeit - (a.wandMeldung ?? -9) > 3) { a.wandMeldung = this.zeit; this.meldung(`${a.name} quetscht ${b.name} an die Wand`, a.team); kommentar.melde('wand', { a, z: b }); }
      }
      // Rammbügel: rückwärts in den Gegner
      if (a.wk.buegel && aSchaut < -0.7 && zu > 0.6 && a.zonen.heck.hp > 0 && this.zeit - (a.buegelZeit ?? -9) > 0.8) {
        a.buegelZeit = this.zeit;
        const r = b.schaden(punkt, T.buegelRamm * zu, new V(nx, 0.1, nz), a, zu * 20, { art: 'wucht' });
        a.statistik.schadenAusgeteilt += r.gesamt;
        a.statistik.treffer++;
        this.trefferEffekt(punkt, zu * 20, a, b, { ergebnis: r });
      }
    }
  }

  saegenPruefen() {
    for (const s of this.saegen) {
      for (const b of this.bots) {
        const p = b.pose().pos;
        if (Math.hypot(p.x - s.x, p.z - s.z) > SAEGE_R + 0.06 || p.y > 0.12) continue;
        if (this.zeit - (s.takt.get(b) ?? -1) < 0.3) continue;
        s.takt.set(b, this.zeit);
        const punkt = new V(s.x, 0.03, s.z);
        const ergebnis = b.schaden(punkt, 6 * (b.wk?.kufen ? balance.teile.kufenSaege : 1), new V(0, 1, 0), { name: 'Bodensäge' }, 15, { art: 'schnitt' });
        b.body.applyImpulse({ x: (Math.random() - 0.5) * b.masse * 0.6, y: b.masse * 0.8, z: (Math.random() - 0.5) * b.masse * 0.6 }, true);
        this.trefferEffekt(punkt, 15, { name: 'Bodensäge', team: 'info' }, b, { ergebnis });
      }
    }
  }

  // Publikum: Jedes Team bekommt einen Fanblock in den Lackfarben seines Bots, das eigene sitzt links
  fansEinkleiden() {
    if (!this.umgebung?.fans || !this.bots?.length) return;
    const nrn = [...new Set(this.bots.filter((b) => !b.istHaus).map((b) => b.teamNr))];
    const heim = this.spieler?.teamNr ?? nrn[0];
    nrn.sort((a, b) => (a === heim ? -1 : b === heim ? 1 : a - b));
    const teams = nrn.map((nr) => {
      const b = this.bots.find((x) => x.teamNr === nr && x.mensch != null) || this.bots.find((x) => x.teamNr === nr);
      return { nr, name: b.name || 'Bot', ...botFarben(b.bp) };
    });
    this.umgebung.fans(teams, heim);
  }

  trefferEffekt(punkt, energie, angreifer, ziel, { leise = false, krit = false, ergebnis = null, aufprall = false, teamCombo = false, art = null } = {}) {
    if (!leise && !ergebnis?.abprall) this.jubel = Math.min(1.3, this.jubel + (krit ? 0.9 : 0.25));
    if (ziel?.istHaus && angreifer === this.spieler && ergebnis?.schaden > 0) this.hausAngegriffen(ziel);
    // Säge an der Panzerung: Sie kratzt noch, ohne durchzukommen – Funken bei jedem Schnitt, kein „KLONK“
    if (ergebnis?.abprall && art === 'schnitt') { this.funkenSchauer(punkt, 16, 2.4); return; }
    // Schneidet sie, sprüht sie bei jedem Schnitt
    if (art === 'schnitt') this.funkenSchauer(punkt, 20, 3.2);
    // Abpraller: Die Panzerung hält – ein paar Funken, ein „KLONK“, sonst nichts
    if (ergebnis?.abprall) {
      if (this.zeit - (this.klonkZeit ?? -9) > 0.45) {
        this.klonkZeit = this.zeit;
        this.funkenSchauer(punkt, 6, 1.4);
        if (!leise) this.comic(punkt, 'KLONK', 0.55);
        ton.treffer(1.5, 'wucht');
        if (!leise && angreifer?.zonen && ziel?.zonen) { kommentar.einschlag(); kommentar.melde('abprall', { a: angreifer, z: ziel }); }
      }
      return;
    }
    if (ergebnis?.gesamt > 0) this.comboZaehlen(angreifer, ziel, punkt);
    const anzahl = leise ? 3 : Math.min(krit ? 110 : 60, 12 + Math.round(energie / 2) + (krit ? 40 : 0));
    let n = 0;
    const tempo = krit ? 4.5 : 3;
    for (const f of this.funken) {
      if (f.leben > 0) continue;
      f.m.position.copy(punkt);
      f.v.set((Math.random() - 0.5) * tempo, Math.random() * tempo * 0.8, (Math.random() - 0.5) * tempo);
      f.leben = 0.25 + Math.random() * (krit ? 0.6 : 0.35);
      f.m.visible = true;
      if (++n >= anzahl) break;
    }
    if (leise && !ergebnis?.schaden) return;
    // Kleinteile in der Farbe der getroffenen Sektion
    const zone = ergebnis && ziel.zonen?.[ergebnis.zone];
    let col = null;
    zone?.teile[0]?.obj.traverse((o) => { if (!col && o.isMesh) col = o.userData.farbe0 || o.material.color; });
    const teile = leise ? 1 : Math.min(krit ? 12 : 6, 1 + Math.round((ergebnis?.gesamt || energie / 4) / 5) + (krit ? 6 : 0));
    for (let i = 0; i < teile; i++) {
      const k = this.kleinteile.find((x) => x.leben <= 0) || this.kleinteile[Math.floor(Math.random() * this.kleinteile.length)];
      const g = 0.004 + Math.random() * (krit ? 0.012 : 0.008);
      k.m.scale.set(g * (1 + Math.random()), g * 0.5, g);
      k.m.material.color.copy(Math.random() < 0.3 ? GRAU : (col || GRAU));
      k.m.position.copy(punkt);
      k.v.set((Math.random() - 0.5) * 2.4, 0.8 + Math.random() * 2, (Math.random() - 0.5) * 2.4).multiplyScalar(krit ? 1.5 : 1);
      k.w.set(Math.random() * 30, Math.random() * 30, Math.random() * 30);
      k.leben = 2.5 + Math.random() * 3;
      k.m.visible = true;
    }
    if (this.finisher?.scharf && !this.finisher.laeuft && angreifer === this.spieler && ziel === this.gegner) this.finisherStart();
    if (leise) { if (ergebnis?.schaden) ton.treffer(3, angreifer.sonder?.typ === 'flamme' ? 'hitze' : 'schnitt'); return; } // Quetschen läuft dauernd – keine Meldungsflut
    const wucht = ergebnis?.gesamt || 0;
    const glueck = !!ergebnis?.superKrit;
    // Live-Kommentar: Bodensägen haben ihre eigenen Sätze, Hausbots bleiben außen vor
    if (angreifer?.name === 'Bodensäge') { if (wucht > 0) kommentar.melde('saege', { z: ziel }); }
    else if (angreifer?.zonen && ziel?.zonen && !ziel.istHaus && !angreifer.istHaus) {
      if (wucht > 0 || krit) kommentar.einschlag();
      if (teamCombo) kommentar.melde('teamCombo', { a: angreifer, z: ziel });
      else if (glueck) kommentar.melde('glueck', { a: angreifer, z: ziel });
      else if (krit) kommentar.melde('krit', { a: angreifer, z: ziel });
      else if (wucht >= 8) kommentar.melde('treffer', { a: angreifer, z: ziel });
    }
    // Der Fanblock des Angreifers springt auf, bei Glückstreffern und manchen Krits fliegt Konfetti in seinen Farben
    if ((krit || glueck) && angreifer?.zonen && !angreifer.istHaus) this.umgebung?.treffer?.(angreifer.teamNr, glueck ? 'glueck' : 'krit');
    if (glueck) { ton.krit(); ton.splittern?.(1.4); ton.knall?.(1.3); ton.kritHoch(); } else if (krit) { ton.krit(); ton.kritHoch(); } else ton.treffer(Math.max(wucht, energie / 6), angreifer.zonenInfo?.profil.waffe.art);
    if (ziel.body && wucht >= 2) ziel.schleudern = Math.max(ziel.schleudern || 0, krit ? 0.4 : 0.2);
    // Aufblitzen, Brandfleck, Treffer-Stopp und Rumble
    const blitz = this.blitze.reduce((a, b) => (a.intensity <= b.intensity ? a : b));
    blitz.position.copy(punkt).setY(punkt.y + 0.06);
    blitz.intensity = Math.max(blitz.intensity, krit ? 5 : Math.min(3, 0.8 + wucht * 0.2));
    if (punkt.y < 0.2 && (wucht >= 3 || krit)) {
      const f = this.flecken[this.fleckNr++ % this.flecken.length];
      const g = (krit ? 0.2 : 0.07 + Math.min(0.1, wucht * 0.006)) * (0.8 + Math.random() * 0.5);
      f.scale.set(g * (0.8 + Math.random() * 0.5), g, 1);
      f.position.set(punkt.x + (Math.random() - 0.5) * 0.04, 0.001, punkt.z + (Math.random() - 0.5) * 0.04);
      f.rotation.z = Math.random() * Math.PI;
      f.material.opacity = 0.35 + Math.random() * 0.3;
      f.visible = true;
    }
    if (!krit && wucht >= 6 && this.zeitlupe <= 0) this.stopp = Math.min(0.09, 0.04 + wucht * 0.003);
    if (teamCombo) this.welle(punkt, 1.4);
    else if (glueck) { this.welle(punkt, 1.2); this.comic(punkt, WORTE.glueck[Math.floor(Math.random() * WORTE.glueck.length)], 1.4, true); }
    else if (krit) { this.welle(punkt, 0.7); this.comic(punkt, WORTE.krit[Math.floor(Math.random() * WORTE.krit.length)], 1, true); }
    else if (wucht >= 6) {
      this.welle(punkt, 0.2 + Math.min(0.5, wucht * 0.025));
    }
    if (ziel === this.spieler) this.rumble(krit ? 420 : 160, krit ? 1 : Math.min(1, 0.35 + wucht * 0.04), krit ? 1 : 0.5);
    else if (angreifer === this.spieler) this.rumble(krit ? 300 : 90, krit ? 0.7 : 0.15, krit ? 0.9 : Math.min(0.8, 0.25 + wucht * 0.03));
    this.wackeln = Math.min(krit ? 0.09 : 0.045, this.wackeln + energie / 3000 + (krit ? 0.05 : 0));
    if (ergebnis && (ergebnis.gesamt >= 1 || krit)) {
      const durch = ergebnis.durch && ergebnis.durch.schaden >= 0.5 ? ` · −${Math.round(ergebnis.durch.schaden)} ${ZONEN[ergebnis.durch.zone].name}` : '';
      const text = `−${Math.max(1, Math.round(ergebnis.schaden))} ${ZONEN[ergebnis.zone].name}${durch}${ergebnis.effekt ? ` – ${ergebnis.effekt}!` : ''}`;
      this.label(punkt, ziel, ergebnis, krit);
      if (teamCombo) this.teamComboAnsage(angreifer, ziel, punkt, ergebnis);
      else if (glueck) {
        // Glückstreffer: immer Zeitlupe, auch kurz nach einem anderen Krit – aber nur im Duell. Mit mehr als zwei
        // Bots gibt es keinen Zoom, keine Zeitlupe und keinen Blitz in der Mitte, sonst kommt man nicht hinterher.
        this.meldung(`GLÜCKSTREFFER! ${angreifer.name} erwischt ${ziel.name}: ${ergebnis.effekt}!`, angreifer.team);
        if (this.bots.length > 2) return;
        this.zeitlupe = ZEITLUPE * 1.4;
        this.zeitlupeFokus = ziel;
        this.letzteZeitlupe = this.zeit;
        this.mitteBlitz(`GLÜCKSTREFFER – ${ergebnis.effekt.toUpperCase()}`, true);
        this.replayAnbieten(true);
      } else if (krit) {
        this.meldung(`KRITISCH! ${angreifer.name} erwischt ${ziel.name}${angreifer.anlaufBonus?.() >= 0.05 ? ' mit Anlauf' : ''}: ${text}`, angreifer.team);
        // Zeitlupe höchstens alle 2,5 s, sonst zerfasert der Kampf – und nur im Duell (siehe Glückstreffer)
        if (this.bots.length <= 2 && this.zeit - this.letzteZeitlupe > 2.5) {
          this.zeitlupe = ZEITLUPE;
          this.zeitlupeFokus = ziel;
          this.letzteZeitlupe = this.zeit;
          this.mitteBlitz(ergebnis.effekt ? ergebnis.effekt.toUpperCase() : 'KRITISCHER TREFFER');
          this.replayAnbieten();
        }
      }
    }
  }

  // Team-Combobreaker (src/combo.js): Nur zu zweit im selben Team. Merkt sich je Gegner, wann ihn welcher Spieler
  // zuletzt getroffen hat. true, wenn der Partner ihn innerhalb von TEAM_COMBO.fenster getroffen hat.
  teamComboPruefen(a, z) {
    if (!(this.menschen?.length > 1) || a?.mensch == null || !z?.zonen || z.istHaus || z.teamNr === a.teamNr || this.finisher?.laeuft) return false;
    // Mehr als zwei Menschen: Partner ist jeder Mitspieler im selben Team – zählt der, der zuletzt getroffen hat
    const t = z.menschTreffer || (z.menschTreffer = {});
    t[a.mensch] = this.zeit;
    const partner = this.menschen.map((m) => m.bot).filter((b) => b !== a && b.teamNr === a.teamNr && t[b.mensch] != null)
      .sort((x, y) => t[y.mensch] - t[x.mensch])[0];
    if (!partner) return false;
    const vom = t[partner.mensch];
    if (vom == null || this.zeit - vom > TEAM_COMBO.fenster || this.zeit - (z.teamComboZeit ?? -99) < TEAM_COMBO.pause) return false;
    z.teamComboZeit = this.zeit;
    z.menschTreffer = {};
    this.teamComboPartner = partner;
    return true;
  }

  // Die große Ansage: eigene Einblendung, Zeitlupe, Halle tobt
  teamComboAnsage(angreifer, ziel, punkt, ergebnis) {
    const partner = this.teamComboPartner;
    const schaden = Math.max(1, Math.round(ergebnis.gesamt));
    this.meldung(`COMBO BREAKER! ${partner?.name || 'Partner'} und ${angreifer.name} treffen ${ziel.name} zusammen: −${schaden}${ergebnis.effekt ? ` – ${ergebnis.effekt}!` : ''}`, angreifer.team);
    this.hud.querySelectorAll('.krit-blitz, .team-combo').forEach((alt) => alt.remove());
    const z = el('div', { class: 'team-combo', style: `--team:${TEAM_FARBEN[angreifer.teamNr] || 'var(--blau)'}` },
      el('b', {}, 'COMBO BREAKER!'),
      el('span', {}, `S1 + S2 · Kritisch +${Math.round((TEAM_COMBO.bonus - 1) * 100)} % · −${schaden}`));
    this.hud.append(z);
    setTimeout(() => z.remove(), 2200);
    this.comic(punkt, 'DOPPELSCHLAG!', 1.6, true);
    this.zeitlupe = ZEITLUPE * 1.4;
    this.zeitlupeFokus = ziel;
    this.letzteZeitlupe = this.zeit;
    this.replayAnbieten(true);
    this.wackeln = Math.max(this.wackeln, 0.1);
    // Ohne Audiokontext (stumm, noch kein Klick) bleibt es still
    if (ton.ctx) { ton.krit(); ton.knall?.(1.5); ton.splittern?.(1.2); ton.kritHoch(); ton.publikumRuft?.('johlen', 1); }
    for (const m of this.menschen || []) m.pad?.rumble?.(500, 1, 1);
  }

  // Combo & Ölrausch (src/combo.js): zählen, Ansagen machen. Im Finisher ruht die Combo.
  comboZaehlen(angreifer, ziel, punkt) {
    if (!angreifer?.zonen || !ziel?.zonen || angreifer === ziel || this.finisher?.laeuft) return;
    const r = comboTreffer(angreifer, ziel, this.zeit);
    if (r.gebrochen >= COMBO.breaker) {
      this.meldung(`SERIE GESPRENGT! ${angreifer.name} beendet die ${r.gebrochen}er-Combo von ${ziel.name}`, angreifer.team);
      this.mitteBlitz('SERIE GESPRENGT!');
      kommentar.melde('combo', { a: angreifer, z: ziel });
      this.comic(punkt, 'STOPP!', 1.1, true);
      ton.krit();
    }
    if (r.rauschStart) {
      this.meldung(`ÖLRAUSCH! ${angreifer.name} landet ${r.stufe} Treffer am Stück`, angreifer.team);
      this.mitteBlitz('ÖLRAUSCH', true);
      kommentar.melde('rausch', { a: angreifer, z: ziel, n: r.stufe });
      ton.kritHoch();
    }
  }

  // Combo-Zähler unter den Bot-Anzeigen, ölige Ränder, solange der eigene Bot im Ölrausch ist
  comboAnzeige() {
    if (!this.hudSeiten || !this.bots) return;
    const lauf = !this.finisher?.laeuft;
    [this.spieler, this.gegner].forEach((b, i) => {
      const h = this.hudSeiten[i], c = b?.combo;
      const an = lauf && comboAktiv(c, this.zeit) && c.n >= 2;
      h.combo.classList.toggle('versteckt', !an);
      if (!an) return;
      h.combo.classList.toggle('rausch', c.n >= COMBO.oelrausch);
      if (h.comboN !== c.n) {
        h.comboN = c.n;
        h.comboZahl.textContent = `${c.n}×`;
        h.comboText.textContent = c.n >= COMBO.oelrausch ? 'ÖLRAUSCH' : 'COMBO';
        h.comboBonus.textContent = `+${Math.round((comboFaktor(b, this.zeit) - 1) * 100)} % Schaden`;
        h.combo.classList.remove('puls'); void h.combo.offsetWidth; h.combo.classList.add('puls');
      }
      h.comboRest.style.width = `${Math.max(0, 1 - (this.zeit - c.letzte) / COMBO.fenster) * 100}%`;
    });
    const rausch = lauf && comboAktiv(this.spieler?.combo, this.zeit) && this.spieler.combo.n >= COMBO.oelrausch;
    this.rauschRand.classList.toggle('an', rausch);
  }

  mitteBlitz(text, glueck = false) {
    const z = el('div', { class: glueck ? 'krit-blitz glueck' : 'krit-blitz' }, text);
    // Nie zwei Ansagen übereinander (z. B. Ölrausch und gleich danach Serie gesprengt)
    this.hud.querySelectorAll('.krit-blitz').forEach((alt) => alt.remove());
    this.hud.append(z);
    setTimeout(() => z.remove(), glueck ? 2000 : 1300);
  }

  // Schwebende Schadenszahl über der Trefferstelle. Schnelle Folgetreffer (Säge, Crusher) auf dieselbe Sektion
  // werden zu einer Zahl zusammengezählt, statt sich zu stapeln.
  label(punkt, ziel, ergebnis, krit) {
    const offen = !krit && this.labels.find((l) => l.ziel === ziel && l.zone === ergebnis.zone && !l.krit && l.max - l.leben < 0.6);
    const l = offen || { ziel, zone: ergebnis.zone, krit, summe: 0, durch: {}, p: punkt.clone(), max: krit ? 2.2 : 1.3, effekt: ergebnis.effekt };
    l.summe += ergebnis.schaden;
    if (ergebnis.durch) l.durch[ergebnis.durch.zone] = (l.durch[ergebnis.durch.zone] || 0) + ergebnis.durch.schaden;
    l.leben = l.max;
    if (!offen) {
      l.el = el('div', { class: `schaden-label ${krit ? 'krit' : ziel.team}` });
      this.hud.append(l.el);
      this.labels.push(l);
      while (this.labels.length > 8) this.labels.shift().el.remove();
    }
    const durch = Object.entries(l.durch).filter(([, v]) => v >= 0.5).map(([z, v]) => ` · −${Math.round(v)} ${ZONEN[z].name}`).join('');
    l.el.textContent = `${l.effekt ? `${l.effekt} ` : ''}−${Math.max(1, Math.round(l.summe + Object.values(l.durch).reduce((a, b) => a + b, 0)))}`;
  }

  labelsUpdate(dt) {
    if (!this.labels) return;
    const w = this.container.clientWidth, h = this.container.clientHeight;
    for (const l of this.labels) {
      l.leben -= dt;
      l.p.y += dt * 0.12;
      const v = l.p.clone().project(this.kamera);
      l.el.style.transform = `translate(${(v.x + 1) / 2 * w}px, ${(1 - v.y) / 2 * h}px) translate(-50%, -100%)`;
      l.el.style.opacity = String(Math.min(1, l.leben / 0.4));
    }
    this.labels = this.labels.filter((l) => (l.leben > 0 ? true : (l.el.remove(), false)));
  }

  // Angeschlagene Sektionen qualmen – je kaputter, desto mehr
  rauchUpdate(dt) {
    for (const f of this.feuer) {
      if (f.leben <= 0) continue;
      f.leben -= dt;
      const t = 1 - Math.max(0, f.leben) / f.max;
      f.m.scale.setScalar(f.ziel * (0.25 + 0.75 * (1 - (1 - t) ** 3)));
      f.m.material.opacity = 0.75 * (1 - t) ** 1.3;
      f.m.position.y += dt * 0.25;
      f.m.visible = f.leben > 0;
    }
    for (const r of this.rauch) {
      if (r.leben <= 0) continue;
      r.leben -= dt;
      r.m.position.addScaledVector(r.v, dt);
      const t = 1 - r.leben / r.max;
      r.m.scale.setScalar((0.012 + t * 0.05) * 3.4); // die Wolke ist am Rand durchsichtig, deshalb größer als die alte Kugel
      r.m.material.opacity = Math.min(0.9, (r.staerke ?? 0.45) * 1.8 * (1 - t));
      r.m.material.rotation += dt * 0.4;
      r.m.visible = r.leben > 0;
    }
    if (!this.laeuft || !this.bots) return;
    for (const b of this.bots) {
      // Brennender Akku: Glutfunken und schwarzer Qualm
      if (b.brennt()) {
        const p = b.weltPunkt(b.zonen.akku.mitte).add(new V(0, 0.03, 0));
        if (Math.random() < dt * 40) this.glut(p);
        if (Math.random() < dt * 14) this.qualm(p, '#1b1917', 0.45);
        this.blitze[1].position.copy(p);
        this.blitze[1].intensity = Math.max(this.blitze[1].intensity, 0.9 + Math.random() * 0.6);
      }
      // Kaputte Steuerung sprüht Funken
      const st = b.zonenAnteil('steuerung');
      if (st < 0.5 && st > 0 && Math.random() < dt * (0.5 - st) * 9) this.funkenSchauer(b.weltPunkt(b.zonen.steuerung.mitte).add(new V(0, 0.03, 0)), 4, 1.2);
      for (const z of Object.values(b.zonen)) {
        const a = Math.max(0, z.hp) / z.max;
        if (a >= 0.5 || Math.random() > dt * (a <= 0 ? 4 : (0.5 - a) * 14)) continue;
        const r = this.rauch.find((x) => x.leben <= 0);
        if (!r) return;
        r.m.position.copy(b.weltPunkt(z.mitte)).add(new V(0, 0.02, 0));
        r.m.material.color.set(a < 0.2 ? '#242221' : '#5f5c58');
        r.staerke = 0.45;
        r.v.set((Math.random() - 0.5) * 0.08, 0.25 + Math.random() * 0.15, (Math.random() - 0.5) * 0.08);
        r.max = r.leben = 1 + Math.random() * 0.8;
        r.m.visible = true;
      }
    }
  }

  // Feuerstrahl des Flammenwerfers
  flammen(von, richtung, reichweite) {
    for (let i = 0; i < 3; i++) {
      const f = this.funken.find((x) => x.leben <= 0);
      if (!f) return;
      f.m.position.copy(von);
      const tempo = reichweite / 0.17 * (0.7 + Math.random() * 0.5);
      f.v.copy(richtung).multiplyScalar(tempo).add(TMP.set((Math.random() - 0.5) * 0.9, 0.9 + Math.random() * 0.7, (Math.random() - 0.5) * 0.9));
      f.leben = 0.13 + Math.random() * 0.08;
      f.m.visible = true;
    }
    this.blitze[0].position.copy(von).addScaledVector(richtung, reichweite * 0.5).setY(0.12);
    this.blitze[0].intensity = Math.max(this.blitze[0].intensity, 1.2);
  }

  // Schuss der Bolzenkanone: Leuchtspur, Mündungsqualm, Einschlag
  schuss(von, bis, treffer, schuetze) {
    const weg = bis.clone().sub(von), l = weg.length();
    weg.normalize();
    for (let i = 0; i < 14; i++) {
      const f = this.funken.find((x) => x.leben <= 0);
      if (!f) break;
      f.m.position.copy(von).addScaledVector(weg, l * i / 14);
      f.v.copy(weg).multiplyScalar(5).add(TMP.set(0, 1.2, 0));
      f.leben = 0.1 + i * 0.006;
      f.m.visible = true;
    }
    for (let i = 0; i < 4; i++) this.qualm(von, '#8d8a85', 0.5);
    ton.schuss();
    if (treffer) this.funkenSchauer(bis, 24, 3.2);
    const blitz = this.blitze.reduce((a, b) => (a.intensity <= b.intensity ? a : b));
    blitz.position.copy(von).setY(0.12);
    blitz.intensity = 4;
    this.wackeln = Math.min(0.05, this.wackeln + 0.02);
    if (schuetze === this.spieler) this.rumble(140, 0.9, 0.5);
  }

  // Crusher packt zu: Funken, Stoßwelle, Lautwort, dumpfer Schlag
  griffEffekt(punkt, bot) {
    this.funkenSchauer(punkt, 18, 2);
    this.welle(punkt, 0.3);
    this.comic(punkt, WORTE.druck[Math.floor(Math.random() * WORTE.druck.length)], 0.9, true);
    this.wackeln = Math.min(0.05, this.wackeln + 0.02);
    ton.ramm(1.2);
    if (bot === this.spieler) this.rumble(200, 0.8, 0.6);
  }

  welle(punkt, groesse) {
    const w = this.wellen.reduce((a, b) => (a.leben <= b.leben ? a : b));
    w.m.position.set(punkt.x, 0.004, punkt.z);
    w.ziel = groesse;
    w.max = w.leben = 0.35 + groesse * 0.25;
    w.m.visible = true;
  }

  // Comic-Lautwort an der Trefferstelle: „KRACH!“, „ZACK!“ – überzeichnet wie im Heft
  comic(punkt, wort, stark = 1, immer = false) {
    const jetzt = performance.now();
    if (!immer && jetzt - (this.comicZeit || 0) < 450) return;
    this.comicZeit = jetzt;
    const v = punkt.clone().setY(punkt.y + 0.1).project(this.kamera);
    const w = this.container.clientWidth, h = this.container.clientHeight;
    const z = el('div', { class: 'comic', style: `left:${(v.x + 1) / 2 * w}px;top:${(1 - v.y) / 2 * h}px;--dreh:${Math.round((Math.random() - 0.5) * 24)}deg;--gross:${(0.8 + Math.min(1.4, stark) * 0.6).toFixed(2)}` }, el('span', {}, wort));
    this.hud.append(z);
    setTimeout(() => z.remove(), 750);
  }

  glut(p) {
    const f = this.funken.find((x) => x.leben <= 0);
    if (!f) return;
    f.m.position.copy(p).add(TMP.set((Math.random() - 0.5) * 0.04, 0, (Math.random() - 0.5) * 0.04));
    f.v.set((Math.random() - 0.5) * 0.5, 1.1 + Math.random() * 0.9, (Math.random() - 0.5) * 0.5);
    f.leben = 0.25 + Math.random() * 0.3;
    f.m.visible = true;
  }

  qualm(p, farbe, deckkraft = 0.4) {
    const r = this.rauch.find((x) => x.leben <= 0);
    if (!r) return;
    r.m.position.copy(p);
    r.m.material.color.set(farbe);
    r.staerke = deckkraft;
    r.v.set((Math.random() - 0.5) * 0.1, 0.3 + Math.random() * 0.2, (Math.random() - 0.5) * 0.1);
    r.max = r.leben = 1.2 + Math.random() * 0.8;
    r.m.visible = true;
  }

  // Splitter und Schrauben als Wolke; schub gibt allen eine gemeinsame Richtung mit
  splitter(punkt, anzahl, tempo = 2.4, schub = null, { gross = 1, farbe = null } = {}) {
    for (let i = 0; i < anzahl; i++) {
      const k = this.kleinteile.find((x) => x.leben <= 0) || this.kleinteile[Math.floor(Math.random() * this.kleinteile.length)];
      const g = (0.004 + Math.random() * 0.013) * gross;
      k.m.scale.set(g * (1 + Math.random() * 1.5), g * 0.5, g);
      k.m.material.color.copy(farbe && Math.random() < 0.7 ? farbe : GRAU).multiplyScalar(0.35 + Math.random() * 0.9);
      k.m.position.copy(punkt);
      k.v.set((Math.random() - 0.5) * tempo, (0.4 + Math.random()) * tempo, (Math.random() - 0.5) * tempo);
      if (schub) k.v.add(schub);
      k.w.set(Math.random() * 40, Math.random() * 40, Math.random() * 40);
      k.leben = 3 + Math.random() * 4;
      k.m.visible = true;
    }
  }

  brandfleck(punkt, g) {
    if (this.ueberGrube(punkt)) return; // über dem Loch gibt es keinen Boden für einen Brandfleck
    const f = this.flecken[this.fleckNr++ % this.flecken.length];
    f.scale.set(g * (0.8 + Math.random() * 0.5), g, 1);
    f.position.set(punkt.x, 0.001, punkt.z);
    f.rotation.z = Math.random() * Math.PI;
    f.material.opacity = 0.5 + Math.random() * 0.3;
    f.visible = true;
  }

  // Explosion: Feuerball, Funkenregen, Stichflammen, schwarzer Qualm, Splitter, Stoßwelle, Brandfleck
  explosion(punkt, g = 1) {
    const f = this.feuer.reduce((a, b) => (a.leben <= b.leben ? a : b));
    f.m.position.copy(punkt);
    f.ziel = 0.13 * g;
    f.max = f.leben = 0.12 + 0.05 * g;
    f.m.visible = true;
    this.funkenSchauer(punkt, Math.round(14 * g), 2.6 + g);
    for (let i = 0; i < 6 + 6 * g; i++) this.glut(punkt.clone().add(TMP.set((Math.random() - 0.5) * 0.1 * g, Math.random() * 0.05, (Math.random() - 0.5) * 0.1 * g)));
    for (let i = 0; i < 2 + 2 * g; i++) this.qualm(punkt.clone().add(new V((Math.random() - 0.5) * 0.08 * g, 0.03 + Math.random() * 0.06, (Math.random() - 0.5) * 0.08 * g)), Math.random() < 0.6 ? '#141211' : '#3a3633', 0.7);
    this.splitter(punkt, Math.round(5 + 5 * g), 1.8 + g);
    if (punkt.y < 0.5) { this.welle(punkt, 0.45 * g); this.brandfleck(punkt, 0.16 * g); }
    const blitz = this.blitze.reduce((a, b) => (a.intensity <= b.intensity ? a : b));
    blitz.position.copy(punkt).setY(punkt.y + 0.08);
    blitz.intensity = Math.max(blitz.intensity, 2 + 1.2 * g);
    this.wackeln = Math.max(this.wackeln, Math.min(0.14, 0.035 * g));
    const jetzt = performance.now();
    if (jetzt - (this.knallZeit || 0) > 110) {
      this.knallZeit = jetzt;
      ton.zerstoert();
      if (g >= 1) ton.ramm(1 + g);
      const h = this.kinoBox?.querySelector('.kino-hitze');
      if (h) { h.classList.remove('an'); void h.offsetWidth; h.classList.add('an'); }
    }
  }

  // Der Kommentator im unteren Balken
  spruch(text) {
    const z = this.kinoBox?.querySelector('.kino-spruch span');
    if (!z || !text) return;
    z.textContent = text.replaceAll('{g}', this.gegner.name).replaceAll('{n}', this.finisher?.zahl ?? '');
    z.classList.remove('neu'); void z.offsetWidth; z.classList.add('neu');
  }

  meldung(text, team) {
    if (!this.logBox) return;
    const z = el('div', { class: `log ${team}` }, text);
    this.logBox.prepend(z);
    while (this.logBox.children.length > 3) this.logBox.lastChild.remove();
    setTimeout(() => z.classList.add('alt'), 2500);
  }

  kameraUpdate(dt) {
    if (this.finisher?.laeuft && this.bots) return this.finisherKamera(dt);
    if (this.siegerShow && this.bots) return this.siegerKamera(dt);
    let mitte = new V(0, 0, 0.1);
    let abstand = 3.2;
    let mindestZoom = 0, imBild = true;
    if (this.bots && this.zeitlupe > 0 && this.zeitlupeFokus) {
      // Zeitlupe: dicht ran an den getroffenen Bot
      mitte = this.zeitlupeFokus.pose().pos;
      abstand = -0.2;
    } else if (this.bots && (this.bots.length > 2 || this.menschen?.length > 1)) {
      // Mehrspieler: alle, die noch kämpfen, im Bild halten – den eigenen Bot etwas stärker gewichtet
      const drin = this.bots.filter((b) => !b.raus);
      const liste = drin.length ? drin : this.bots;
      const pos = liste.map((b) => b.pose().pos);
      const gewicht = liste.map((b) => (b === this.spieler && this.menschen?.length < 2 ? 2 : 1));
      const g = gewicht.reduce((s, x) => s + x, 0);
      mitte = pos.reduce((m, p, i) => m.addScaledVector(p, gewicht[i] / g), new V());
      mitte.y = 0;
      mitte.x = clamp(mitte.x, -A, A);
      mitte.z = clamp(mitte.z, -A, A);
      const xs = pos.map((p) => p.x), zs = pos.map((p) => p.z);
      abstand = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) * 0.85 + Math.max(...pos.map((p) => p.y)) * 1.3;
      // Alle müssen sicher ins Bild – auch wer schräg gegenüber in der hinteren oder vorderen Ecke steht. Die Schräglage der
      // Kamera macht oben und unten enger als links und rechts, deshalb wird der Zoom über das echte Kamerabild bestimmt.
      mindestZoom = this.zoomFuerPunkte(mitte, pos);
      imBild = pos.every((p) => this.imBild(this.kamera, p, 0.95));
    } else if (this.bots) {
      const a = this.spieler.pose().pos, b = this.gegner.pose().pos;
      // Etwas näher am eigenen Bot als am Gegner, und ein Stück voraus in Fahrtrichtung
      const lv = this.spieler.body.linvel();
      mitte = a.clone().multiplyScalar(0.6).addScaledVector(b, 0.4).add(new V(lv.x, 0, lv.z).multiplyScalar(0.22));
      mitte.y = 0;
      mitte.x = Math.max(-A, Math.min(A, mitte.x));
      mitte.z = Math.max(-A, Math.min(A, mitte.z));
      abstand = Math.hypot(a.x - b.x, a.z - b.z) + Math.max(a.y, b.y) * 1.3; // wer hoch fliegt, bleibt im Bild
      // Leichter Finisher: Wohin der Gegner fliegt (Scheitel, Landeplatz – auch hinter der Bande), ist schon vorher im Bild
      if (this.leicht?.blick) {
        const pkt = [a, b, b.clone().setY(b.y + 0.3), ...this.leicht.blick];
        mitte = pkt.reduce((m, p) => m.add(p), new V()).divideScalar(pkt.length).setY(0);
        mindestZoom = this.zoomFuerPunkte(mitte, pkt);
        imBild = pkt.every((p) => this.imBild(this.kamera, p, 0.95));
      }
    }
    // Näher ran, wenn die Bots dicht beieinander sind
    const zoomZiel = Math.max(this.zeitlupe > 0 ? 0.42 : 0.8, Math.min(3.1 * A / A0, 0.68 + abstand * 0.82), mindestZoom);
    // An der vorderen Bande bleibt die Bildmitte zurück: Sonst füllt der dunkle Boden vor der Halle das halbe Bild. Der
    // Bot rutscht dabei ins untere Drittel und bleibt sicher drin – der Abstand wächst mit dem Zoom.
    if (this.bots?.length === 2 && !(this.zeitlupe > 0) && !mindestZoom) {
      const vorn = this.kameraSeite || 1, grenze = A - zoomZiel * 0.36;
      if (mitte.z * vorn > grenze) mitte.z = grenze * vorn;
    }
    // Schnell herauszoomen, wenn die Bots auseinanderfliegen – langsam wieder heran, damit das Bild ruhig bleibt.
    // Mit mehreren Bots noch schneller, und sofort, wenn schon jemand aus dem Bild ist.
    const tempo = this.zeitlupe > 0 ? 4 : zoomZiel > (this.zoom ?? zoomZiel) ? (!imBild ? 16 : mindestZoom ? 10 : 6) : 2;
    this.zoom = this.zoom === undefined ? zoomZiel : this.zoom + (zoomZiel - this.zoom) * Math.min(1, dt * tempo);
    this.kameraZiel.lerp(mitte.setY(0), Math.min(1, dt * (this.zeitlupe > 0 ? 5 : 8)));
    const zf = this.zoom * (this.formMal || 1);
    // kameraSeite −1: Gast einer CoMsole-Runde, dessen Bot auf der hinteren Seite startet – er schaut von dort (src/mitsehen.js)
    const seite = this.kameraSeite || 1;
    this.kamera.position.set(this.kameraZiel.x * 0.7, zf * (this.kippH || 0.95), this.kameraZiel.z + seite * zf * (this.kippZ || 1.05));
    if (this.wackeln > 0) {
      this.kamera.position.add(new V((Math.random() - 0.5), (Math.random() - 0.5), (Math.random() - 0.5)).multiplyScalar(this.wackeln));
      this.wackeln = Math.max(0, this.wackeln - dt * 0.15);
    }
    this.kamera.lookAt(this.kameraZiel.x, 0, this.kameraZiel.z - seite * zf * 0.12);
    if (this.intro && this.bots) this.introKamera();
  }

  // Freie Sicht nach jeder Kamera (Kampf, Einlauf, Sieger, Finisher, Grube): Hallenteile zwischen Kamera und Bots
  // verschwinden (src/sicht.js). Der Nebel wandert beim Herauszoomen mit – sonst wird bei vielen Bots in kleinen,
  // dunklen Hallen das ganze Bild Nebel. Bei der Einlauffahrt bleibt er, wie die Halle ihn vorsieht.
  freieSicht(dt) {
    // Holm und Streben der Bande vor der Kamera lägen als dicke Balken quer über den Bots, die Scheibe als
    // milchiger Schleier. Sockel und Eckpfosten bleiben: Daran sieht man weiterhin, wo die Arena aufhört.
    for (const b of this.baendeSicht || []) {
      const draussen = this.kamera.position[b.achse] * b.vorz > A + 0.05;
      b.mat.opacity = clamp(b.mat.opacity + (draussen ? -dt : dt) * 4, 0, 1);
      b.scheibe.material.opacity = b.deck * b.mat.opacity;
      b.rahmen.visible = b.scheibe.visible = b.mat.opacity > 0.02;
    }
    const ziele = this.sichtZiele ||= [];
    ziele.length = 0;
    for (const b of this.bots || []) {
      if (!b.body) continue;
      const p = b.pose().pos;
      if (Math.abs(p.x) < 40 && Math.abs(p.z) < 40 && p.y > -3) ziele.push(p.setY(Math.max(0, p.y) + 0.12)); // in der Grube: Kante
    }
    if (!ziele.length) ziele.push(new V(this.kameraZiel.x, 0.12, this.kameraZiel.z));
    this.sicht.update(this.kamera, ziele, dt);
    if (this.nebelBasis) {
      const weit = this.intro ? 0 : Math.max(0, this.kamera.position.distanceTo(TMP.set(this.kameraZiel.x, 0, this.kameraZiel.z)) - NEBEL_AB);
      this.szene.fog.near = this.nebelBasis[0] + weit;
      this.szene.fog.far = this.nebelBasis[1] + weit;
    }
  }

  // Kameraposition für Bildmitte und Zoom (wie in kameraUpdate)
  kameraSetzen(kam, mitte, zoom) {
    zoom *= this.formMal || 1;
    const seite = this.kameraSeite || 1;
    kam.position.set(mitte.x * 0.7, zoom * (this.kippH || 0.95), mitte.z + seite * zoom * (this.kippZ || 1.05));
    kam.lookAt(mitte.x, 0, mitte.z - seite * zoom * 0.12);
    kam.updateMatrixWorld();
  }

  // Liegt ein Punkt (Bot, etwas angehoben) im Bild? rand < 1 lässt Platz zum Bildrand und für die Anzeigen oben
  imBild(kam, p, rand = 0.82) {
    const v = TMP.set(p.x, Math.max(0, p.y) + 0.08, p.z).project(kam);
    return v.z < 1 && Math.abs(v.x) < rand && v.y < rand - 0.1 && v.y > 0.1 - rand; // oben Anzeigen, unten Untertitel
  }

  // Kleinster Zoom, bei dem alle Punkte im Bild liegen (Bisektion über eine Messkamera mit gleichem Blickwinkel)
  zoomFuerPunkte(mitte, punkte) {
    const kam = this.messKamera ||= this.kamera.clone();
    kam.fov = this.kamera.fov;
    kam.aspect = this.kamera.aspect;
    kam.updateProjectionMatrix();
    const passt = (z) => { this.kameraSetzen(kam, mitte, z); return punkte.every((p) => this.imBild(kam, p)); };
    let lo = 0.9, hi = 7 * A / A0;
    if (passt(lo)) return lo;
    if (!passt(hi)) return hi;
    for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (passt(m)) hi = m; else lo = m; }
    return hi;
  }

  // ---------- HUD ----------
  baueHud() {
    const wrap = this.container.parentElement;
    this.hud = el('div', { class: 'hud versteckt' });
    this.hudSeiten = ['spieler', 'gegner'].map((team) => {
      const teile = {
        name: el('b'), integ: el('div', { class: 'fuellung' }), integText: el('span', { class: 'hud-prozent' }),
        // Läuft dem Balken verzögert hinterher: Der helle Rest zeigt, was der letzte Treffer gekostet hat
        integNach: el('div', { class: 'fuellung nach' }),
        waffe: el('div', { class: 'fuellung waffe' }), waffeText: el('small', { class: 'hud-waffe' }),
        akku: el('div', { class: 'fuellung dampf' }), status: el('div', { class: 'hud-status' }),
        // Platzhalter: hier zeichnet der Renderer das 3D-Schadensmodell direkt ins Bild
        modell: el('div', { class: 'hud-modell' }),
        comboZahl: el('b'), comboText: el('span'), comboBonus: el('small'), comboRest: el('i'),
      };
      teile.combo = el('div', { class: 'hud-combo versteckt' }, teile.comboZahl, el('div', {}, teile.comboText, teile.comboBonus), el('div', { class: 'combo-rest' }, teile.comboRest));
      teile.box = el('div', { class: `hud-bot ${team}` },
        teile.modell,
        el('div', { class: 'hud-werte' },
          el('div', { class: 'hud-kopf' }, teile.name, teile.integText),
          el('div', { class: 'balken haupt', title: 'Integrität' }, teile.integNach, teile.integ),
          el('div', { class: 'hud-neben' },
            el('div', { class: 'hud-mess', title: 'Waffe' }, icon('waffe', 13), el('div', { class: 'balken duenn' }, teile.waffe)),
            el('div', { class: 'hud-mess', title: 'Akkuladung' }, icon('energie', 13), el('div', { class: 'balken duenn' }, teile.akku))),
          teile.waffeText, teile.status),
        teile.combo);
      return teile;
    });
    this.zeitBox = el('div', { class: 'hud-zeit' });
    this.fpBox = el('div', { class: 'hud-fp versteckt', title: 'Multiplikator für zerstörte Hausbots' });
    this.pauseKnopf = el('button', { class: 'hud-pause', title: `Menü (${tastenName('pause')})`, 'aria-label': 'Menü', onclick: () => this.aktion('pause') }, icon('menue', 18));
    // Belegung des Controllers, eingeblendet während des Countdowns
    this.padHilfe = el('div', { class: 'pad-hilfe versteckt' });
    // Bauchbinde während der Kamerafahrt: Liga, Stufe, wer gegen wen
    this.introBox = el('div', { class: 'intro-titel versteckt' });
    this.finisherBox = el('div', { class: 'finisher versteckt' });
    this.kinoBox = el('div', { class: 'kino versteckt' });
    this.ladeBox = el('div', { class: 'lade-anzeigen' });
    const replay = this.replayHud();
    this.pauseTitel = el('h2', {}, 'Pause');
    this.pauseSteuerKnopf = el('button', { class: 'ghost klein', title: 'Belegung von Tastatur und Controller ansehen und ändern', onclick: () => this.pauseAnsicht(true) }, icon('controller', 14), 'Steuerung');
    this.pauseHaupt = el('div', { class: 'pause-haupt' },
      el('div', { class: 'knopfreihe' },
        el('button', { class: 'primaer', onclick: () => this.aktion('pause') }, icon('start', 16), 'Weiter'),
        replay.knopf,
        el('button', { class: 'ghost', onclick: () => { this.pause = false; this.aktion('aufgeben'); } }, icon('flagge', 16), 'Aufgeben')),
      // Spielmenü: denselben Kampf von vorn oder raus ins Hauptmenü (in der CoMsole-Runde: in die Lobby), ohne Wertung
      el('div', { class: 'knopfreihe' },
        this.pauseNeuKnopf = el('button', { class: 'ghost', onclick: () => this.pauseMenuePunkt('neu') }, icon('nochmal', 16), el('span', {}, 'Neu beginnen')),
        this.pauseRausKnopf = el('button', { class: 'ghost', onclick: () => this.pauseMenuePunkt('raus') }, icon('menue', 16), el('span', {}, 'Hauptmenü'))),
      el('div', { class: 'knopfreihe klein' },
        this.pauseSteuerKnopf,
        this.grafikKnopf = el('button', { class: 'ghost klein', title: 'Bildqualität umschalten. Auto fängt hoch an und geht von selbst herunter, wenn der Rechner ruckelt. Hoch: mit Schattierung in Fugen und unter den Bots. Mittel: ohne diese Schattierung. Einfach: ohne Kino-Look und Lichtkegel.', onclick: () => { this.grafik.weiter(); this.grafikKnopfBild(); } })),
      replay.info);
    this.pauseTafel = steuerTafel(this, { zurueck: () => this.pauseAnsicht(false) });
    this.pauseTafel.classList.add('versteckt');
    this.pauseBox = el('div', { class: 'pause-menue versteckt' }, this.pauseTitel, this.pauseHaupt, this.pauseTafel);
    this.grafikKnopfBild = () => { this.grafikKnopf.textContent = `Grafik: ${this.grafik.name}`; };
    this.grafikKnopfBild();
    this.mitteBox = el('div', { class: 'hud-mitte' });
    this.logBox = el('div', { class: 'hud-log' });
    this.modusBox = el('div', { class: 'hud-modus' });
    // Mehrspieler: alle Teilnehmer mit Teamfarbe und Zustand
    this.teilnehmerBox = el('div', { class: 'hud-teilnehmer versteckt' });
    this.teleBox = el('pre', { class: 'hud-tele versteckt' });
    this.hud.append(el('div', { class: 'hud-oben' }, this.hudSeiten[0].box, el('div', { class: 'hud-mitte-oben' }, this.zeitBox, this.fpBox, this.pauseKnopf), this.hudSeiten[1].box), this.mitteBox, this.teilnehmerBox, this.logBox, this.modusBox, this.teleBox, this.pauseBox, this.padHilfe, this.introBox, this.finisherBox, replay.box);
    this.rauschRand = el('div', { class: 'rausch-rand' });
    this.hud.prepend(this.rauschRand);
    this.hud.append(this.kinoBox, this.ladeBox);
    // Untertitel des Live-Kommentars
    kommentar.box = el('div', { class: 'hud-kommentar' }, el('b', {}, MODERATOR.name), el('p'));
    this.hud.append(kommentar.box);
    this.setupBox = el('div', { class: 'overlay' });
    this.ergebnisBox = el('div', { class: 'overlay versteckt' });
    wrap.append(this.hud, this.setupBox, this.ergebnisBox);
  }

  hudNamen() {
    const zwei = this.menschen?.length > 1;
    const wer = (b) => (b === this.spieler && b.mensch != null && !zwei && !this.mitZuschauer ? ' (du)' : b.mensch != null ? ` (Spieler ${b.mensch + 1})` : '');
    this.hudSeiten[0].name.textContent = `${this.spieler.name}${wer(this.spieler)}`;
    this.hudSeiten[1].name.textContent = `${this.gegner.name}${wer(this.gegner)}`;
    // Im Mehrspieler trägt das Feld die Teamfarbe des Gegners, den man gerade im Blick hat
    const farbe = this.bots.length > 2 || zwei ? TEAM_FARBEN[this.gegner.teamNr] : '';
    this.hudSeiten[1].box.style.setProperty('--team', farbe || 'var(--rot)');
    this.hudSeiten[0].box.style.setProperty('--team', this.bots.length > 2 ? TEAM_FARBEN[this.spieler.teamNr] : 'var(--blau)');
  }

  baueTeilnehmer() {
    const box = this.teilnehmerBox;
    box.classList.toggle('versteckt', this.bots.length <= 2);
    box.replaceChildren();
    this.teilnehmerZeilen = this.bots.map((b) => {
      const z = { bot: b, balken: el('i'), name: el('span', {}, b.name), status: el('small') };
      z.box = el('div', { class: `tn ${b === this.spieler ? 'ich' : ''}`, style: `--team:${TEAM_FARBEN[b.teamNr]}` },
        el('b', { class: 'tn-punkt' }), z.name, el('span', { class: 'tn-balken' }, z.balken), z.status);
      if (b.mensch !== null) z.name.textContent = `${b.name} · ${b === this.spieler && this.menschen.length < 2 && !this.mitZuschauer ? 'du' : `S${b.mensch + 1}`}`;
      box.append(z.box);
      return z;
    });
  }

  teilnehmerUpdate() {
    if (this.bots.length <= 2 || !this.teilnehmerZeilen) return;
    for (const z of this.teilnehmerZeilen) {
      const b = z.bot, heil = b.integritaet();
      z.balken.style.width = `${Math.round(heil * 100)}%`;
      z.box.classList.toggle('raus', !!b.raus);
      z.box.classList.toggle('fokus', b === this.gegner);
      z.status.textContent = b.raus ? 'RAUS' : `${Math.round(heil * 100)} %`;
    }
  }

  hudUpdate() {
    for (const [i, b] of [this.spieler, this.gegner].entries()) {
      const h = this.hudSeiten[i];
      const integ = b.integritaet();
      h.integ.style.width = `${integ * 100}%`;
      h.integNach.style.width = `${integ * 100}%`;
      h.integText.textContent = `${Math.round(integ * 100)}`;
      h.box.classList.toggle('knapp', integ <= 0.5 && integ > 0.25);
      h.box.classList.toggle('kritisch', integ <= 0.25);
      // Spürbarer Treffer: Der Kasten zuckt kurz. bot merken – im Mehrspieler wechselt der angezeigte Gegner
      if (h.bot === b && integ < h.integAlt - 0.012 && performance.now() - (h.zuckZeit || 0) > 260) {
        h.zuckZeit = performance.now();
        h.box.classList.remove('zuckt'); void h.box.offsetWidth; h.box.classList.add('zuckt');
      }
      h.bot = b; h.integAlt = integ;
      const texte = [];
      let anteil = 0;
      for (const W of b.waffen) {
        const name = W.typ === 'saege' ? 'Säge' : 'Rotor';
        if (W.rt.alive && b.zonen[W.zone].hp > 0) {
          if (!W.heck || !b.waffe) anteil = W.omega / W.omegaFrei;
          texte.push(`${W.heck ? `Heck-${name.toLowerCase()}` : name} ${fmt(W.omega * 60 / (2 * Math.PI))} U/min`);
        } else texte.push(`${W.heck ? 'Heckwaffe' : name} zerstört`);
      }
      if (b.sonder) {
        const S = b.sonder, name = { ramme: 'Rammsporn', flamme: 'Flammenwerfer', kanone: 'Kanone' }[S.typ];
        const bereit = b.sonderBereit();
        texte.push(`${name} ${b.zonen.waffe.hp <= 0 ? 'zerstört' : !bereit ? 'aus' : S.typ === 'kanone' ? (S.abkuehlen > 0 ? 'lädt' : 'bereit') : S.aktiv ? 'feuert' : 'bereit'}`);
        anteil = !bereit ? 0 : S.typ === 'kanone' ? 1 - S.abkuehlen / (S.ladezeit || 1.75) : S.aktiv ? 1 : 0.7;
      }
      if (b.arm) {
        const A = b.arm;
        if (!A.rt.alive) texte.push(`${A.rt.part.form === 'klemme' ? 'Klemme' : FORMEN[A.rt.part.form].name} zerstört`);
        else {
          const name = FORMEN[A.rt.part.form].name.split(' ')[0];
          const zustand = !b.armBereit() ? (A.pneumatik && A.gas <= 0 ? 'Gas leer' : 'ohne Strom') : A.aktiv ? 'aktiv' : A.abkuehlen > 0 ? 'lädt' : 'bereit';
          texte.push(`${name} ${zustand}${Number.isFinite(A.gas) ? ` · ${Math.max(0, Math.floor(A.gas))} Schuss` : ''}`);
          if (!b.waffe) anteil = A.aktiv ? 1 : A.abkuehlen > 0 ? 0.3 : 0.7;
        }
      }
      h.waffe.style.width = `${anteil * 100}%`;
      h.waffeText.textContent = texte.join(' · ') || '';
      h.akku.style.width = `${b.akkuJ / Math.max(b.akkuMaxJ, 1) * 100}%`;
      if (!h.zonenZeit || performance.now() - h.zonenZeit > 150) {
        h.zonenZeit = performance.now();
        this.modellUpdate(i);
        // Was gerade kaputt ist, als Icons
        const zeichen = { 'Akku brennt': 'akku', 'Steuerung setzt aus': 'steuerung', 'Waffe blockiert': 'blockiert', 'Akku überlastet': 'energie', Schleicht: 'stabilitaet', 'Sägeblatt glüht': 'flamme' };
        const status = b.statusTexte();
        const schluessel = status.join('|');
        if (schluessel !== h.statusAlt) {
          h.statusAlt = schluessel;
          h.status.replaceChildren(...status.slice(0, 4).map((t) => el('span', { class: 'status-chip', title: t }, icon(zeichen[t] || (t.startsWith('Rad') ? 'rad' : t.startsWith('Sprint') ? 'tempo' : 'lose'), 13), t.replace('Steuerung setzt aus', 'Aussetzer').replace('Waffe blockiert', 'blockiert').replace('Akku brennt', 'Brand').replace('Akku überlastet', 'Überlast'))));
        }
      }
    }
    if (!this.teilnehmerZeit || performance.now() - this.teilnehmerZeit > 200) { this.teilnehmerZeit = performance.now(); this.teilnehmerUpdate(); }
    const rest = Math.max(0, (this.kampfZeit || KAMPFZEIT) - this.zeit);
    this.zeitBox.textContent = `${Math.floor(rest / 60)}:${String(Math.floor(rest % 60)).padStart(2, '0')}`;
    let mitte = '';
    if (this.intro) mitte = '';
    else if (this.countdown > 0) mitte = Math.ceil(this.countdown);
    else if (this.pause) mitte = '';
    else if (this.zeit < 0.7) mitte = 'KAMPF!';
    else {
      const drin = this.bots.filter((b) => !b.raus);
      const still = drin.find((b) => b.immobil > 1);
      const fest = drin.find((b) => b.festZeit > 1.5), klemmt = drin.find((b) => b.pinZeit > 1.5);
      if (fest) mitte = `${fest.name} steckt fest – Befreiung in ${Math.ceil(FREI_ZEIT - fest.festZeit)}`;
      else if (klemmt) mitte = `${klemmt.name} klemmt ein – lösen in ${Math.ceil(KLEMM_ZEIT - klemmt.pinZeit)}`;
      else if (still) {
        const grund = still.zustand.diagnose ? URSACHEN[still.zustand.diagnose.code].titel : 'bewegt sich nicht';
        mitte = `${still.name}: ${grund} … ${Math.ceil(KO_ZEIT - still.immobil)}`;
      }
    }
    mitte = String(mitte);
    this.pauseBox.classList.toggle('versteckt', !this.pause);
    // Finisher-Hinweis: anbieten, sobald der Gegner fahrunfähig ist; nach dem Bestätigen „scharf“
    const fAlter = this.finisherAlter();
    const fText = this.finisher?.laeuft ? '' : this.finisher?.scharf ? 'KINO-FINISH SCHARF – fahr ihn an!'
      : fAlter >= FINISHER_BEREIT ? (this.eingabe === 'touch' ? 'KINO-FINISH' : `KINO-FINISH – ${this.eingabe === 'pad' ? '△ · ○ weg' : 'Enter · ⌫ weg'}`)
      : fAlter >= FINISHER_ZEIGEN ? `KINO-FINISH in ${Math.max(1, Math.ceil(FINISHER_BEREIT - fAlter))}` : '';
    if (fText !== this.finisherAlt) {
      this.finisherAlt = fText;
      this.finisherBox.textContent = fText;
      this.finisherBox.classList.toggle('versteckt', !fText);
      this.finisherBox.classList.toggle('scharf', !!this.finisher?.scharf);
      this.finisherBox.classList.toggle('wartet', fText.startsWith('KINO-FINISH in'));
    }
    const zeigeHilfe = this.pad.verbunden && !this.padFremd(this.pad) && !this.intro && (this.countdown > 0 || this.pause) && !this.pauseSteuerung;
    if (zeigeHilfe && this.padHilfe.classList.contains('versteckt')) {
      const zeile = (taste, text) => el('div', {}, el('kbd', {}, taste), el('span', {}, text));
      const richtung = this.app.spiel.stick !== 'rc';
      this.padHilfe.replaceChildren(...[
        zeile('L-Stick', richtung ? 'dorthin zeigen, wo der Bot hin soll' : 'vor/zurück = Gas · links/rechts = lenken'),
        zeile('R2 / L2', 'Gas / rückwärts'),
        zeile(padKnopfName('waffe'), this.spieler.arm ? 'Waffe auslösen' : this.spieler.sonder?.typ === 'kanone' ? 'schießen' : 'Rotor an/aus (nur Modus Manuell)'),
        zeile(`${padKnopfName('sprint')} / ${padKnopfName('schleich')}`, 'Sprint (begrenzt) / Schleichen'),
        zeile(padKnopfName('modus'), `Waffenmodus (jetzt: ${MODI[this.modus]})`),
        this.spieler.aufrichter.stufe ? zeile(padKnopfName('auf'), 'aufrichten') : null,
        zeile(padKnopfName('replay'), 'Replay speichern (letzte 60 s)'),
        zeile(padKnopfName('pause'), 'Pause')].filter(Boolean));
    }
    this.padHilfe.classList.toggle('versteckt', !zeigeHilfe);
    if (mitte !== this.mitteAlt) {
      this.mitteAlt = mitte;
      if (this.countdown > 0) ton.zaehlen(false);
      else if (this.mitteWarCountdown) { ton.zaehlen(true); this.jubel = 1; }
      this.mitteWarCountdown = this.countdown > 0;
      this.mitteBox.textContent = mitte;
      // Countdown-Zahlen und „KAMPF!“ stehen groß im Bild und springen kurz auf
      const gross = this.countdown > 0 || mitte === 'KAMPF!';
      this.mitteBox.classList.toggle('zaehlt', gross && !!mitte);
      this.mitteBox.classList.remove('pop');
      if (gross && mitte) { void this.mitteBox.offsetWidth; this.mitteBox.classList.add('pop'); }
    }
    const pad = this.eingabe === 'pad';
    const auf = this.spieler.aufrichter.stufe ? ` · ${pad ? '○' : 'R'} aufrichten` : '';
    const hilfe = this.eingabe === 'touch' || this.mitZuschauer ? ''
      // Gast einer CoMsole-Runde: Seine Tasten gehen über runde.js als Controller an den Gastgeber
      : this.puppe ? 'WASD fahren · Leertaste Waffe · R aufrichten · Umschalt Boost · C langsam · Enter Pause'
      : pad
      ? `△ Modus · ${this.spieler.arm ? '✕ Gelenkwaffe · □ Rotor' : '✕ Rotor an/aus'}${auf} · Options Pause`
      : `Q Modus · ${this.spieler.arm ? 'Leertaste Gelenkwaffe · E Rotor' : 'Leertaste Rotor an/aus'}${auf} · T Telemetrie`;
    const rotor = this.modus === 'manuell' && this.spieler.waffe ? ` (Rotor ${this.waffeAn ? 'AN' : 'aus'})` : '';
    const assi = this.spieler.wk?.assistent ? `Assistent ${['', 'I', 'II', 'III'][this.spieler.wk.assistent]}${this.assistAktiv ? `: ${this.assistAktiv}` : ''}` : '';
    const modusText = `${this.modus}|${rotor}|${hilfe}|${assi}`;
    if (modusText !== this.modusAlt) {
      this.modusAlt = modusText;
      this.modusBox.replaceChildren(...[el('span', { title: 'Waffenmodus' }, icon('waffe', 14), el('b', {}, MODI[this.modus]), rotor), assi ? el('span', { class: 'hud-assi' }, assi) : null, el('small', {}, hilfe)].filter(Boolean));
    }
    this.teleBox.classList.toggle('versteckt', !this.telemetrie);
    if (this.telemetrie) {
      const b = this.spieler;
      const lv = b.body.linvel();
      const oben = new V(0, 1, 0).applyQuaternion(b.pose().quat);
      this.teleBox.textContent = [
        `Tempo        ${fmt(Math.hypot(lv.x, lv.z) * 3.6, 1)} km/h`,
        `Räder Boden  ${b.raeder.filter((r) => r.kontakt).length} / ${b.raeder.filter((r) => r.rt.alive).length}`,
        `Lage         ${oben.y < 0 ? 'kopfüber' : 'normal'} (${fmt(Math.acos(Math.max(-1, Math.min(1, oben.y))) * 57.3)}°)`,
        `Masse        ${fmt(b.masse * 1000)} g`,
        b.waffe ? `Rotor        ${fmt(b.waffe.omega * 60 / (2 * Math.PI))} U/min, ${fmt(b.waffenEnergie())} J` : 'Rotor        –',
        b.arm?.rt.alive ? `Gelenk       ${fmt(b.arm.winkel * 57.3)}°, ${fmt(b.arm.omega || 0, 1)} rad/s, ${fmt(Math.abs(b.arm.moment || 0), 2)} Nm` : 'Gelenk       –',
        `Akku         ${fmt(b.akkuJ / 3600, 2)} Wh`,
        `Treffer      ${b.statistik.treffer}, max. ${fmt(b.statistik.maxTreffer)} J`,
      ].join('\n');
    }
  }

  // Stand beider Bots für den Prüfbericht. Wird im Moment des K.o. festgehalten – nach einem Finisher wäre vom Gegner nichts mehr übrig.
  berichtDaten(e) {
    const ee = { ...e, zeit: this.zeit };
    const bot = (b, g) => ({
      name: b.name, bp: b.bp, heil: b.integritaet(),
      zonen: Object.fromEntries(ZONEN_IDS.filter((z) => b.zonen[z]).map((z) => [z, { anteil: Math.max(0, b.zonenAnteil(z)), tot: b.zonen[z].hp <= 0, treffer: b.zonen[z].treffer || 0, stufe: b.zonenInfo.panzer[z] || 0 }])),
      tot: new Set(b.teile.filter((t) => !t.alive).map((t) => t.part.id)),
      verloren: [...new Set(b.statistik.verloren)],
      st: { ...b.statistik },
      a: schadensanalyse(b, g, ee),
    });
    return { e: ee, sp: bot(this.spieler, this.gegner), ge: bot(this.gegner, this.spieler) };
  }

  zeigeErgebnis(e) {
    if (this.kampf?.art === 'tutorial') return this.app.tutorial.kampfEnde(this, e);
    const sieg = (e.siegerTeam ?? e.sieger?.teamNr) === this.spieler.teamNr;
    const frei = this.kampf?.art === 'frei';
    this.hud.classList.add('versteckt');
    const box = this.ergebnisBox;
    box.innerHTML = '';
    box.classList.remove('versteckt');
    const sp = this.spieler, ge = this.gegner;
    e.zeit = this.zeit;
    // Befund vom Moment des K.o.; ohne Finisher der Stand jetzt
    const B = (sieg && this.erstBericht) || this.berichtDaten(e);
    this.erstBericht = null;
    const tipps = this.auswertung(B.e, sieg, B.sp.a);
    const stufe = this.kampf?.art === 'leiter' ? this.kampf.stufe : this.gegnerDaten.stufe;
    const erst = sieg ? this.erstErgebnis : null;
    const turnier = this.kampf?.art === 'turnier';
    const lohn = frei ? { fp: 0, frei: true, quests: [] } : turnier ? this.turnierKampfEnde(sieg, sp.integritaet() - ge.integritaet(), { art: erst?.art ?? e.art, grund: erst?.grund ?? e.grund }) : this.app.kampfBeendet(stufe, sieg, this.hausMal(), {
      zeit: erst?.zeit ?? e.zeit, ko: sieg && (erst?.art ?? e.art) !== 'Jury', finisher: e.art === 'Finisher', ballern: e.art === 'Finisher' && !!e.ballern, grube: sieg && /Grube/.test(erst?.grund ?? e.grund ?? ''),
      krits: sp.statistik.krits || 0, heil: sp.integritaet(), waffe: sp.zonenInfo.profil.waffe?.typ || 'keine', heck: !!sp.zonenInfo.profil.heck,
      hausbots: this.hausBesiegt || 0, arena: this.arenaId, boss: !!this.gegnerDaten.boss,
      story: this.kampf?.story ? { ereignis: this.kampf.story.ereignis, haerte: this.kampf.story.haerte, kuer: this.kampf.story.kuer, rivale: this.kampf.story.rivale } : null,
    });
    this.erstErgebnis = null;
    const sp2 = this.app.spiel;
    const neuFreigeschaltet = !turnier && !frei && sieg && !lohn.wiederholung;
    const uhr = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    const pz = (v) => `${Math.round(v * 100)} %`;

    const verlierer = sieg ? B.ge : B.sp;
    // Ein Bot: Bild in seinen echten Farben (verlorene Teile als roter Umriss), darunter die Sektionen als Tabelle
    const botSpalte = (d, pos, drehung) => {
      const zeilen = Object.entries(d.zonen).map(([z, v]) => el('tr', { class: v.tot ? 'tot' : v.anteil < 0.34 ? 'kritisch' : v.anteil < 0.67 ? 'knapp' : '' },
        el('td', {}, ZONEN[z].name),
        el('td', { class: 'b-pips', title: `Panzerstufe ${v.stufe}` }, ...[1, 2, 3].map((i) => el('i', { class: i <= v.stufe ? 'an' : '' }))),
        el('td', { class: 'b-balken' }, el('span', {}, el('i', { style: `width:${Math.round(v.anteil * 100)}%` }))),
        el('td', { class: 'b-zahl' }, v.tot ? 'zerstört' : pz(v.anteil)),
        el('td', { class: 'b-treffer', title: 'Treffer auf diese Sektion' }, v.treffer ? `${v.treffer}×` : '–')));
      const hin = Object.values(d.zonen).filter((v) => v.tot).length;
      return el('div', { class: `b-bot seite-${pos.toLowerCase()}${d.heil <= 0 || d === verlierer ? ' raus' : ''}` },
        el('h5', {}, el('span', { class: 'b-pos' }, pos), d.name, el('b', { class: d.heil < 0.34 ? 'kritisch' : '' }, pz(d.heil))),
        el('div', { class: 'b-zeichnung' },
          modellBild(d.bp, this.app.kat, { geist: (id) => d.tot.has(id), groesse: 1.3, drehung, breite: 380, hoehe: 250 }),
          el('small', {}, hin ? `${hin} Sektion${hin > 1 ? 'en' : ''} zerstört` : 'keine Sektion zerstört')),
        // Den Zustand je Sektion zeigt die Tabelle auf Wunsch
        el('details', { class: 'b-falte' }, el('summary', {}, 'Sektionen', d.verloren.length ? el('small', {}, `${d.verloren.length} Teil${d.verloren.length > 1 ? 'e' : ''} abgerissen`) : null),
          el('table', { class: 'b-zonen' }, el('tbody', {}, ...zeilen)),
          d.verloren.length ? el('p', { class: 'b-verloren' }, el('b', {}, 'Abgerissen: '), d.verloren.slice(0, 8).join(', '), d.verloren.length > 8 ? ` und ${d.verloren.length - 8} weitere` : '') : null));
    };

    // Messwerte: beide Bots gegenübergestellt, Balken wachsen von der Mitte nach außen
    const werte = [
      ['Unversehrt', B.sp.heil * 100, B.ge.heil * 100, (v) => `${Math.round(v)} %`],
      ['Treffer gelandet', B.sp.st.treffer, B.ge.st.treffer],
      ['davon kritisch', B.sp.st.krits || 0, B.ge.st.krits || 0],
      ['Glückstreffer', B.sp.st.superKrits || 0, B.ge.st.superKrits || 0],
      ['Schaden ausgeteilt', B.sp.st.schadenAusgeteilt, B.ge.st.schadenAusgeteilt, (v) => fmt(v)],
      ['Stärkster Treffer', B.sp.st.maxTreffer, B.ge.st.maxTreffer, (v) => `${fmt(v)} J`],
      ['Abpraller an der Panzerung', B.sp.st.abpraller || 0, B.ge.st.abpraller || 0],
      ['Rückschläge der eigenen Waffe', B.sp.st.rueckschlaege || 0, B.ge.st.rueckschlaege || 0],
      ...(e.art === 'Jury' && e.punkte ? [['Jury: Schaden', e.punkte[0].schaden, e.punkte[1].schaden], ['Jury: Aggression', e.punkte[0].aggression, e.punkte[1].aggression], ['Jury: Kontrolle', e.punkte[0].kontrolle, e.punkte[1].kontrolle]] : []),
    ];
    const messwerte = el('div', { class: 'b-mess' },
      el('h5', {}, 'Messwerte'),
      // Zeilen, in denen bei beiden nichts steht, sagen nichts – weg damit
      ...werte.filter(([, a, b]) => a > 0 || b > 0).map(([name, a, b, f = (v) => `${Math.round(v)}`]) => {
        const max = Math.max(a, b, 0.0001);
        return el('div', { class: 'b-wert' },
          el('b', { class: a > b ? 'vorn' : '' }, f(a)),
          el('span', { class: 'b-links' }, el('i', { style: `width:${Math.round(a / max * 100)}%` })),
          el('small', {}, name),
          el('span', { class: 'b-rechts' }, el('i', { style: `width:${Math.round(b / max * 100)}%` })),
          el('b', { class: b > a ? 'vorn' : '' }, f(b)));
      }),
      el('div', { class: 'b-richtungen' },
        el('figure', {}, this.richtungsBild(B.sp.a.anteile), el('figcaption', {}, 'Hier wurdest du getroffen')),
        el('figure', {}, this.richtungsBild(B.ge.a.anteile), el('figcaption', {}, 'Hier hast du getroffen'))));

    // Befund: warum der Verlierer ausfiel, und was davor passiert ist
    const verl = sieg ? B.ge : B.sp;
    const ursache = verl.a.ursache;
    const verlauf = verl.a.zeitleiste.filter((z) => z.wichtig).slice(-7);
    // Befund: was davor passiert ist (die Ursache selbst steht schon oben im Urteil)
    const befund = el('details', { class: 'b-befund b-falte' },
      el('summary', {}, 'Befund', verlauf.length ? el('small', {}, `${verlauf.length} Ereignis${verlauf.length > 1 ? 'se' : ''}`) : null),
      !sieg && ursache?.text ? el('p', { class: 'b-text' }, ursache.text) : null,
      verlauf.length ? el('ol', { class: 'b-verlauf' }, ...verlauf.map((z) => el('li', {}, el('span', {}, z.zeit), z.text))) : el('p', { class: 'b-text' }, 'Keine schweren Treffer protokolliert.'));

    // Empfehlungen: Tipps aus dem Kampf, ergänzt um die Schwachstellen des eigenen Bots
    const rat = [...tipps.map((t) => ({ text: t })), ...B.sp.a.empfehlungen.filter((r) => r.titel !== 'Gut gebaut' || !tipps.length)].slice(0, 6);
    const empfehlung = el('details', { class: 'b-rat b-falte' },
      el('summary', {}, sieg ? 'Empfehlungen' : 'So klappt es beim nächsten Mal', rat.length ? el('small', {}, `${rat.length}`) : null),
      el('ol', {}, ...rat.map((r) => el('li', {}, r.titel ? el('b', {}, `${r.titel}. `) : null, r.text))));

    // Urteil: in einem Blick, wer gewonnen hat, warum, und was es gebracht hat
    const satz = e.art === 'Jury' ? `Jury-Entscheidung für ${e.sieger.name} · ${e.grund.replace('Jury-Entscheidung ', '')}`
      : `${verl.name}: ${ursache?.titel || 'außer Gefecht'} nach ${uhr(B.e.zeit)} min${e.art === 'Finisher' ? (e.leicht ? ' · danach Finish' : ' · danach Kino-Finish') : ''}`;
    const urteil = el('div', { class: `b-urteil ${sieg ? 'sieg' : 'niederlage'}` },
      el('h2', { class: sieg ? 'sieg' : 'niederlage' }, icon(lohn.turnier?.helm ? 'helm' : sieg ? 'pokal' : 'lose', 28), lohn.turnier?.helm ? 'Turniersieg' : this.gegnerDaten?.mensch ? `${(sieg ? this.spieler : this.gegner).name} gewinnt` : sieg ? (this.gegnerDaten.boss ? 'Boss besiegt' : 'Sieg') : 'Niederlage'),
      el('div', { class: 'b-urteil-text' },
        el('p', { class: 'b-satz' }, satz),
        el('dl', { class: 'b-meta' },
          ...[turnier ? ['Turnier', lohn.turnier.titel] : frei ? ['Arena-Duell', `Stufe ${stufe}`] : ['Stufe', `${stufe}`], ['Arena', ARENEN[this.arenaId].name], ['Dauer', `${uhr(B.e.zeit)} min`], ['Ende durch', e.art === 'Finisher' ? `Finisher „${this.finisherAlt?.name || e.grund.match(/„(.+?)“/)?.[1] || ''}“` : e.art]].map(([k, v]) => el('div', {}, el('dt', {}, k), el('dd', {}, v))))),
      el('div', { class: 'b-lohn' },
        frei ? el('span', { class: 'chip-info', title: 'Im Arenamodus gibt es keine Forschungspunkte – nur den Spaß' }, icon('arena', 14), 'Freies Duell') : el('span', { class: 'b-lohn-fp', title: `Kontostand ${sp2.fp} FP${lohn.wiederholung ? ' · Wiederholung (60 %)' : ''}` }, icon('fp', 20), el('b', {}, `+${lohn.fp}`), el('small', {}, lohn.wiederholung ? 'FP · Wdh.' : 'FP')),
        !frei && lohn.mal > 1 ? el('span', { class: 'chip-info schwach', title: 'Multiplikator für zerstörte Hausbots' }, icon('hausbots', 14), `Hausbots ×${lohn.mal}`) : null,
        neuFreigeschaltet ? el('span', { class: 'chip-info frei' }, icon('haken', 14), `Stufe ${sp2.stufe} frei`) : null));

    const zurForschung = el('button', { class: 'ghost', onclick: () => this.app.zeigeTab('forschung') }, icon('forschung', 16), 'Forschung', el('small', { class: 'knopf-zahl' }, `${sp2.fp} FP`));
    box.append(el('div', { class: 'setup ergebnis bericht' },
      urteil,
      lohn.turnier ? this.turnierMeldung(lohn.turnier) : null,
      lohn.story || this.kampf?.story ? this.storyMeldung(lohn, sieg) : null,
      lohn.quests?.length ? el('div', { class: 'quest-erledigt' }, ...lohn.quests.map((x) => el('div', { title: 'Auftrag erledigt' }, icon('haken', 16), el('b', {}, x.name), el('span', { class: 'chip-info lohn-chip' }, icon('fp', 14), `+${x.fp}`)))) : null,
      el('div', { class: 'b-duell' }, botSpalte(B.sp, 'A', 0.6), messwerte, botSpalte(B.ge, 'B', -0.6)),
      el('div', { class: 'b-unten' }, sieg ? befund : empfehlung, sieg ? empfehlung : befund),
      // Die Knöpfe kleben unten am Blatt – sie sind immer zu sehen, egal wie weit man liest
      turnier ? el('div', { class: 'knopfreihe b-aktionen' },
        el('button', { class: 'primaer', onclick: () => { this.ansicht = 'turnier'; this.zeigeSetup(); } }, icon('pokal', 16), 'Weiter im Turnier'),
        zurForschung,
        el('button', { class: 'ghost', onclick: () => this.app.zeigeTab('garage') }, icon('garage', 16), 'Garage'), this.hauptmenueKnopf(), this.replayErgebnisKnopf()) : frei ? el('div', { class: 'knopfreihe b-aktionen' },
        el('button', { class: 'primaer', onclick: () => this.start() }, icon('nochmal', 16), 'Nochmal'),
        el('button', { class: 'ghost', onclick: () => this.zeigeSetup() }, icon('arena', 16), 'Anderer Gegner'),
        el('button', { class: 'ghost', onclick: () => this.app.zeigeTab('garage') }, icon('garage', 16), 'Garage'), this.hauptmenueKnopf(), this.replayErgebnisKnopf()) : el('div', { class: 'knopfreihe b-aktionen' },
        neuFreigeschaltet ? el('button', { class: 'primaer', onclick: () => { this.wahlStufe = sp2.stufe; this.zeigeSetup(); } }, icon('start', 16), `Weiter zu Stufe ${sp2.stufe}`) : null,
        el('button', { class: neuFreigeschaltet ? 'ghost' : 'primaer', onclick: () => { this.wahlStufe = stufe; if (this.kampf?.story?.verstoss) this.zeigeSetup(); else { this.kampfArt = 'leiter'; this.start(); } } }, icon('nochmal', 16), 'Nochmal'),
        zurForschung,
        el('button', { class: 'ghost', onclick: () => this.app.zeigeTab('garage') }, icon('garage', 16), 'Garage'), this.hauptmenueKnopf(), this.replayErgebnisKnopf()),
    ));
    // Der Lohn zählt hoch, statt einfach dazustehen
    const lohnZahl = box.querySelector('.b-lohn-fp b');
    if (lohnZahl && lohn.fp > 0) zaehleHoch(lohnZahl, 0, lohn.fp, { ms: 900, vorn: '+' });
    // Erst Hildes Stempel, dann die Sprechblasen (Tutorial, Hinweise)
    const blatt = this.kampf?.art === 'leiter' ? this.storyBlattNachKampf?.(stufe, sieg, lohn) : null;
    if (blatt) blatt.then(() => this.app.tutorial?.ergebnisGezeigt(this, sieg));
    else this.app.tutorial?.ergebnisGezeigt(this, sieg);
  }

  // Am Ende eines Kampfs immer auch der Weg zurück ins Hauptmenü (in der CoMsole-Runde gibt es keins, dort die Lobby)
  hauptmenueKnopf() {
    if (this.rundeAn?.()) return null;
    return el('button', { class: 'ghost', title: 'Zurück ins Hauptmenü', onclick: () => this.app.zeigeTab('menue') }, icon('menue', 16), 'Hauptmenü');
  }

  // Tipps in der Sprache der Garage: welches Modul hilft gegen das, was passiert ist
  auswertung(e, sieg, a) {
    const sp = this.spieler, ge = this.gegner, s = sp.stats;
    const t = [];
    const MODUL_TIPPS = {
      kopfueber: 'Auf dem Rücken liegen geblieben – das Chassis „Invertierbar“ fährt auch kopfüber weiter, „Flachbau“ kippt seltener.',
      seitlich: 'Auf der Seite gelandet – „Breit“ oder „Flachbau“ machen den Bot stabiler.',
      aufgesessen: 'Aufgesessen – „Gleitkufen“ lassen den Bot über Kanten rutschen.',
      grube: 'In die Grube geschoben – mehr Schub (Allrad) und eine tiefe Front (Gabel oder Keil) halten dagegen.',
      akku: 'Akku zerstört – Panzerstufen auf Akku und Deckel (bzw. der Seite, von der die Treffer kamen) halten Durchschläge ab.',
      steuerung: 'Steuerung zerstört – Panzerstufen auf Steuerung und Deckel helfen, gegen Axt und Crusher vor allem Stahl.',
      empfaenger: 'Steuerung getroffen – Panzerstufen auf Steuerung und Deckel helfen.',
      schalter: 'Steuerung getroffen – Panzerstufen auf Steuerung und Deckel helfen.',
      regler: 'Steuerung getroffen – Panzerstufen auf Steuerung und Deckel helfen.',
      raeder: 'Räder zerstört – Panzerstufen auf „Räder links/rechts“ halten länger.',
      'akku-leer': 'Akku leer – das Extra „Großer Akku“ hält länger durch.',
    };
    if (a?.ursache && MODUL_TIPPS[a.ursache.code]) t.push(MODUL_TIPPS[a.ursache.code]);
    // Die Gegnerklasse kennt ihren Konter – nach einer Niederlage steht er ganz oben
    const klasse = KLASSEN[this.gegnerDaten?.klasse];
    if (!sieg && klasse) t.unshift(`${klasse.name}: ${klasse.konter}`);
    // Welche Sektion hat am meisten abbekommen, und welches Material hätte gegen diese Waffe geholfen?
    const meist = Object.values(sp.zonen).sort((x, y) => y.schaden / y.max - x.schaden / x.max)[0];
    if (!sieg && meist && meist.schaden > 0) t.push(`Am meisten getroffen: ${ZONEN[meist.id].name} (${Math.round(Math.min(1, meist.schaden / meist.max) * 100)} %). Dort eine Panzerstufe mehr setzen.`);
    const gegnerArt = ge.zonenInfo.profil.waffe.art;
    const gegenMittel = { wucht: 'Kunststoff oder Titan', schnitt: 'Stahl', schlag: 'Stahl', druck: 'Stahl oder Titan', wurf: 'Kunststoff und ein Aufrichter', stich: 'Stahl', hitze: 'Stahl oder Titan – kein Kunststoff' }[gegnerArt];
    if (!sieg && gegenMittel && !klasse) t.push(`${ge.name} macht ${ARTEN[gegnerArt].name}-Schaden – dagegen hilft ${gegenMittel}.`);
    const schwachstellen = ZONEN_IDS.filter((z) => z !== 'waffe' && !(ge.zonenInfo.panzer[z] > 0));
    if (!sieg && schwachstellen.length) t.push(`Ungepanzert beim Gegner: ${schwachstellen.map((z) => ZONEN[z].name).join(', ')}. ${schwachstellen.includes('deckel') ? 'Eine Axt oder Säge trifft genau da.' : schwachstellen.some((z) => z === 'links' || z === 'rechts') ? 'Von der Seite anfahren, ein Horizontalspinner trifft dort.' : ''}`);
    if (sp.statistik.rueckschlaege >= 3) t.push(`Deine Waffe hat dich ${sp.statistik.rueckschlaege}× selbst erwischt – eine Panzerstufe auf „Waffe“ oder eine ruhigere Waffe (Trommel, Crusher) helfen.`);
    if ((sp.statistik.einbruchZeit || 0) > 4) t.unshift(`Dein Akku war ${Math.round(sp.statistik.einbruchZeit)} s lang überlastet${sp.statistik.einbrueche ? ` und die Steuerung ist ${sp.statistik.einbrueche}× ausgefallen` : ''} – größerer Akku oder kleinere Waffe.`);
    if (sp.elektrik.kopflast > 0.15) t.push('Die Frontwaffe drückt die Nase in den Boden – ein Keil oder eine Gabel stützt sie ab.');
    if (!sieg && this.app.spiel.fp > 0) t.push('Jede Niederlage bringt trotzdem Forschungspunkte – vielleicht reicht es schon für ein neues Modul.');
    if (s.waffe && s.waffe.hochlauf > 2.5) t.push(`Deine Waffe braucht ${fmt(s.waffe.hochlauf, 1)} s zum Hochlaufen – eine höhere Waffenstufe aus der Forschung oder ein anderer Waffentyp hilft.`);
    if (s.waffe && sp.statistik.treffer === 0) t.push('Keine Treffer gelandet. Mit Auto-Attack (Q) dreht die Waffe automatisch hoch, sobald der Gegner nah ist.');
    if (!s.waffe && !s.arm && ge.waffe) t.push('Ohne Waffe gewinnst du über die Grube oder bei der Jury über Aggression und Kontrolle.');
    return t.slice(0, 5);
  }

  analyseAnsicht(a) {
    const zeit = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    const ursache = a.ursache
      ? el('div', { class: 'ursache' },
        el('small', {}, `Warum dein Bot nicht mehr fuhr · ab ${zeit(a.ursache.zeit)}`),
        el('h3', {}, a.ursache.titel),
        el('p', {}, a.ursache.text),
        a.ursache.kette.length ? el('ol', { class: 'kette' }, ...a.ursache.kette.map((k) => el('li', {}, el('span', { class: 'zeit' }, zeit(k.t)), k.text))) : null)
      : el('div', { class: 'ursache ok' }, el('small', {}, 'Ausfallursache'), el('h3', {}, 'Dein Bot war bis zum Ende fahrbereit'));
    const teile = a.teile.length
      ? el('div', { class: 'schadensliste' }, ...a.teile.slice(0, 8).map((t) => el('div', { class: 'schaden-zeile' },
        el('span', {}, t.name),
        el('div', { class: 'balken klein' }, el('div', { class: `fuellung ${t.zerstoert ? 'ueber' : t.anteil > 0.6 ? 'knapp' : ''}`, style: `width:${t.anteil * 100}%` }),
          el('span', {}, t.zerstoert ? 'zerstört' : `${Math.round(t.anteil * 100)} %`)),
        el('small', {}, `${t.treffer}×`))))
      : el('p', { class: 'hinweis' }, 'Keine Sektion beschädigt.');
    return el('div', { class: 'analyse' },
      el('h4', {}, 'Schadensanalyse'),
      ursache,
      el('div', { class: 'analyse-spalten' },
        el('div', {}, el('h5', {}, `Schaden pro Sektion · ${a.trefferEin} Treffer`), teile),
        el('div', {}, el('h5', {}, 'Trefferrichtung (Draufsicht)'), this.richtungsBild(a.anteile))),
      el('h5', {}, 'Empfehlungen'),
      el('div', { class: 'empfehlungen' }, ...a.empfehlungen.map((r) => el('div', { class: 'empfehlung' }, el('b', {}, r.titel), el('p', {}, r.text)))),
      a.zeitleiste.length ? el('details', {}, el('summary', {}, `Zeitleiste (${a.zeitleiste.length} Ereignisse)`),
        el('ul', { class: 'zeitleiste' }, ...a.zeitleiste.map((z) => el('li', { class: z.wichtig ? 'wichtig' : '' }, el('span', { class: 'zeit' }, z.zeit), z.text)))) : null);
  }

  richtungsBild(anteile) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 180 180');
    svg.setAttribute('class', 'richtung');
    const cx = 90, cy = 90, r0 = 34, r1 = 80;
    const pkt = (r, a) => `${cx + r * Math.sin(a)},${cy - r * Math.cos(a)}`;
    const max = Math.max(...anteile, 0.0001);
    anteile.forEach((v, i) => {
      const a0 = (i - 0.5) * Math.PI / 4 + 0.03, a1 = (i + 0.5) * Math.PI / 4 - 0.03;
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', `M${pkt(r0, a0)} L${pkt(r1, a0)} A${r1} ${r1} 0 0 1 ${pkt(r1, a1)} L${pkt(r0, a1)} A${r0} ${r0} 0 0 0 ${pkt(r0, a0)}Z`);
      p.setAttribute('fill', v > 0 ? '#b3372b' : '#17365c');
      p.setAttribute('fill-opacity', v > 0 ? String(0.25 + 0.75 * v / max) : '0.08');
      p.setAttribute('stroke', '#17365c'); p.setAttribute('stroke-width', '0.6');
      p.appendChild(Object.assign(document.createElementNS(ns, 'title'), { textContent: `${SEKTOREN[i]}: ${Math.round(v * 100)} %` }));
      svg.appendChild(p);
      if (v > 0) {
        const t = document.createElementNS(ns, 'text');
        const [x, y] = pkt((r0 + r1) / 2, i * Math.PI / 4).split(',');
        Object.entries({ x, y: +y + 4, 'text-anchor': 'middle', 'font-size': 11, fill: v / max > 0.5 ? '#fff' : '#17365c' }).forEach(([k, val]) => t.setAttribute(k, val));
        t.textContent = `${Math.round(v * 100)}%`;
        svg.appendChild(t);
      }
    });
    const bot = document.createElementNS(ns, 'rect');
    Object.entries({ x: cx - 16, y: cy - 20, width: 32, height: 40, rx: 1, fill: 'none', stroke: '#17365c', 'stroke-width': 1.5 }).forEach(([k, v]) => bot.setAttribute(k, v));
    svg.appendChild(bot);
    const pfeil = document.createElementNS(ns, 'text');
    Object.entries({ x: cx, y: cy + 4, 'text-anchor': 'middle', 'font-size': 9, fill: '#17365c' }).forEach(([k, v]) => pfeil.setAttribute(k, v));
    pfeil.textContent = '▲';
    svg.appendChild(pfeil);
    return svg;
  }
}

Object.assign(Arena.prototype, finisherMixin({ get A() { return A; } }), leichtFinisherMixin({ get A() { return A; } }), mehrMixin({ ARENEN }), rundeMixin({ ARENEN }), mitsehenMixin(), turnierMixin({ ARENEN }), storyMixin({ ARENEN }), replayMixin());
