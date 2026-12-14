// Die Kampfmusik zum Komponieren (komponiere.mjs) und Vermessen (vermesse.mjs).
// stil: gilt für alle Stufen einer Richtung. stufen: Tempo und was in dieser Stufe dazukommt (immer englisch, so
// versteht das Modell es am besten).
export const RICHTUNGEN = {
  techno: {
    ordner: 'techno', tonart: 'A minor',
    stil: ['dark industrial techno', 'robot battle arena', 'instrumental', 'driving four-on-the-floor kick', 'warehouse rave', 'great production quality', 'tight mix'],
    stufen: [
      [126, 'minimal and restrained: muffled kick drum, deep dark pad drone, sparse metallic ticks, lots of space, tension'],
      [128, 'kick drum and rolling sub bass, soft shaker, dark pad, still restrained'],
      [130, 'kick, rolling bass, closed hi-hats and claps join, hypnotic groove'],
      [132, 'open hi-hats, quiet squelchy acid 303 line enters, groove gets denser'],
      [134, 'driving groove, acid 303 line louder and resonant, extra percussion, rising energy'],
      [136, 'rumbling distorted kick, metallic stabs, acid line screaming, peak-time energy'],
      [139, 'hard techno, pounding distorted kick, industrial metal percussion, aggressive synth stabs'],
      [142, 'industrial hard techno, distorted lead synth riff, relentless hats, very aggressive'],
      [146, 'relentless hard techno, screaming distorted lead synths, pounding kick, metallic hits, chaos'],
      [150, 'maximum intensity hard industrial techno, everything at full power, distorted hoover leads, brutal kick, euphoric and violent'],
    ],
    finisher: { bpm: 150, aufbau: 'tension build-up: snare roll accelerating, white noise riser, filtered kick, sirens, everything holds its breath', ausbruch: 'massive epic drop: colossal distorted kick, huge detuned hoover and supersaw leads, epic choir pad, triumphant and brutal, the hardest moment of the fight' },
  },
  metal: {
    ordner: 'metal', tonart: 'E minor, drop D tuning',
    stil: ['heavy metal', 'robot battle arena', 'instrumental', 'high-gain electric guitars', 'live drums', 'great production quality', 'tight powerful mix'],
    stufen: [
      [100, 'ominous and restrained: clean palm-muted guitar arpeggio, low toms, deep bass drone, tension, lots of space'],
      [104, 'heavy muted chugs on the low string, simple steady drums, bass guitar'],
      [108, 'heavy groove riffs, full drum kit, crash cymbals on accents'],
      [116, 'groove metal riffing, stronger drums, second guitar harmonizes'],
      [124, 'thrash riffing, faster drums, aggressive picking, rising energy'],
      [134, 'heavier and faster, double kick bursts, dissonant riffs'],
      [144, 'aggressive metal, double bass drum runs, guitar lead melody on top'],
      [156, 'thrash death metal, continuous double bass drum, tremolo picking, very aggressive'],
      [170, 'extreme metal, blast beats, shredding guitar solo, relentless'],
      [184, 'maximum intensity extreme metal, blast beats and double bass, shredding dual guitar solos, brutal and euphoric'],
    ],
    finisher: { bpm: 184, aufbau: 'tension build-up: tremolo guitars rising, snare roll accelerating, cymbal swells, everything holds its breath', ausbruch: 'massive epic symphonic metal climax: huge choir, orchestral hits and brass, crushing riffs, blast beats, triumphant shredding solo, the hardest moment of the fight' },
  },
};

