// Freie Sicht auf die eigene Bahn, ohne Durchschimmern:
//  1. Andere Bahnen, die im Rennen über der eigenen liegen, fehlen ganz (mit Stützen, Banden und Schatten).
//  2. Tische und Schränke, unter denen die eigene Bahn durchführt, sind wie ein Puppenhaus aufgeschnitten.
//     Fährt man oben darauf, fehlt, was darüber hängt (Oberschränke, Abzugshaube, Lampe).
//  3. Führt die eigene Bahn über sich selbst, fehlt oben genau das Stück, das gerade den Blick auf das eigene Auto verstellt.
//  4. Fährt ein eigenes Auto in der Totale durch einen Tunnel, fehlt der Tunnel so lange.
// Im Menü fliegt die Kamera durchs volle Zimmer: Dort ist nichts ausgeblendet.
import * as THREE from 'three';

// ---------- Schnitt: Was in diesen Kästen über der Schnitthöhe liegt, wird nicht gezeichnet ----------
const LEER = () => new THREE.Vector4(0, 0, -1, -1);
const schnitt = { value: Array.from({ length: 7 }, LEER) }, schnittY = { value: new Array(7).fill(1e6) }; // x0, z0, x1, z1 und Höhe
const nahWeg = { value: 0 }; // Was so dicht vor der Kamera steht (Lampenschirm, Stuhllehne), fehlt
const KOPF = 'uniform vec4 schnitt[7]; uniform float schnittY[7]; uniform float nahWeg; varying vec3 vWelt;\nbool imSchnitt() { for (int i = 0; i < 7; i++) if (vWelt.y > schnittY[i] && vWelt.x > schnitt[i].x && vWelt.x < schnitt[i].z && vWelt.z > schnitt[i].y && vWelt.z < schnitt[i].w) return true; return false; }';
function einbauen(s, nah) {
  s.uniforms.schnitt = schnitt; s.uniforms.schnittY = schnittY; s.uniforms.nahWeg = nahWeg;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWelt;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 w = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n w = instanceMatrix * w;\n#endif\n vWelt = (modelMatrix * w).xyz; }');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + KOPF).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n if (${nah ? 'vViewPosition.z < nahWeg || ' : ''}imSchnitt()) discard;`);
}
export function mitSchnitt(m) {
  if (!m || m.userData.schnitt || !m.isMeshStandardMaterial) return m;
  m.userData.schnitt = true; const alt = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m);
  m.onBeforeCompile = (s, r) => { alt?.call(m, s, r); einbauen(s, true); };
  m.customProgramCacheKey = () => 'schnitt|' + (key ? key() : ''); return m;
}
// Derselbe Schnitt im Schatten: Ein Tisch, der fehlt, darf auch keinen werfen
export const schnittSchatten = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
schnittSchatten.onBeforeCompile = (s) => einbauen(s, false); schnittSchatten.customProgramCacheKey = () => 'schnitt|schatten';

// ---------- Was liegt über der eigenen Bahn? ----------
const richtung = (azimut, neigung) => ({ x: -Math.sin(azimut) * Math.cos(neigung), y: Math.sin(neigung), z: -Math.cos(azimut) * Math.cos(neigung) });
const G = Math.PI / 180;
// Hohle Möbel lassen sich aufschneiden, massive (Schrankzeile, Wanne, Hochbeet) nicht: Um die muss die Kamera herumschauen
const HOHL = /^(tisch|esstisch|couchtisch|spieltisch|spielplatte|burg|schreibtisch|waschtisch|hochbett|leiter|stuhl|lehne|bank|hocker|kuehlschrank|sessel|stehlampe|monstera|ficus|vase|kraeuterspirale)/;
const moebel = (raum) => (raum.orte || []).map(([id, x, z, b, t, h]) => ({ id, x, z, b, t, h, hohl: HOHL.test(id) }));

// Welcher Anteil der Bahn bleibt aus dieser Richtung hinter massiven Möbeln oder der eigenen Hochbahn verborgen?
function verborgen(st, r, orte) {
  let zu = 0, n = 0;
  for (let i = 0; i < st.N; i += 4) { const p = st.P[i]; n++;
    if (orte.some(({ x, z, b, t, h, hohl }) => { if (hohl || h < p.y + 2) return false; for (const f of [0.2, 0.45, 0.7, 1]) { const d = ((h - p.y) * f) / r.y; if (Math.abs(p.x + r.x * d - x) < b / 2 && Math.abs(p.z + r.z * d - z) < t / 2) return true; } return false; })) { zu++; continue; }
    for (let k = 0; k < st.N; k += 3) { const q = st.P[k]; if (q.y < p.y + 4) continue; const d = (q.y - p.y) / r.y; if ((p.x + r.x * d - q.x) ** 2 + (p.z + r.z * d - q.z) ** 2 < 49) { zu += 0.6; break; } } }
  return zu / n;
}
// Blickrichtung mit der freiesten Sicht. Steiler schaut die Kamera nur, wo es sich lohnt: flach sieht man mehr vom Zimmer
export function blickWaehlen(st) {
  const orte = moebel(st.raum); let best = null;
  for (const grad of [56, 62, 68, 74, 80]) for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, wert = verborgen(st, richtung(a, grad * G), orte) + (grad - 56) * 0.006 + (k % 2 ? 0.05 : 0); if (!best || wert < best.wert - 1e-6) best = { wert, azimut: a, neigung: grad * G }; }
  return best;
}

// Ob ein Punktzug (andere Bahn) die eigene Bahn aus einer der Richtungen verdeckt
function bahnDeckt(st, q, w, richtungen) {
  for (let i = 0; i < st.N; i += 2) { const p = st.P[i]; for (let k = 0; k < q.length; k += 2) { const dy = q[k].y - p.y; if (dy < 2) continue; for (const r of richtungen) if ((p.x + (r.x / r.y) * dy - q[k].x) ** 2 + (p.z + (r.z / r.y) * dy - q[k].z) ** 2 < w * w) return true; } }
  return false;
}
function moebelDeckt(st, o, richtungen) {
  let y = null; for (let i = 0; i < st.N; i++) { const p = st.P[i]; if (o.h < p.y + 3) continue; for (const r of richtungen) { const d = (o.h - p.y) / r.y; if (Math.abs(p.x + r.x * d - o.x) < o.b / 2 + 1 && Math.abs(p.z + r.z * d - o.z) < o.t / 2 + 1) { y = Math.max(y ?? -1e9, p.y); break; } } }
  return y;
}

// Teile des Zimmers, unter denen eine Bahn durchführt und die kein Möbelkasten sind: [von, bis (Bahnpunkte), Rand ums Bahnstück, Höhe über der Bahn].
// Sie fehlen in der Totale nur, solange ein eigenes Auto darunter fährt. Gemessen mit Strahlen von der Bahn zur Kamera
const DECKEL = { 'bad/wannenrandoval': [[158, 192, 15, 3.4]], 'wohnzimmer/fernsehabend': [[128, 170, 24, 7], [215, 232, 16, 7]], 'garten/tischflug': [[134, 200, 24, 9]] };
const STUECK = 6; // so viele Bahnpunkte (je knapp 3 Einheiten) bilden ein Stück der eigenen Hochbahn
export class FreieSicht {
  constructor(st) {
    this.st = st; st.blickwahl ||= blickWaehlen(st); const { azimut: a, neigung: n } = st.blickwahl, senkrecht = { x: 0, y: 1, z: 0 };
    // Feste Kamera: ihre Richtung, dazu ein paar Grad ringsum (perspektivisch schaut sie am Bildrand schräger). Mitfahrende Kamera: ringsum
    this.richtungen = [[[0, 0], [0, 10], [0, -10], [9, 0], [-9, 0]].map(([da, dn]) => richtung(a + da * G, Math.min(89, n / G + dn) * G)), [senkrecht, ...Array.from({ length: 8 }, (_, k) => richtung((k * Math.PI) / 4, 58 * G))]];
    this.nachbarn = []; this.weg = new Set(); this.stand = null;
    // Stücke der eigenen Bahn, die irgendwo über ihr selbst liegen. Nur sie werden einzeln gebaut
    this.stueck = new Uint8Array(st.N); this.stuecke = [];
    for (let j = 0; j < st.N; j++) { const q = st.P[j]; for (let i = 0; i < st.N; i++) { const p = st.P[i], dy = q.y - p.y; if (dy < 3 || Math.min((i - j + st.N) % st.N, (j - i + st.N) % st.N) < 9) continue; if (Math.hypot(q.x - p.x, q.z - p.z) < st.breite + 2 + dy * 0.75) { const k = Math.floor(j / STUECK); this.stueck.fill(1, k * STUECK, Math.min(st.N, (k + 1) * STUECK)); break; } } }
    this.deckel = (DECKEL[st.raum.id + '/' + st.def.id] || []).map(([von, bis, rand, hoch]) => { const l = Array.from({ length: bis - von + 1 }, (_, k) => st.P[(von + k) % st.N]), X = l.map((p) => p.x), Z = l.map((p) => p.z); return { von, bis, y: Math.max(...l.map((p) => p.y)) + hoch, k: [Math.min(...X) - rand, Math.min(...Z) - rand, Math.max(...X) + rand, Math.max(...Z) + rand], ruhe: 0 }; }); this.deckelAn = null;
    this.tunnels = []; let nr = 0; for (let j = 0; j < st.N; j++) { if (!this.stueck[j]) continue; if (j % STUECK === 0 || !this.stueck[j - 1]) { nr++; this.stuecke.push({ nr, i: [], meshes: [], ruhe: 0, aus: false }); } this.stueck[j] = nr; this.stuecke[nr - 1].i.push(j); }
  }
  // Zu welchem Stück gehört etwas an diesem Ort? 0: bleibt immer stehen
  teilVon(x, y, z, stuetze = false) {
    const { st } = this; if (!this.stuecke.length) return 0; let best = -1, bd = (st.breite / 2 + 11) ** 2;
    for (let i = 0; i < st.N; i++) { const p = st.P[i], dy = Math.abs(p.y - y); if (!stuetze && dy > 9) continue; const d = (p.x - x) ** 2 + (p.z - z) ** 2 + (stuetze ? 0 : dy * dy * 6); if (d < bd) { bd = d; best = i; } }
    return best < 0 ? 0 : this.stueck[best];
  }
  tunnel(von, bis) { const t = { nr: 80 + this.tunnels.length, von, bis, meshes: [], ruhe: 0, aus: false }; this.tunnels.push(t); return t; }
  nachbar(n, teil) { this.nachbarn.push({ n, teil, deckt: this.richtungen.map((r) => bahnDeckt(this.st, n.P, this.st.breite / 2 + n.breite / 2 + 3, r)) }); }

  // Im Rennen (fest: Kamera von oben, sonst fährt sie mit) oder im Menü (rennen false)
  setze(rennen, fest) {
    const art = rennen ? (fest ? 0 : 1) : -1; if (art === this.stand) return false; this.stand = art; this.deckelAn = null; schnitt.value[6].copy(LEER()); schnittY.value[6] = 1e6;
    this.weg.clear(); for (const s of [...this.stuecke, ...this.tunnels]) { s.aus = false; for (const m of s.meshes) m.visible = true; }
    for (const b of this.nachbarn) { const da = art < 0 || !b.deckt[art]; b.n.gruppe.visible = da; if (!da) this.weg.add(b.teil); }
    const l = art < 0 ? [] : moebel(this.st.raum).map((o) => { const auf = this.st.P.some((p) => Math.abs(p.y - o.h) < 1.5 && Math.abs(p.x - o.x) < o.b / 2 && Math.abs(p.z - o.z) < o.t / 2); if (auf) return [o, o.h + 20]; const y = o.hohl ? moebelDeckt(this.st, o, this.richtungen[art]) : null; return [o, y === null ? null : Math.min(o.h - 5, y + 11)]; }).filter(([, y]) => y !== null).sort((p, q) => q[0].b * q[0].t - p[0].b * p[0].t).slice(0, 6);
    for (let k = 0; k < 6; k++) { const [o, y] = l[k] || []; if (!o) { schnitt.value[k].copy(LEER()); schnittY.value[k] = 1e6; continue; } schnitt.value[k].set(o.x - o.b / 2 - 4, o.z - o.t / 2 - 4, o.x + o.b / 2 + 4, o.z + o.t / 2 + 4); schnittY.value[k] = y; }
    this.schnitte = l.map(([o]) => o); this.neu = true; return true;
  }
  geschnitten(x, y, z) { return schnitt.value.some((k, n) => y > schnittY.value[n] - 1 && x > k.x && x < k.z && z > k.y && z < k.w); }

  // Je Bild: Stücke der eigenen Hochbahn weglassen, die zwischen Kamera und der Strecke um ein eigenes Auto liegen. Gibt zurück, ob sich etwas geändert hat
  takt(blicke, dt) {
    if (this.stand === null || this.stand < 0) return false; const { st } = this, N = st.N, w2 = (st.breite + 4) ** 2; let neu = false;
    const schalte = (s, aus) => { if (aus === s.aus) return; s.aus = aus; for (const m of s.meshes) m.visible = !aus; if (aus) this.weg.add(s.nr); else this.weg.delete(s.nr); neu = true; };
    if (this.stand === 0 && this.deckel.length) {
      for (const d of this.deckel) d.ruhe = blicke.some(({ auto }) => auto.i >= d.von - 3 && auto.i <= d.bis + 3) ? 0.3 : Math.max(0, d.ruhe - dt);
      const an = this.deckel.reduce((m, d) => (d.ruhe > (m ? m.ruhe : 0) ? d : m), null);
      if (an !== this.deckelAn) { this.deckelAn = an; if (an) { schnitt.value[6].set(...an.k); schnittY.value[6] = an.y; } else { schnitt.value[6].copy(LEER()); schnittY.value[6] = 1e6; } neu = true; }
    }
    if (this.stand === 0) for (const t of this.tunnels) { const drin = blicke.some(({ auto }) => (auto.i - (t.von - 4) + 2 * N) % N <= t.bis - t.von + 7); t.ruhe = drin ? 0.3 : Math.max(0, t.ruhe - dt); schalte(t, t.ruhe > 0); }
    for (const s of this.stuecke) {
      let deckt = false, meins = false; const mitte = s.i[s.i.length >> 1];
      for (const { auto } of blicke) if (Math.min((auto.i - mitte + N) % N, (mitte - auto.i + N) % N) <= STUECK + 3) meins = true;
      if (!meins) for (const { auto, kamera: k } of blicke) { if (deckt) break; const c = k.position;
        for (let v = -6; v <= 13 && !deckt; v++) { const p = st.P[(auto.i + v + N) % N], h = c.y - p.y; if (h < 4) continue;
          for (const j of s.i) { const q = st.P[j], t = (q.y - p.y) / h; if (t < 3 / h || t >= 1) continue; if ((p.x + (c.x - p.x) * t - q.x) ** 2 + (p.z + (c.z - p.z) * t - q.z) ** 2 < w2) { deckt = true; break; } } } }
      s.ruhe = deckt ? 0.35 : Math.max(0, s.ruhe - dt); const aus = !meins && s.ruhe > 0;
      schalte(s, aus);
    }
    if (neu) this.neu = true; return neu;
  }
  // Liegt dieser Bahnpunkt gerade auf einem weggelassenen Stück? Dann fehlt auch, was darauf steht oder fährt
  fehlt(i) { const nr = this.stueck[i]; return nr > 0 && this.stuecke[nr - 1].aus; }
}
export const nahSetzen = (d) => { nahWeg.value = d; };
// Für Aufnahmen außerhalb des Zimmers (Autobilder im Menü): kurz ohne jeden Schnitt zeichnen
export function ohneSchnitt(zeichne) { const d = nahWeg.value, y = schnittY.value; nahWeg.value = 0; schnittY.value = new Array(7).fill(1e6); try { zeichne(); } finally { nahWeg.value = d; schnittY.value = y; } }
