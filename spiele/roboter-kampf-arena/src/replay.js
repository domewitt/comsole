// Replay in der Arena: Die Aufnahme (aufnahme.js) läuft in jedem Kampf mit. Speichern geht über das Pausenmenü oder
// jederzeit mit V bzw. R3 am Controller. Nach einem kritischen Treffer oder Glückstreffer blendet die Zeitlupe den
// Knopf ein – wer drückt, bekommt das Replay erst kurz NACH der Zeitlupe, damit die ganze Szene drin ist.
import { el } from './ui.js';
import { icon } from './icons.js';
import { ton } from './sound.js';
import { Aufnahme, AUFNAHME_MOEGLICH, herunterladen } from './aufnahme.js';

const NACHLAUF = 1.6; // Sekunden nach der Zeitlupe, die noch mit ins Replay kommen
const ANGEBOT_NACH = 1.2; // so lange bleibt der Hinweis nach der Zeitlupe noch stehen

// Einblendungen aus dem HUD, die mit ins Video gemalt werden (Comic-Wörter, Krit- und Combo-Schriftzug)
const EINBLENDUNGEN = '.comic span, .krit-blitz, .team-combo b, .team-combo span';

export function replayMixin() {
  return {
    replayHud() {
      this.replayBox = el('div', { class: 'replay-hinweis versteckt' });
      this.replayKnopf = el('button', { class: 'ghost', onclick: () => this.replaySichern(), title: AUFNAHME_MOEGLICH ? 'Die letzten 60 Sekunden Kampf als Video (MP4) speichern' : 'Dein Browser kann keine Videos aufnehmen' }, icon('speichern', 16), 'Replay speichern');
      if (!AUFNAHME_MOEGLICH) this.replayKnopf.disabled = true;
      this.replayInfo = el('div', { class: 'replay-info' });
      return { box: this.replayBox, knopf: this.replayKnopf, info: this.replayInfo };
    },

    // Ergebnisseite: die letzten 60 Sekunden (mit Finish und Jubel) als Video – nur, wenn etwas im Puffer liegt
    replayErgebnisKnopf() {
      if (!AUFNAHME_MOEGLICH || !(this.aufnahme?.dauer > 2)) return null;
      return el('button', { class: 'ghost', title: `Die letzten ${Math.round(this.aufnahme.dauer)} Sekunden als Video (MP4) speichern`, onclick: () => this.replaySpeichern() }, icon('speichern', 16), 'Video');
    },

    // Neuer Kampf: Puffer leeren
    replayStart() {
      this.replayAngebot = 0;
      this.replayWartet = null;
      this.replayBox?.classList.add('versteckt');
      if (!AUFNAHME_MOEGLICH) return;
      this.aufnahme ||= new Aufnahme();
      this.aufnahme.neu(this.renderer.domElement, ton.ctx, ton.ausgang);
    },

    // Krit/Glückstreffer mit Zeitlupe: Knopf einblenden
    replayAnbieten(glueck = false) {
      if (!this.aufnahme || this.replayWartet) return;
      this.replayAngebot = this.zeitlupe + ANGEBOT_NACH;
      this.replayGlueck = glueck;
      this.replayHinweisAlt = null;
    },

    // V, R3 oder der Knopf im Pausenmenü
    replaySichern() {
      if (!AUFNAHME_MOEGLICH || !this.aufnahme) return this.hinweis('Dein Browser kann keine Videos aufnehmen');
      if (this.replayWartet || this.replayLaeuft) return;
      // Läuft gerade Zeitlupe (oder kam sie eben erst), die Szene noch zu Ende aufnehmen
      if (!this.pause && this.laeuft && (this.zeitlupe > 0 || this.replayAngebot > 0)) {
        this.replayWartet = { nach: NACHLAUF };
        this.replayHinweisAlt = null;
        return;
      }
      this.replaySpeichern();
    },

    async replaySpeichern() {
      this.replayLaeuft = true;
      this.replayWartet = null;
      this.replayAngebot = 0;
      this.replayHinweisAlt = null;
      const a = this.aufnahme;
      try {
        const blob = await a.alsVideo();
        const namen = [this.spieler?.name, this.gegner?.name].filter(Boolean).map((n) => n.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, ''));
        const d = new Date(), zwei = (n) => String(n).padStart(2, '0');
        const stempel = `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}_${zwei(d.getHours())}-${zwei(d.getMinutes())}-${zwei(d.getSeconds())}`;
        herunterladen(blob, `Botschmiede-Replay_${namen.join('-vs-') || 'Kampf'}_${stempel}.mp4`);
        this.letztesReplay = blob;
        this.hinweis(`Replay gespeichert (${Math.round(a.dauer)} s) – liegt in deinen Downloads`);
      } catch (e) {
        console.warn('Replay', e);
        this.hinweis(`Replay ging nicht: ${e.message || e}`);
      } finally {
        this.replayLaeuft = false;
      }
    },

    // Einmal pro Bild nach dem Rendern
    replayBild(echt) {
      const a = this.aufnahme;
      if (!a) return;
      a.laeuft = this.aktiv && !this.pause && !this.tutHalt && (this.laeuft || !!this.siegerShow);
      if (a.laeuft) a.bild(this.renderer.domElement, echt, (z, w, h, ab) => this.replayMalen(z, w, h, ab));
      if (this.replayWartet && this.zeitlupe <= 0 && !this.pause && (this.replayWartet.nach -= echt) <= 0) this.replaySpeichern();
      if (this.replayAngebot > 0 && !this.pause) this.replayAngebot -= echt;
      // Pausenmenü: wie viel liegt schon im Puffer?
      if (this.pause && this.replayInfo) {
        const s = Math.round(a.dauer);
        const text = a.fehler ? a.fehler : s >= 59 ? 'letzte 60 Sekunden als Video' : `bisher ${s} s Kampf aufgenommen`;
        if (this.replayInfo.textContent !== text) this.replayInfo.textContent = text;
      }
      // Hinweis unten: nur im Kampf, nur nach Krit/Glückstreffer oder wenn gerade gespeichert wird
      const taste = this.eingabe === 'pad' ? 'R3' : 'V';
      let text = '';
      if (this.replayLaeuft) text = 'Replay wird gespeichert …';
      else if (this.replayWartet) text = 'Replay merkt sich die Szene …';
      else if (this.laeuft && !this.pause && this.replayAngebot > 0) text = `Replay speichern|${taste}`;
      if (text === this.replayHinweisAlt) return;
      this.replayHinweisAlt = text;
      this.replayBox.classList.toggle('versteckt', !text);
      this.replayBox.classList.toggle('glueck', !!this.replayGlueck && text.includes('|'));
      const [was, knopf] = text.split('|');
      this.replayBox.replaceChildren(el('i', { class: 'replay-punkt' }), el('span', {}, was), knopf ? el('kbd', {}, knopf) : '');
    },

    // Comic-Wörter und Schriftzüge aus dem HUD mit ins Video malen (die liegen als HTML über der 3D-Szene)
    replayMalen(z, w, h, ab) {
      const leinwand = this.renderer.domElement, lr = leinwand.getBoundingClientRect();
      if (!lr.width) return;
      const px = leinwand.width / lr.width;
      for (const e of this.hud.querySelectorAll(EINBLENDUNGEN)) {
        const r = e.getBoundingClientRect();
        if (!r.width || !e.textContent) continue;
        // Deckkraft aller Ebenen bis zum HUD (die Animationen sitzen mal außen, mal innen)
        let deck = 1;
        for (let k = e; k && k !== this.hud; k = k.parentElement) deck *= parseFloat(getComputedStyle(k).opacity) || 0;
        if (deck < 0.02) continue;
        const cs = getComputedStyle(e);
        const skal = (r.height / (e.offsetHeight || r.height)) * px * ab.s;
        const groesse = parseFloat(cs.fontSize) * skal;
        const x = ((r.left + r.width / 2 - lr.left) * px - ab.x) * ab.s;
        const y = ((r.top + r.height / 2 - lr.top) * px - ab.y) * ab.s;
        // Drehung des Comic-Kastens übernehmen
        const tr = getComputedStyle(e.parentElement).transform;
        const m = tr && tr !== 'none' ? tr.match(/matrix\(([^,]+),\s*([^,]+)/) : null;
        const dreh = m && e.parentElement.classList.contains('comic') ? Math.atan2(parseFloat(m[2]), parseFloat(m[1])) : 0;
        z.save();
        z.globalAlpha = Math.min(1, deck);
        z.translate(x, y);
        if (dreh) z.rotate(dreh);
        z.font = `${cs.fontStyle} ${cs.fontWeight} ${groesse}px ${cs.fontFamily}`;
        z.textAlign = 'center';
        z.textBaseline = 'middle';
        const text = cs.textTransform === 'uppercase' ? e.textContent.toUpperCase() : e.textContent;
        const strich = parseFloat(cs.webkitTextStrokeWidth) || 0;
        z.shadowColor = '#000c';
        z.shadowBlur = groesse * 0.25;
        if (strich) { z.lineWidth = strich * skal * 2; z.strokeStyle = cs.webkitTextStrokeColor || '#000'; z.lineJoin = 'round'; z.strokeText(text, 0, 0); }
        z.fillStyle = cs.color;
        z.fillText(text, 0, 0);
        z.restore();
      }
      // Kleines Wasserzeichen unten rechts
      z.save();
      z.globalAlpha = 0.55;
      z.font = `700 ${Math.round(h * 0.022)}px system-ui, sans-serif`;
      z.textAlign = 'right';
      z.textBaseline = 'bottom';
      z.fillStyle = '#fff';
      z.shadowColor = '#000';
      z.shadowBlur = 4;
      z.fillText('BOTSCHMIEDE · REPLAY', w - h * 0.03, h - h * 0.025);
      z.restore();
    },
  };
}
