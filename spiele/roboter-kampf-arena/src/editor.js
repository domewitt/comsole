// Werkstatt: 3D-Baukasten, Teilepalette, Eigenschaften, Lackierung, Prüfstand.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { KLASSE, MATERIALIEN, FORMEN, GRUPPEN, ARME, DEKO, KATEGORIEN, EINBAU_KATEGORIEN, FINISHES, NORMTEILE, GEGNER } from './data.js';
import { computeStats, validate, kampfbereit, teilInfo, istWaffe, istRotor, istArm, dreht } from './model.js';
import { buildPartObject, material } from './meshes.js';
import { neuesTeil, andocken, spiegelTeil, SEITEN } from './bauOps.js';
import { STARTER, GEGNER_BAUPLAENE, LEER, FORMAT, clone } from './blueprints.js';
import { el, fmt, euro, modal } from './ui.js';

const MM = 0.001;

export class Editor {
  constructor(app) {
    this.app = app;
    this.container = document.getElementById('editor-canvas');
    this.objekte = new Map();
    this.auswahl = null;
    this.uhr = new THREE.Clock();
    this.initSzene();
    this.baueToolbar();
    this.baueGruppenPalette();
    this.ladeAlles();
    window.addEventListener('keydown', (e) => this.taste(e));
  }

  get bp() { return this.app.bp; }
  get kat() { return this.app.kat; }

  initSzene() {
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    r.shadowMap.enabled = true;
    this.container.append(r.domElement);
    const s = this.szene = new THREE.Scene();
    s.background = new THREE.Color('#1c1f24');
    this.kamera = new THREE.PerspectiveCamera(40, 1, 0.005, 20);
    this.kamera.position.set(0.38, 0.3, 0.42);
    this.orbit = new OrbitControls(this.kamera, r.domElement);
    this.orbit.target.set(0, 0, 0);
    this.orbit.enableDamping = true;
    s.add(new THREE.HemisphereLight('#ffffff', '#40444c', 1.6));
    const sonne = new THREE.DirectionalLight('#ffffff', 2.2);
    sonne.position.set(0.4, 0.8, 0.3);
    sonne.castShadow = true;
    sonne.shadow.mapSize.set(1024, 1024);
    Object.assign(sonne.shadow.camera, { left: -0.4, right: 0.4, top: 0.4, bottom: -0.4, near: 0.1, far: 2 });
    s.add(sonne);

    this.boden = new THREE.Group();
    const raster = new THREE.GridHelper(0.6, 60, '#4b5563', '#2f343c');
    const flaeche = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), new THREE.ShadowMaterial({ opacity: 0.35 }));
    flaeche.rotation.x = -Math.PI / 2;
    flaeche.receiveShadow = true;
    this.boden.add(raster, flaeche);
    const pfeil = new THREE.ArrowHelper(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 0.001, -0.2), 0.07, '#ffb703', 0.02, 0.014);
    this.boden.add(pfeil, this.textSprite('VORNE', [0, 0.012, -0.29]));
    s.add(this.boden);

    this.bauraum = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(...KLASSE.bauraum.map((v) => v * MM))), new THREE.LineBasicMaterial({ color: '#52b788' }));
    s.add(this.bauraum);
    this.botGruppe = new THREE.Group();
    s.add(this.botGruppe);
    this.rahmen = new THREE.BoxHelper(new THREE.Object3D(), '#ffb703');
    this.rahmen.visible = false;
    s.add(this.rahmen);
    // Schraubenköpfe an den Verbindungen und rote Rahmen um lose Teile
    this.verbindungsGruppe = new THREE.Group();
    s.add(this.verbindungsGruppe);
    this.schraubenGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 0.0018, 6);
    this.schraubenMat = new THREE.MeshStandardMaterial({ color: '#1b1d20', metalness: 0.7, roughness: 0.4 });

    const tc = this.gizmo = new TransformControls(this.kamera, r.domElement);
    tc.setTranslationSnap(0.005);
    tc.setSize(0.7);
    tc.addEventListener('dragging-changed', (e) => {
      this.orbit.enabled = !e.value;
      this.zieht = e.value;
      if (!e.value) this.nachVerschieben();
    });
    tc.addEventListener('objectChange', () => this.beimVerschieben());
    s.add(tc);

    let down = null;
    r.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
    r.domElement.addEventListener('pointerup', (e) => {
      if (!down || this.zieht) return;
      if (Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 4) this.picken(e);
      down = null;
    });
    new ResizeObserver(() => this.groesse()).observe(this.container);
    this.groesse();
    r.setAnimationLoop(() => this.render());
  }

  textSprite(text, pos) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffb703';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, 128, 46);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false }));
    sp.scale.set(0.08, 0.02, 1);
    sp.position.set(...pos);
    return sp;
  }

  groesse() {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.kamera.aspect = w / h;
    this.kamera.updateProjectionMatrix();
  }

  render() {
    if (!this.aktiv) return;
    const dt = this.uhr.getDelta();
    this.orbit.update();
    for (const o of this.objekte.values()) {
      if (o.userData.spinner) o.userData.spinner.rotation.y += dt * 1.5 * o.userData.spinVorzeichen;
    }
    if (this.auswahl && this.objekte.has(this.auswahl)) this.rahmen.setFromObject(this.objekte.get(this.auswahl));
    this.renderer.render(this.szene, this.kamera);
  }

  // ---------- Bot-Darstellung ----------
  ladeAlles() {
    this.gizmo.detach();
    for (const o of this.objekte.values()) this.botGruppe.remove(o);
    this.objekte.clear();
    for (const p of this.bp.parts) this.baueTeil(p);
    if (this.auswahl && !this.teil(this.auswahl)) this.auswahl = null;
    this.waehle(this.auswahl);
    this.aktualisiere();
    this.toolbarWerte();
  }

  baueTeil(p) {
    const alt = this.objekte.get(p.id);
    if (alt) this.botGruppe.remove(alt);
    const o = buildPartObject(p, this.kat);
    if (this.schadensbildAn && this.app.schadensbild) this.einfaerben(o, this.app.schadensbild.teile[p.id], p);
    this.botGruppe.add(o);
    this.objekte.set(p.id, o);
    if (this.auswahl === p.id) this.gizmo.attach(o);
    return o;
  }

  teil(id) { return this.bp.parts.find((p) => p.id === id); }

  // Schadensbild: grün = unversehrt, gelb/orange = angeschlagen, rot = zerstört
  einfaerben(o, schaden, p) {
    let farbe;
    if (p.art === 'deko') farbe = '#3a3f47';
    else if (!schaden) farbe = '#2f7d57';
    else if (schaden.zerstoert) farbe = '#d00000';
    else farbe = new THREE.Color('#f4d35e').lerp(new THREE.Color('#e85d04'), schaden.anteil).getStyle();
    const mat = material(farbe, 'matt');
    o.traverse((m) => { if (m.isMesh) m.material = mat; });
  }

  schaltSchadensbild(an) {
    this.schadensbildAn = an;
    this.ladeAlles();
  }

  picken(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const maus = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(maus, this.kamera);
    const treffer = ray.intersectObjects([...this.objekte.values()], true);
    for (const t of treffer) {
      let o = t.object;
      while (o && !o.userData.partId) o = o.parent;
      if (o) return this.waehle(o.userData.partId);
    }
    this.waehle(null);
  }

  waehle(id) {
    this.auswahl = id;
    const o = id && this.objekte.get(id);
    if (o) {
      this.gizmo.attach(o);
      this.rahmen.visible = true;
    } else {
      this.gizmo.detach();
      this.rahmen.visible = false;
    }
    this.zeigeEigenschaften();
  }

  beimVerschieben() {
    const p = this.teil(this.auswahl);
    const o = this.objekte.get(this.auswahl);
    if (!p || !o) return;
    p.pos = [o.position.x, o.position.y, o.position.z].map((v) => Math.round(v / MM));
    this.positionsFelder?.forEach((f, i) => { f.value = p.pos[i]; });
    this.aktualisiere(true);
  }

  nachVerschieben() {
    const p = this.teil(this.auswahl);
    if (p && p.art === 'antrieb') this.baueTeil(p); // Motor sitzt immer innen
    this.aenderung();
  }

  aenderung(teilNeu) {
    if (teilNeu) this.baueTeil(teilNeu);
    this.aktualisiere();
    const p = this.teil(this.auswahl);
    if (p && this.teilWerte) this.teilWerte.replaceWith(this.teilWerte = this.werteZeile(p));
    this.app.speichern();
  }

  // ---------- Palette ----------
  baueGruppenPalette() {
    const pal = document.getElementById('palette');
    pal.innerHTML = '';
    const suche = el('input', { type: 'search', class: 'suche', placeholder: 'Teil suchen …', oninput: (e) => filtern(e.target.value) });
    const knopf = (text, sub, typ, info) => el('button', { class: 'pal-item', title: info || '', 'data-suche': `${text} ${sub || ''}`.toLowerCase(), onclick: () => this.neuesTeil(typ) },
      el('span', {}, text), sub ? el('small', {}, sub) : null);
    const gruppe = (titel, knoepfe, hinweis) => el('div', { class: 'pal-gruppe' }, el('h4', {}, titel), hinweis ? el('p', { class: 'hinweis' }, hinweis) : null, ...knoepfe);
    const formen = (g) => Object.entries(FORMEN).filter(([, f]) => f.gruppe === g).map(([id, f]) => knopf(f.name, f.loecher ? 'Raster' : null, id, f.info));
    pal.append(
      suche,
      el('p', { class: 'hinweis' }, 'Ist ein Teil ausgewählt, dockt das neue Teil daran an.'),
      ...Object.entries(GRUPPEN).map(([g, titel]) => gruppe(titel, formen(g))),
      gruppe('Conrad-Teile', [
        knopf('Antriebsmodul', 'Motor + Rad', 'antrieb', 'Getriebemotor mit Rad – dockt seitlich an eine Platte an.'),
        ...EINBAU_KATEGORIEN.map((k) => knopf(KATEGORIEN[k], null, k)),
      ]),
      gruppe('Deko', Object.entries(DEKO).map(([id, d]) => knopf(d.name, null, id)), '3D-gedruckt, zählt zum Gewicht, fliegt bei Treffern ab.'),
      gruppe('Normteile', [], 'Schrauben und Muttern ergeben sich aus den Verbindungen, Lager und Gelenkbolzen gehören zur Waffe. Liste im Prüfstand.'),
    );
    const filtern = (text) => {
      const t = text.trim().toLowerCase();
      for (const b of pal.querySelectorAll('.pal-item')) b.classList.toggle('versteckt', !!t && !b.dataset.suche.includes(t));
      for (const g of pal.querySelectorAll('.pal-gruppe')) g.classList.toggle('versteckt', !!t && !g.querySelector('.pal-item:not(.versteckt)'));
    };
  }

  // Neues Teil: an das ausgewählte Teil andocken (Antriebe seitlich, alles andere oben), sonst in die Mitte
  neuesTeil(typ) {
    const p = neuesTeil(this.bp, this.kat, typ, { pos: [0, 30, 0] });
    const ziel = this.teil(this.auswahl);
    if (ziel && p.art !== 'deko') {
      const seite = p.art === 'antrieb' ? (this.bp.parts.some((q) => q.art === 'antrieb' && q.pos[0] > 0) ? 'links' : 'rechts') : 'oben';
      andocken(this.bp, this.kat, p, { an: ziel.id, seite });
    } else if (ziel) {
      p.pos = [ziel.pos[0], ziel.pos[1] + 30, ziel.pos[2]];
    } else if (p.art === 'antrieb') {
      p.pos = [100, 0, 0];
    }
    this.bp.parts.push(p);
    this.baueTeil(p);
    this.waehle(p.id);
    this.aenderung();
  }

  // ---------- Werkzeugleiste ----------
  baueToolbar() {
    const tb = document.getElementById('editor-toolbar');
    this.nameFeld = el('input', { class: 'name', maxlength: 24, oninput: (e) => { this.bp.name = e.target.value; this.app.speichern(); } });
    this.nummerFeld = el('input', { class: 'nummer', type: 'number', min: 0, max: 99, oninput: (e) => { this.bp.nummer = +e.target.value; this.app.speichern(); } });
    const vorlage = el('select', { onchange: (e) => {
      const v = e.target.value;
      e.target.value = '';
      if (!v) return;
      if (!confirm('Aktuellen Bot durch die Vorlage ersetzen? Dein Bot geht dabei verloren, wenn du ihn nicht exportiert hast.')) return;
      const q = v === 'starter' ? STARTER : v === 'leer' ? LEER : GEGNER_BAUPLAENE[v];
      this.app.setzeBauplan(clone(q));
    } },
    el('option', { value: '' }, 'Vorlage laden …'),
    el('option', { value: 'starter' }, 'Erstling (Vertikalspinner)'),
    ...GEGNER.filter((g) => GEGNER_BAUPLAENE[g.id]).map((g) => el('option', { value: g.id }, `${g.name} (${g.typ})`)),
    el('option', { value: 'leer' }, 'Leer anfangen'));
    this.lackFarbe = el('input', { type: 'color', value: '#e63946', title: 'Farbe für alle Strukturteile' });
    this.schadensKnopf = el('button', { class: 'ghost versteckt', onclick: () => this.schaltSchadensbild(!this.schadensbildAn) }, 'Schadensbild');
    this.legende = el('div', { class: 'legende versteckt' }, el('b'),
      el('div', {}, ...[['#2f7d57', 'unversehrt'], ['#f4d35e', 'angekratzt'], ['#e85d04', 'schwer beschädigt'], ['#d00000', 'zerstört']]
        .map(([c, t]) => el('span', {}, el('i', { style: `background:${c}` }), t))));
    this.container.append(this.legende);
    tb.append(
      el('label', { class: 'feld' }, 'Name', this.nameFeld),
      el('label', { class: 'feld' }, 'Nr.', this.nummerFeld),
      vorlage,
      el('span', { class: 'trenner' }),
      el('label', { class: 'feld' }, 'Alles lackieren', this.lackFarbe),
      el('button', { class: 'ghost', onclick: () => this.allesLackieren() }, 'Anwenden'),
      el('span', { class: 'trenner' }),
      this.schadensKnopf,
      el('button', { class: 'ghost', onclick: () => this.exportieren() }, 'Export'),
      el('button', { class: 'ghost', onclick: () => this.importieren() }, 'Import'),
      el('button', { class: 'ghost', onclick: () => { this.kamera.position.set(0.38, 0.3, 0.42); this.orbit.target.set(0, 0, 0); } }, 'Ansicht'),
    );
  }

  toolbarWerte() {
    this.nameFeld.value = this.bp.name || '';
    this.nummerFeld.value = this.bp.nummer ?? 0;
    const sb = this.app.schadensbild;
    this.schadensKnopf.classList.toggle('versteckt', !sb);
    this.schadensKnopf.classList.toggle('aktiv', !!this.schadensbildAn);
    this.schadensKnopf.textContent = this.schadensbildAn ? 'Schadensbild aus' : 'Schadensbild';
    this.legende.classList.toggle('versteckt', !(sb && this.schadensbildAn));
    if (sb) this.legende.querySelector('b').textContent = `Schadensbild – letzter Kampf gegen ${sb.gegner}`;
  }

  allesLackieren() {
    for (const p of this.bp.parts) {
      if (p.art === 'form' && !istWaffe(p) && p.material !== 'pc') {
        p.farbe = this.lackFarbe.value;
        this.baueTeil(p);
      }
    }
    this.aenderung();
    this.zeigeEigenschaften();
  }

  exportieren() {
    const ta = el('textarea', { class: 'json', readonly: true }, JSON.stringify(this.bp, null, 2));
    modal('Bauplan exportieren', el('div', {}, el('p', {}, 'Diesen Bauplan kannst du speichern oder teilen.'), ta), [
      ['Kopieren', () => { navigator.clipboard?.writeText(ta.value); return false; }],
    ]);
  }

  importieren() {
    const ta = el('textarea', { class: 'json', placeholder: 'Bauplan-JSON hier einfügen' });
    const fehler = el('p', { class: 'fehler' });
    modal('Bauplan importieren', el('div', {}, ta, fehler), [
      ['Laden', () => {
        try {
          const bp = JSON.parse(ta.value);
          if (bp.format !== FORMAT || !Array.isArray(bp.parts)) throw new Error(`Unbekanntes Format (erwartet ${FORMAT}).`);
          this.app.setzeBauplan(bp);
        } catch (e) {
          fehler.textContent = e.message;
          return false;
        }
      }, 'primaer'],
    ]);
  }

  taste(e) {
    if (!this.aktiv || ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && this.auswahl) { e.preventDefault(); this.loeschen(); }
    if (e.key === 'Escape') this.waehle(null);
    if (e.key.toLowerCase() === 'm' && this.auswahl) this.spiegeln();
    if (e.key.toLowerCase() === 'd' && (e.metaKey || e.ctrlKey) && this.auswahl) { e.preventDefault(); this.duplizieren(); }
  }

  loeschen() {
    this.bp.parts = this.bp.parts.filter((p) => p.id !== this.auswahl);
    const o = this.objekte.get(this.auswahl);
    if (o) this.botGruppe.remove(o);
    this.objekte.delete(this.auswahl);
    this.waehle(null);
    this.aenderung();
  }

  duplizieren(spiegel = false) {
    const p = this.teil(this.auswahl);
    if (!p) return;
    const q = spiegel ? spiegelTeil(this.bp, p) : spiegelTeil(this.bp, { ...p, pos: [-p.pos[0], p.pos[1], p.pos[2] + 20], rot: [p.rot[0], (360 - p.rot[1]) % 360, (360 - p.rot[2]) % 360] });
    this.bp.parts.push(q);
    this.baueTeil(q);
    this.waehle(q.id);
    this.aenderung();
  }

  spiegeln() { this.duplizieren(true); }

  // ---------- Eigenschaften ----------
  zeigeEigenschaften() {
    const box = document.getElementById('props');
    box.innerHTML = '';
    const p = this.teil(this.auswahl);
    if (!p) {
      box.append(el('div', { class: 'leer' },
        el('h4', {}, 'Kein Teil ausgewählt'),
        el('p', {}, 'Teil im 3D-Fenster anklicken oder links aus der Palette hinzufügen.'),
        el('p', { class: 'hinweis' }, 'Ziehen mit den Pfeilen verschiebt im 5-mm-Raster. M spiegelt, ⌘/Strg+D dupliziert, Entf löscht.')));
      return;
    }
    const info = teilInfo(p, this.kat);
    const neu = () => this.aenderung(p);
    this.teilWerte = this.werteZeile(p);
    box.append(el('h4', {}, info.name), this.teilWerte);
    const sb = this.app.schadensbild;
    if (sb && p.art !== 'deko') {
      const s = sb.teile[p.id];
      box.append(el('p', { class: `letzter-kampf ${s?.zerstoert ? 'fehler' : ''}` },
        `Letzter Kampf gegen ${sb.gegner}: `,
        s ? (s.zerstoert ? `nach ${s.treffer} Treffern zerstört` : `${Math.round(s.anteil * 100)} % Schaden, ${s.treffer} Treffer`) : 'unversehrt'));
    }

    // Position
    this.positionsFelder = [0, 1, 2].map((i) => el('input', { type: 'number', step: 1, value: p.pos[i], oninput: (e) => {
      p.pos[i] = +e.target.value;
      this.objekte.get(p.id).position.setComponent(i, p.pos[i] * MM);
      if (p.art === 'antrieb' && i === 0) this.baueTeil(p);
      this.aenderung();
    } }));
    box.append(this.abschnitt('Position (mm)', el('div', { class: 'xyz' }, ...['X', 'Y', 'Z'].map((a, i) => el('label', {}, a, this.positionsFelder[i])))));

    // Andocken
    box.append(this.andockAbschnitt(p));

    // Drehung
    if (dreht(p)) {
      const drehen = (i) => { p.rot[i] = (p.rot[i] + 90) % 360; neu(); this.zeigeEigenschaften(); };
      box.append(this.abschnitt('Drehung', el('div', { class: 'knopfreihe' },
        ...['X', 'Y', 'Z'].map((a, i) => el('button', { class: 'ghost', onclick: () => drehen(i) }, `${a} +90°`)),
        el('button', { class: 'ghost', onclick: () => { p.rot = [0, 0, 0]; neu(); this.zeigeEigenschaften(); } }, '0°')),
        el('small', { class: 'hinweis' }, `aktuell ${p.rot.join('° / ')}°`)));
    }

    // Maße
    const paramDef = p.art === 'form' ? FORMEN[p.form].params : p.art === 'deko' ? DEKO[p.deko].params : null;
    if (paramDef) {
      box.append(this.abschnitt('Maße', ...Object.entries(paramDef).map(([k, [min, max, step, , label]]) => this.regler(label, p.dims[k], min, max, step, (v) => { p.dims[k] = v; neu(); }))));
    }

    // Material
    if (p.art === 'form') {
      const fest = FORMEN[p.form].materialFest;
      box.append(this.abschnitt('Material', fest
        ? el('p', { class: 'hinweis' }, `${MATERIALIEN[fest].name} (Normprofil)`)
        : this.auswahlFeld(Object.entries(MATERIALIEN).map(([id, m]) => [id, `${m.name} · ${m.preisKg} €/kg`]), p.material, (v) => { p.material = v; neu(); this.zeigeEigenschaften(); }),
      el('small', { class: 'hinweis' }, this.materialText(MATERIALIEN[p.material]))));
    }

    // Rotor
    if (istRotor(p)) {
      box.append(this.abschnitt('Rotor',
        el('label', { class: 'zeile' }, 'Achse', this.auswahlFeld([['vertikal', 'senkrecht (Horizontalspinner)'], ['quer', 'quer (Vertikalspinner / Trommel)']], p.waffe.achse, (v) => { p.waffe.achse = v; neu(); })),
        el('label', { class: 'zeile' }, 'Untersetzung', this.auswahlFeld([[1, '1 : 1 direkt'], [1.5, '1,5 : 1'], [2, '2 : 1'], [3, '3 : 1']], p.waffe.uebersetzung, (v) => { p.waffe.uebersetzung = +v; neu(); }))));
    }

    // Gelenkwaffe
    if (istArm(p)) {
      const erlaubt = ARME[p.form].antriebe;
      const aktoren = [...this.kat.values()].filter((k) => erlaubt.includes(k.kat)).map((k) => [k.id, `${KATEGORIEN[k.kat]}: ${k.name} · ${euro(k.preis)}`]);
      const inhalt = [el('label', { class: 'zeile' }, 'Antrieb', this.auswahlFeld(aktoren, p.antriebId, (v) => { p.antriebId = v; neu(); this.zeigeEigenschaften(); }))];
      if (p.form === 'klemme') {
        inhalt.push(el('label', { class: 'zeile' }, 'Modus', this.auswahlFeld([['quetschen', 'Quetschen (Crusher, macht Schaden)'], ['greifen', 'Greifen (hält nur fest)']], p.waffe?.modus || 'quetschen', (v) => { p.waffe = { ...p.waffe, modus: v }; neu(); })));
      }
      const a = this.kat.get(p.antriebId);
      if (a?.kat === 'pneumatik') inhalt.push(el('small', { class: 'hinweis' }, 'Pneumatik braucht einen Gastank im Bot (Conrad-Teile → Gastank).'));
      if (a?.kat === 'stellmotor' && a.specs.buerstenlos) inhalt.push(el('small', { class: 'hinweis' }, 'Bürstenloser Antrieb – braucht einen eigenen Brushless-Regler.'));
      if (a?.kat === 'stellmotor' && !a.specs.buerstenlos) inhalt.push(el('small', { class: 'hinweis' }, 'Belegt einen Kanal am Doppel-Fahrtregler.'));
      inhalt.push(el('small', { class: 'hinweis' }, 'Das Gelenk liegt an der Position des Teils, der Antrieb sitzt dahinter und darunter. Der Arm zeigt nach vorne.'));
      box.append(this.abschnitt('Gelenkwaffe', ...inhalt));
    }

    // Conrad-Teile
    if (p.art === 'antrieb') {
      const motoren = [...this.kat.values()].filter((k) => k.kat === 'antriebsmotor').map((k) => [k.id, `${k.name} · ${euro(k.preis)}`]);
      const raeder = [...this.kat.values()].filter((k) => k.kat === 'rad').map((k) => [k.id, `${k.name} · ${euro(k.preis)}`]);
      box.append(this.abschnitt('Antrieb',
        el('label', { class: 'zeile' }, 'Motor', this.auswahlFeld(motoren, p.motorId, (v) => { p.motorId = v; neu(); this.zeigeEigenschaften(); })),
        el('label', { class: 'zeile' }, 'Rad', this.auswahlFeld(raeder, p.radId, (v) => { p.radId = v; neu(); this.zeigeEigenschaften(); }))));
    }
    if (p.art === 'teil') {
      const k = this.kat.get(p.katId);
      const liste = [...this.kat.values()].filter((x) => x.kat === k.kat).map((x) => [x.id, `${x.name} · ${euro(x.preis)}`]);
      box.append(this.abschnitt(KATEGORIEN[k.kat], this.auswahlFeld(liste, p.katId, (v) => { p.katId = v; neu(); this.zeigeEigenschaften(); }),
        el('small', { class: 'hinweis' }, k.quelle || 'Beispieldaten, plausibel nach Conrad-Sortiment')));
    }

    // Lackierung
    const standard = p.art === 'form' ? MATERIALIEN[p.material].farbe : p.art === 'deko' ? DEKO[p.deko].farbe : p.art === 'antrieb' ? '#1d1d1d' : '#777777';
    box.append(this.abschnitt('Lackierung',
      el('div', { class: 'lack' },
        el('input', { type: 'color', value: p.farbe || standard, oninput: (e) => { p.farbe = e.target.value; this.baueTeil(p); }, onchange: () => this.aenderung() }),
        this.auswahlFeld(Object.entries(FINISHES), p.finish || (p.art === 'form' && MATERIALIEN[p.material].metall ? 'metall' : 'matt'), (v) => { p.finish = v; neu(); }),
        el('button', { class: 'ghost', onclick: () => { delete p.farbe; delete p.finish; neu(); this.zeigeEigenschaften(); } }, 'Original')),
      el('div', { class: 'farbfelder' }, ...['#e63946', '#ffb703', '#2a9d8f', '#3a86ff', '#8338ec', '#111111', '#f1faee', '#ff6b9d'].map((c) =>
        el('button', { class: 'farbfeld', style: `background:${c}`, title: c, onclick: () => { p.farbe = c; neu(); this.zeigeEigenschaften(); } })))));

    box.append(el('div', { class: 'knopfreihe aktionen' },
      el('button', { class: 'ghost', onclick: () => this.duplizieren() }, 'Duplizieren'),
      el('button', { class: 'ghost', onclick: () => this.spiegeln() }, 'Spiegeln'),
      el('button', { class: 'gefahr', onclick: () => this.loeschen() }, 'Löschen')));
  }

  // Andocken an eine Fläche eines anderen Teils, mit Versatz und bündiger Ausrichtung
  andockAbschnitt(p) {
    const andere = this.bp.parts.filter((q) => q.id !== p.id && q.art !== 'deko');
    const verb = this.stats?.verbindung;
    const kanten = verb ? verb.kanten.filter((k) => k.a === p.id || k.b === p.id) : [];
    const lose = verb?.lose.includes(p.id);
    const status = p.art === 'deko' ? 'Deko wird aufgeklebt – braucht keine Verschraubung.'
      : lose ? 'Nicht verschraubt – dieses Teil würde beim Start abfallen. Andocken oder an ein anderes Teil schieben.'
        : `Verschraubt mit ${kanten.length} ${kanten.length === 1 ? 'Teil' : 'Teilen'} · ${kanten.reduce((s, k) => s + k.schrauben, 0)} Schrauben${kanten.some((k) => k.lager) ? ' · Welle gelagert' : ''}`;
    if (!andere.length || p.art === 'deko') return this.abschnitt('Verbindung', el('p', { class: `hinweis ${lose ? 'fehler' : ''}` }, status));
    const nahe = kanten.map((k) => (k.a === p.id ? k.b : k.a));
    let zielId = this.dockZiel && this.teil(this.dockZiel) && this.dockZiel !== p.id ? this.dockZiel : nahe[0] || andere[0].id;
    const ziel = this.auswahlFeld(andere.map((q) => [q.id, `${q.id} – ${teilInfo(q, this.kat).name}`]), zielId, (v) => { this.dockZiel = v; zielId = v; });
    const versatz = [0, 0].map(() => el('input', { type: 'number', step: 5, value: 0 }));
    const buendig = el('select', {}, el('option', { value: '' }, 'mittig'), ...['vorne', 'hinten', 'links', 'rechts', 'oben', 'unten'].map((b) => el('option', { value: b }, `bündig ${b}`)));
    const docken = (seite) => {
      andocken(this.bp, this.kat, p, { an: zielId, seite, versatz: versatz.map((f) => +f.value || 0), buendig: buendig.value ? [buendig.value] : [] });
      this.dockZiel = zielId;
      this.aenderung(p);
      this.zeigeEigenschaften();
    };
    return this.abschnitt('Andocken',
      el('p', { class: `hinweis ${lose ? 'fehler' : ''}` }, status),
      el('label', { class: 'zeile' }, 'an Teil', ziel),
      el('div', { class: 'dock-raster' }, ...Object.keys(SEITEN).map((s) => el('button', { class: 'ghost', onclick: () => docken(s) }, s))),
      el('div', { class: 'xyz' }, el('span', {}, 'Versatz (mm) in der Fläche · Ausrichtung'), el('label', {}, 'A', versatz[0]), el('label', {}, 'B', versatz[1]), el('label', {}, 'Kante', buendig)));
  }

  // Schraubenköpfe an den Kontaktflächen, rote Rahmen um lose Teile
  zeigeVerbindungen(s) {
    const g = this.verbindungsGruppe;
    while (g.children.length) g.remove(g.children[0]);
    for (const k of s.verbindung.kanten) {
      if (!k.schrauben) continue;
      const quer = [0, 1, 2].filter((i) => i !== k.normale);
      for (let i = 0; i < k.schrauben; i++) {
        const m = new THREE.Mesh(this.schraubenGeo, this.schraubenMat);
        const pos = k.mitte.slice();
        pos[quer[0]] += (i - (k.schrauben - 1) / 2) * 10;
        m.position.set(...pos.map((v) => v * MM));
        if (k.normale === 0) m.rotation.z = Math.PI / 2;
        if (k.normale === 2) m.rotation.x = Math.PI / 2;
        g.add(m);
      }
    }
    for (const id of s.verbindung.lose) {
      const o = this.objekte.get(id);
      if (o) g.add(new THREE.BoxHelper(o, '#e63946'));
    }
  }

  werteZeile(p) {
    const info = teilInfo(p, this.kat);
    return el('div', { class: 'teil-werte' },
      el('span', {}, `${fmt(info.masse, 1)} g`), el('span', {}, euro(info.kosten)), p.art !== 'deko' ? el('span', {}, `${fmt(info.hp)} LP`) : null);
  }

  materialText(m) {
    const teile = [`Dichte ${fmt(m.dichte)} kg/m³`, `${fmt(m.hpProG, 2)} LP/g`, `Biss ${fmt(m.biss, 2)}`];
    if (m.daempfung) teile.push(`schluckt ${Math.round(m.daempfung * 100)} %`);
    return teile.join(' · ');
  }

  abschnitt(titel, ...inhalt) {
    return el('section', { class: 'abschnitt' }, el('h5', {}, titel), ...inhalt);
  }

  auswahlFeld(optionen, wert, onchange) {
    return el('select', { onchange: (e) => onchange(e.target.value) },
      ...optionen.map(([v, t]) => el('option', { value: v, selected: String(v) === String(wert) }, t)));
  }

  regler(label, wert, min, max, step, onchange) {
    const zahl = el('input', { type: 'number', min, max, step, value: wert });
    const schieber = el('input', { type: 'range', min, max, step, value: wert });
    const setze = (v) => {
      v = Math.min(max, Math.max(min, +v));
      zahl.value = v; schieber.value = v;
      onchange(v);
    };
    schieber.addEventListener('input', (e) => setze(e.target.value));
    zahl.addEventListener('change', (e) => setze(e.target.value));
    return el('label', { class: 'regler' }, el('span', {}, label), schieber, zahl);
  }

  // ---------- Prüfstand ----------
  aktualisiere(leicht = false) {
    const s = this.stats = computeStats(this.bp, this.kat);
    const checks = validate(this.bp, s);
    this.boden.position.y = s.boden * MM;
    const cx = (s.min[0] + s.max[0]) / 2, cz = (s.min[2] + s.max[2]) / 2;
    this.bauraum.position.set(cx * MM, (s.boden + KLASSE.bauraum[1] / 2) * MM, cz * MM);
    const passt = checks[2].ok;
    this.bauraum.material.color.set(passt ? '#52b788' : '#e63946');
    if (leicht && this.letzterStats && performance.now() - this.letzterStats < 120) return;
    this.letzterStats = performance.now();
    this.zeigeVerbindungen(s);
    this.zeigeStats(s, checks);
  }

  zeigeStats(s, checks) {
    const box = document.getElementById('stats');
    box.innerHTML = '';
    const bereit = kampfbereit(checks);
    const balken = (wert, max, einheit, nk = 0) => {
      const anteil = Math.min(1.2, wert / max);
      return el('div', { class: 'balken' }, el('div', { class: `fuellung ${wert > max ? 'ueber' : anteil > 0.9 ? 'knapp' : ''}`, style: `width:${Math.min(100, anteil * 100)}%` }),
        el('span', {}, `${fmt(wert, nk)} / ${fmt(max)} ${einheit}`));
    };
    const zeile = (k, v) => el('div', { class: 'kv' }, el('span', {}, k), el('b', {}, v));
    const w = s.waffe;

    // el() als Hülle, damit leere Abschnitte (null) einfach entfallen
    box.append(...el('div', {},
      el('h4', {}, 'Prüfstand'),
      el('div', { class: 'gruppe' }, el('h5', {}, 'Gewicht'), balken(s.masse, KLASSE.maxMasse, 'g'), el('h5', {}, 'Budget'), balken(s.kosten, KLASSE.budget, '€', 2)),
      el('div', { class: 'gruppe' }, el('h5', {}, 'Fahren'),
        zeile('Höchstgeschwindigkeit', `${fmt(s.vmax * 3.6, 1)} km/h`),
        zeile('Schub (haftungsbegrenzt)', `${fmt(s.schub, 1)} N`),
        zeile('Beschleunigung', `${fmt(s.beschleunigung, 1)} m/s²`)),
      w ? el('div', { class: 'gruppe' }, el('h5', {}, 'Rotor'),
        zeile('Typ', `${FORMEN[w.form].name}, ${fmt(w.masse)} g`),
        zeile('Trägheitsmoment', `${fmt(w.I * 1e6, 0)} kg·mm²`),
        zeile('Drehzahl max.', `${fmt(w.drehzahl)} U/min`),
        zeile('Energie gespeichert', `${fmt(w.energie)} J`),
        zeile('Hochlaufzeit (90 %)', `${fmt(w.hochlauf, 1)} s`),
        zeile('Umfangsgeschwindigkeit', `${fmt(w.umfang)} m/s`),
        zeile('Antriebsleistung', `${fmt(w.leistung)} W`)) : null,
      s.arm ? el('div', { class: 'gruppe' }, el('h5', {}, `Gelenkwaffe: ${FORMEN[s.arm.form].name}`),
        zeile('Antrieb', `${s.arm.antrieb.name}`),
        zeile('Moment am Gelenk', `${fmt(s.arm.moment, 2)} Nm`),
        zeile('Armmasse / Reichweite', `${fmt(s.arm.masse)} g · ${fmt(s.arm.reichweite)} mm`),
        zeile('Weg / Zeit', `${fmt(s.arm.weg * 57.3)}° in ${fmt(s.arm.zeit, 2)} s`),
        zeile('Spitzengeschwindigkeit', `${fmt(s.arm.spitze, 1)} m/s`),
        zeile('Schlagenergie', `${fmt(s.arm.energie, 1)} J`),
        zeile('Kraft an der Spitze', `${fmt(s.arm.hubkraft)} N${s.arm.hebt ? ' – hebt einen Beetle an' : ' – zu schwach zum Anheben'}`),
        s.arm.schuesse !== undefined ? zeile('Schuss mit Gasvorrat', `${s.arm.schuesse}`) : null) : null,
      !w && !s.arm ? el('div', { class: 'gruppe' }, el('h5', {}, 'Waffe'),
        el('p', { class: 'hinweis' }, s.anzahl.rotoren ? 'Rotor braucht Waffenmotor und eigenen Regler.' : 'Keine Waffe – Schieber/Keil. Gewinnen über die Grube oder Jury.')) : null,
      el('div', { class: 'gruppe' }, el('h5', {}, 'Elektrik'),
        zeile('Spannung', s.zellen ? `${s.zellen}S · ${fmt(s.spannung, 1)} V` : '–'),
        zeile('Akku', `${fmt(s.akkuWh, 1)} Wh · max. ${fmt(s.akkuMaxStrom)} A`),
        zeile('Strombedarf', `${fmt(s.strombedarf)} A`),
        zeile('Laufzeit (Mittel)', `${fmt(s.laufzeit, 1)} min`)),
      el('div', { class: 'gruppe' }, el('h5', {}, 'Geometrie'),
        zeile('Abmessungen', `${s.groesse.map((v) => fmt(v)).join(' × ')} mm`),
        zeile('Verschraubung', `${s.verbindung.kanten.length} Verbindungen · ${s.schrauben} Schrauben`),
        zeile('Schwerpunkt über Boden', `${fmt(s.schwerpunktHoehe)} mm`),
        zeile('Bodenfreiheit', `${fmt(s.bodenfreiheit, 1)} mm`),
        zeile('Invertierbar', s.invertierbar ? 'ja – fährt auch auf dem Rücken' : 'nein')),
      el('div', { class: 'gruppe' }, el('h5', {}, 'Regelcheck'),
        el('ul', { class: 'checks' }, ...checks.map((c) => el('li', { class: c.ok ? 'ok' : c.pflicht ? 'fehler' : 'warnung' }, c.text)))),
      el('details', { class: 'gruppe' }, el('summary', {}, `Kosten & Normteile`),
        zeile('Material', euro(s.kostenTeile.material)),
        zeile('Fertigung & Lack', euro(s.kostenTeile.fertigung)),
        zeile('Conrad-Teile', euro(s.kostenTeile.conrad)),
        zeile('Normteile', euro(s.kostenTeile.normteile)),
        el('ul', { class: 'normliste' }, ...Object.entries(s.normteile).map(([id, n]) => el('li', {}, `${n} × ${NORMTEILE[id].name} (${NORMTEILE[id].norm})`)))),
      el('button', { class: 'primaer gross', disabled: !bereit, onclick: () => this.app.zeigeTab('arena') }, bereit ? 'In die Arena' : 'Regelcheck nicht bestanden'),
    ).children);
  }
}
