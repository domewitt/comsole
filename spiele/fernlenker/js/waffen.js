// Gegenstände aus den Kisten und alles, was damit durch die Gegend fliegt.
// Wer trifft, entscheidet das Gerät, dem das getroffene Auto gehört (eigene Autos, beim Gastgeber auch die KI).
// So sieht jeder seine eigenen Treffer sofort, und über das Netz kommt nur „getroffen“ an.
import * as THREE from 'three';
import { finde, punktBei, BANDE_ABSTAND } from './strecken.js';

// Wie viele Gegenstände ein Auto gleichzeitig dabeihaben kann
export const MAX_ITEMS = 1; // immer nur ein Gegenstand: Wer einen hat, bekommt aus der nächsten Kiste nichts (wegwerfen geht)

// Die Symbole zeichnet js/symbole.js (eigene Zeichnungen statt Emojis)
export const ITEMS = {
  turbo: { name: 'Turbo', farbe: '#ffb020', munition: 3 },
  rakete: { name: 'Rakete', farbe: '#ff5a3a', munition: 1 },
  kugel: { name: 'Funkenkugeln', farbe: '#5fd7ff', munition: 3 },
  oel: { name: 'Ölfleck', farbe: '#7a6a5a', munition: 1 },
  mine: { name: 'Mine', farbe: '#e03a3a', munition: 2 },
  schild: { name: 'Schild', farbe: '#7fe3ff', munition: 1 },
  stoer: { name: 'Störsender', farbe: '#c77dff', munition: 1 },
  nitro: { name: 'Nitro', farbe: '#ff3a1a', munition: 1 },           // langer Turbo
  dreirakete: { name: 'Dreifachrakete', farbe: '#ff2a6a', munition: 1 }, // drei Raketen auf die drei vor einem
  schleim: { name: 'Schleim', farbe: '#6bdc3a', munition: 1 },       // klebt, bremst, dreht aber nicht
  huepfer: { name: 'Hüpfer', farbe: '#ffd23f', munition: 2 },        // Sprung über Öl, Minen und Geschosse
  blitz: { name: 'Blitz', farbe: '#fff35a', munition: 1 },           // alle anderen schrumpfen kurz
};

// Je weiter vorne, desto schlechter der Gegenstand. anteil: 0 = Erster, 1 = Letzter.
// Drei Töpfe, dazwischen wird gemischt: Der Erste bekommt nur Abwehr und Kleinkram (kein Turbo, keine Rakete),
// das Mittelfeld die normalen Sachen, die Letzten fast nur die dicken Dinger.
// Die Kurve ist nach vorne gedrückt (hoch 1,5): Schon der Zweite von acht ist noch nah am Topf des Ersten.
const TOPF = {
  vorne: { oel: 26, mine: 22, schleim: 20, huepfer: 16, schild: 10, kugel: 6 },
  mitte: { kugel: 22, turbo: 20, rakete: 14, schild: 12, oel: 7, mine: 7, schleim: 7, huepfer: 7, stoer: 6, nitro: 4 },
  hinten: { nitro: 24, dreirakete: 20, rakete: 18, blitz: 14, stoer: 14, turbo: 10 },
};
export function itemGewichte(anteil) {
  const t = Math.max(0, Math.min(1, anteil)) ** 1.5 * 2; // 0 = vorne, 1 = Mitte, 2 = hinten
  const [von, nach, m] = t < 1 ? [TOPF.vorne, TOPF.mitte, t] : [TOPF.mitte, TOPF.hinten, t - 1];
  const gewicht = {};
  for (const k of Object.keys(ITEMS)) gewicht[k] = (von[k] || 0) * (1 - m) + (nach[k] || 0) * m;
  return gewicht;
}
export function zieheItem(anteil, zufall = Math.random) {
  const gewicht = itemGewichte(anteil);
  let summe = 0; for (const k in gewicht) summe += gewicht[k];
  let r = zufall() * summe;
  for (const k in gewicht) { r -= gewicht[k]; if (r < 0) return k; }
  return 'kugel';
}

// ---------- Modelle ----------
const geo = {};
function modelle() {
  if (geo.rakete) return;
  geo.rakete = new THREE.CylinderGeometry(0.16, 0.16, 1.1, 10); geo.rakete.rotateX(Math.PI / 2);
  geo.spitze = new THREE.ConeGeometry(0.16, 0.4, 10); geo.spitze.rotateX(Math.PI / 2); geo.spitze.translate(0, 0, 0.75);
  geo.flosse = new THREE.BoxGeometry(0.6, 0.04, 0.25); geo.flosse.translate(0, 0, -0.45);
  geo.kugel = new THREE.SphereGeometry(0.5, 14, 10);
  geo.oel = new THREE.CircleGeometry(1.3, 24); geo.oel.rotateX(-Math.PI / 2);
  geo.tropfen = new THREE.SphereGeometry(0.28, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  geo.mine = new THREE.SphereGeometry(0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  geo.licht = new THREE.SphereGeometry(0.13, 8, 6); geo.licht.translate(0, 0.48, 0);
  geo.dorn = new THREE.ConeGeometry(0.08, 0.3, 5);
}
function baue(art) {
  modelle();
  const g = new THREE.Group();
  if (art === 'rakete') {
    const rot = new THREE.MeshStandardMaterial({ color: '#e8e8e8', metalness: 0.5, roughness: 0.3 });
    g.add(new THREE.Mesh(geo.rakete, rot));
    g.add(new THREE.Mesh(geo.spitze, new THREE.MeshStandardMaterial({ color: '#e5342b', roughness: 0.4 })));
    const f1 = new THREE.Mesh(geo.flosse, new THREE.MeshStandardMaterial({ color: '#e5342b' })); g.add(f1);
    const f2 = f1.clone(); f2.rotation.z = Math.PI / 2; g.add(f2);
  } else if (art === 'kugel') {
    g.add(new THREE.Mesh(geo.kugel, new THREE.MeshBasicMaterial({ color: '#bff4ff' })));
    const hof = new THREE.Mesh(geo.kugel, new THREE.MeshBasicMaterial({ color: '#3fb6ff', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
    hof.scale.setScalar(1.8); g.add(hof);
  } else if (art === 'oel') {
    const m = new THREE.Mesh(geo.oel, new THREE.MeshStandardMaterial({ color: '#16120e', roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.92 }));
    m.scale.set(1, 1, 0.8); m.renderOrder = 1; g.add(m);
  } else if (art === 'schleim') {
    const mat = new THREE.MeshStandardMaterial({ color: '#58c42a', emissive: '#2f8a10', emissiveIntensity: 0.5, roughness: 0.15, transparent: true, opacity: 0.9 });
    const m = new THREE.Mesh(geo.oel, mat); m.scale.set(1.1, 1, 0.9); m.renderOrder = 1; g.add(m);
    for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(geo.tropfen, mat); const w = k * 1.3; t.position.set(Math.cos(w) * 0.7, 0, Math.sin(w) * 0.6); t.scale.setScalar(0.6 + (k % 3) * 0.3); g.add(t); }
  } else if (art === 'mine') {
    g.add(new THREE.Mesh(geo.mine, new THREE.MeshStandardMaterial({ color: '#2a2c31', metalness: 0.6, roughness: 0.4 })));
    const l = new THREE.Mesh(geo.licht, new THREE.MeshBasicMaterial({ color: '#ff2a2a' })); l.name = 'licht'; g.add(l);
    for (let k = 0; k < 6; k++) { const d = new THREE.Mesh(geo.dorn, g.children[0].material); const w = (k / 6) * Math.PI * 2; d.position.set(Math.cos(w) * 0.38, 0.2, Math.sin(w) * 0.38); d.rotation.set(Math.sin(w) * 1, 0, -Math.cos(w) * 1); g.add(d); }
  }
  return g;
}

// ---------- Geschosse ----------
export class Waffen {
  constructor(spiel) {
    this.spiel = spiel; // { szene, strecke, autos, effekte, ton, netz, ich }
    this.liste = [];
    this.zaehler = 0;
  }
  leeren() { for (const g of this.liste) this.spiel.szene.remove(g.mesh); this.liste = []; }

  // Ein Auto setzt seinen Gegenstand ein. rueck = nach hinten (Steuerkreuz runter beim Feuern)
  benutze(auto, rueck = false) {
    const it = auto.items[0];
    if (!it) return;
    const art = it.art;
    if (--it.munition <= 0) auto.items.shift();
    const sp = this.spiel;
    if (art === 'turbo') { auto.turbo = 1.25; sp.ton.turbo(auto); return; }
    if (art === 'schild') { auto.schild = 9; sp.ton.schild(auto); return; }
    if (art === 'stoer') { this.stoeren(auto.id); sp.netz.sende({ t: 'j', a: auto.id }); return; }
    if (art === 'nitro') { auto.turbo = 3.2; sp.ton.turbo(auto); return; }
    if (art === 'huepfer') { if (auto.boden) { auto.vy = 17; auto.boden = false; auto.y += 0.1; } auto.huepf = 1.2; sp.ton.huepf(auto); return; }
    if (art === 'blitz') { this.blitzen(auto.id); sp.netz.sende({ t: 'b', a: auto.id }); return; }
    if (art === 'dreirakete') {
      // Drei Raketen, leicht gefächert, auf die drei Autos vor einem (sonst auf das nächste)
      const ziele = this.zieleVor(auto, 3);
      [-0.22, 0, 0.22].forEach((dw, k) => {
        const w = auto.winkel + dw, d = { id: sp.netz.ich + '-' + (++this.zaehler), art: 'rakete', von: auto.id, x: auto.x + Math.sin(w) * 2, z: auto.z + Math.cos(w) * 2, w, v: Math.max(56, auto.vorwaerts + 20), ziel: ziele[k] ?? ziele[0] ?? null };
        this.neu(d); sp.netz.sende({ t: 'w', d });
      });
      sp.ton.schuss('rakete', auto);
      return;
    }
    const fx = Math.sin(auto.winkel), fz = Math.cos(auto.winkel);
    const id = sp.netz.ich + '-' + (++this.zaehler);
    let d;
    if (art === 'oel' || art === 'mine' || art === 'schleim') {
      d = { id, art, von: auto.id, x: auto.x - fx * 2.6, z: auto.z - fz * 2.6, w: auto.winkel, v: 0 };
      if (rueck === 'vorne') { d.x = auto.x + fx * 6; d.z = auto.z + fz * 6; }
    } else {
      const r = rueck ? -1 : 1;
      const tempo = art === 'rakete' ? 56 : 46;
      d = { id, art, von: auto.id, x: auto.x + fx * 2 * r, z: auto.z + fz * 2 * r, w: auto.winkel + (rueck ? Math.PI : 0), v: Math.max(tempo, auto.vorwaerts * r + 20) };
      if (art === 'rakete' && !rueck) d.ziel = this.zielVor(auto);
    }
    this.neu(d);
    sp.netz.sende({ t: 'w', d });
    sp.ton.schuss(art, auto);
  }

  // Die n nächsten Autos vor einem
  zieleVor(auto, n) {
    return this.spiel.autos.filter((a) => a !== auto && !a.fertig && a.s > auto.s).sort((a, b) => a.s - b.s).slice(0, n).map((a) => a.id);
  }

  // Das nächste Auto vor einem (nach Weg auf der Strecke)
  zielVor(auto) {
    let best = null, bestD = 1e9;
    for (const a of this.spiel.autos) {
      if (a === auto || a.fertig) continue;
      const d = a.s - auto.s;
      if (d > 0 && d < bestD) { bestD = d; best = a; }
    }
    return best ? best.id : null;
  }

  neu(d) {
    const st = this.spiel.strecke;
    const info = finde(st, d.x, 0, d.z, -1);
    const g = { ...d, i: info.i, y: info.hoehe, t: 0, mesh: baue(d.art), sp: info.s };
    // Höhe einmal genauer an der richtigen Fahrbahn (Brücke): Höhe des Autos nehmen
    const besitzer = this.spiel.autos.find((a) => a.id === d.von);
    if (besitzer) { const i2 = finde(st, d.x, besitzer.y, d.z, besitzer.i); g.i = i2.i; g.y = i2.hoehe; }
    g.mesh.position.set(g.x, g.y, g.z);
    this.spiel.szene.add(g.mesh);
    this.liste.push(g);
  }

  weg(id, knall = true) {
    const k = this.liste.findIndex((g) => g.id === id);
    if (k < 0) return null;
    const g = this.liste[k];
    this.spiel.szene.remove(g.mesh);
    this.liste.splice(k, 1);
    if (knall && g.art !== 'oel' && g.art !== 'schleim') { this.spiel.effekte.knall(g.x, g.y, g.z, g.art === 'kugel' ? 0.6 : 1); this.spiel.ton.knall(g.art === 'kugel' ? 0.6 : 1, g); }
    return g;
  }

  // Störsender: alle vor dem Absender stottern kurz (jedes Gerät für seine eigenen Autos)
  stoeren(vonId) {
    const sp = this.spiel, von = sp.autos.find((a) => a.id === vonId);
    if (!von) return;
    sp.effekte.ring(von.x, von.y, von.z, '#c77dff', 40, 1);
    sp.ton.stoer();
    for (const a of sp.autos) {
      if (a === von || a.s <= von.s || a.fertig) continue;
      if (!sp.gehoertMir(a)) continue;
      if (a.schild > 0) { a.schild = 0; continue; }
      a.stoer = 2.6;
    }
  }

  // Blitz: alle anderen (nicht der Absender, nicht mit Schild) werden kurz klein und langsam
  blitzen(vonId) {
    const sp = this.spiel, von = sp.autos.find((a) => a.id === vonId);
    sp.ton.blitz();
    for (const a of sp.autos) {
      if (a.id === vonId || a.fertig) continue;
      sp.effekte.blitze(a.x, a.y + 1, a.z); sp.effekte.blitze(a.x, a.y + 2, a.z);
      if (!sp.gehoertMir(a)) continue;
      if (a.schild > 0) { a.schild = 0; continue; }
      a.klein = 4; a.vx *= 0.6; a.vz *= 0.6;
    }
    if (von) sp.effekte.ring(von.x, von.y, von.z, '#fff35a', 50, 0.8);
  }

  schritt(dt, zeit) {
    const sp = this.spiel, st = sp.strecke;
    for (let k = this.liste.length - 1; k >= 0; k--) {
      const g = this.liste[k];
      g.t += dt;
      if (g.art === 'rakete' || g.art === 'kugel') {
        // Lenken: Rakete aufs Ziel (wenn nah) sonst die Strecke entlang
        const info = finde(st, g.x, g.y, g.z, g.i);
        g.i = info.i;
        let zx, zz;
        const ziel = g.ziel && sp.autos.find((a) => a.id === g.ziel);
        if (g.art === 'rakete' && ziel && (ziel.x - g.x) ** 2 + (ziel.z - g.z) ** 2 < 40 * 40) { zx = ziel.x; zz = ziel.z; }
        else if (g.art === 'rakete') {
          const richtung = Math.cos(g.w - Math.atan2(st.F[g.i].x, st.F[g.i].z)) >= 0 ? 1 : -1; // fliegt sie mit oder gegen die Fahrtrichtung?
          const p = punktBei(st, info.s + 14 * richtung, ziel ? ziel.quer * 0.5 : info.quer * 0.6); zx = p.x; zz = p.z;
        }
        if (zx !== undefined) {
          const soll = Math.atan2(zx - g.x, zz - g.z);
          let dw = soll - g.w; while (dw > Math.PI) dw -= 2 * Math.PI; while (dw < -Math.PI) dw += 2 * Math.PI;
          g.w += Math.max(-4 * dt, Math.min(4 * dt, dw));
        }
        g.x += Math.sin(g.w) * g.v * dt; g.z += Math.cos(g.w) * g.v * dt;
        const info2 = finde(st, g.x, g.y, g.z, g.i);
        g.i = info2.i; g.y += (info2.hoehe + 0.75 - g.y) * Math.min(1, dt * 12);
        // Bande: Kugeln prallen ab, Raketen explodieren
        const grenze = st.breite / 2 + BANDE_ABSTAND - 0.5;
        if (Math.abs(info2.quer) > grenze) {
          if (g.art === 'rakete') { this.weg(g.id); continue; }
          const r = st.R[info2.i], s = Math.sign(info2.quer);
          let vx = Math.sin(g.w), vz = Math.cos(g.w);
          const vn = vx * r.x * s + vz * r.z * s;
          if (vn > 0) { vx -= 2 * vn * r.x * s; vz -= 2 * vn * r.z * s; g.w = Math.atan2(vx, vz); }
          g.x -= r.x * s * (Math.abs(info2.quer) - grenze); g.z -= r.z * s * (Math.abs(info2.quer) - grenze);
          sp.effekte.funken(g.x, g.y, g.z, 6, '#9fe8ff');
        }
        if (g.art === 'rakete') { sp.effekte.qualm(g.x - Math.sin(g.w) * 0.8, g.y, g.z - Math.cos(g.w) * 0.8, '#cfcfcf', 0.5); sp.effekte.flamme(g.x - Math.sin(g.w) * 0.7, g.y, g.z - Math.cos(g.w) * 0.7, 0, 0); }
        else if (Math.random() < 0.6) sp.effekte.blitze(g.x, g.y - 1, g.z);
        if (g.t > (g.art === 'rakete' ? 6 : 4.5)) { this.weg(g.id); continue; }
      } else if (g.art === 'mine') {
        const l = g.mesh.getObjectByName('licht');
        if (l) l.visible = Math.floor(zeit * 4) % 2 === 0;
        if (g.t > 45) { this.weg(g.id); continue; }
      } else if (g.art === 'oel' || g.art === 'schleim') {
        if (g.t > 30) { this.weg(g.id, false); continue; }
        g.mesh.children[0].material.opacity = Math.min(0.92, (30 - g.t) / 2);
      }
      g.mesh.position.set(g.x, g.art === 'oel' || g.art === 'schleim' ? g.y + 0.06 : g.art === 'mine' ? g.y + 0.02 : g.y, g.z);
      g.mesh.rotation.y = g.w;
      if (g.art === 'kugel') g.mesh.rotation.x += dt * 10;

      // Treffer bei meinen Autos
      for (const a of sp.autos) {
        if (!sp.gehoertMir(a) || a.schutz > 0) continue;
        const liegt = g.art === 'oel' || g.art === 'mine' || g.art === 'schleim';
        if (a.id === g.von && g.t < (liegt ? 1.2 : 0.35)) continue;
        if (g.art === 'oel' && (a.dreh > 0 || (a.oelSperre || 0) > zeit)) continue;
        if (g.art === 'schleim' && (a.klebe || 0) > 0.5) continue;
        if (a.huepf > 0 && !a.boden) continue; // im Sprung drüber weg
        const r = g.art === 'oel' ? 1.5 : g.art === 'schleim' ? 1.6 : g.art === 'mine' ? 1.7 : 1.6;
        if ((a.x - g.x) ** 2 + (a.z - g.z) ** 2 > r * r || Math.abs(a.y - g.y) > 3) continue;
        sp.treffer(a, g.art, g.id, g.von);
        break;
      }
    }
  }
}
