// Hildes Erzählung im Planschrank (Storymodus): ein Satz je Zeichenschritt eines Blatts und die Sätze nach dem Kampf.
// Kapitel 1 steht hier, Kapitel 2–10 je in src/geschichte/kapitelNN.js (Erzählung, Satz nach dem Sieg, Randnotizen).
// Solange ein Satz noch nicht vertont ist, läuft er nur als Untertitel (im Lesetempo).
// Hilde bereitet dich auf den nächsten Kampf vor: Sie zeichnet das Blatt, während sie spricht, und redet in der Gegenwart
// über den Gegner, der gleich wartet. Rückblicke gibt es nur auf deine früheren Kämpfe und auf Hildes eigene Zeit. Ohne Abhängigkeiten, damit
// werkzeug/stimme/erzaehle.mjs die Texte zum Vertonen lesen kann. Ändert man einen Satz, wird nur der neu vertont.

import * as K2 from './geschichte/kapitel02.js';
import * as K3 from './geschichte/kapitel03.js';
import * as K4 from './geschichte/kapitel04.js';
import * as K5 from './geschichte/kapitel05.js';
import * as K6 from './geschichte/kapitel06.js';
import * as K7 from './geschichte/kapitel07.js';
import * as K8 from './geschichte/kapitel08.js';
import * as K9 from './geschichte/kapitel09.js';
import * as K10 from './geschichte/kapitel10.js';
const WEITERE = [K2, K3, K4, K5, K6, K7, K8, K9, K10];

// Blätter der ersten Liga (Kapitel 1, Stufe 1–10). Die Gegner sind fest an ihre Stufe gebunden, daher die Namen.
// Hilde steigert sich über die zehn Stufen: am Anfang ruhig und warm, ab Stufe 4 lebhafter, ab Stufe 8 voll dabei,
// beim Boss atemlos. Regie in eckigen Klammern geht an die Stimme (ElevenLabs v3) und erscheint nicht im Untertitel;
// Sätze ohne Regie am Anfang bekommen beim Vertonen „[warm, storytelling]“.
export const ERZAEHLUNG = {
  1: [
    '[calm] Jede Geschichte fängt bei mir mit einem leeren Blatt an. Rahmen, Schriftfeld, Nummer. Kapitel eins: die Hinterhof-Liga.',
    'Das ist meine Werkstatt. Sechs Meter tief, ein Rolltor, das bei Regen klemmt. Fünfzehn Jahre bin ich von hier aus in die Arena gefahren.',
    '[quietly] Hinten unter der Plane steht mein letzter Bot, die Mutter. Letzte Saison war Schluss. Ab jetzt fährst du, und ich sage dir, worauf es ankommt.',
    'Auf der Werkbank liegt dein erster Entwurf. Alurahmen, vier Räder, ein Keil. Nicht viel, aber für den Anfang reicht es.',
    'Den Keil zeichne ich dir im Schnitt. Ein Millimeter Luft zum Boden. Wer unten ist, bestimmt den Kampf.',
    'Draußen wartet dein erster Gegner. Ein Kasten mit Keil, langsam, und hinten völlig offen.',
    'Geprüft wird ein Blatt erst, wenn du zurückkommst. Mein Tipp: Nicht frontal auf seinen Keil. Fahr außen herum und triff das Heck.',
  ],
  2: [
    'Blatt zwei. Eine Woche ist rum, und schon steht der Nächste im Hof. Er heißt Lauter Kreisel – und das ist nicht übertrieben.',
    'Vorne eine Trommel, fast so breit wie der ganze Bot. Die dreht hoch, bis der Boden zittert. Ein voller Treffer, und dein Keil hat Beulen.',
    'Aber sieh dir die Panzerung an: null. Überall null. Das ganze Gewicht steckt in der Waffe, der Rest ist Blech und Hoffnung.',
    'Mein Rat: Keil runter, unter die Trommel, dann ist er hilflos. Und lass dich nicht von der Lautstärke beeindrucken.',
  ],
  3: [
    '[warm, a little amused] Blatt drei. Die Stählerne Planierraupe – ein Bulldozer, der seinen Namen verdient hat.',
    'Vorne eine flache Gabel, darunter Allrad, der nicht weiß, wann Schluss ist. Er will dich nicht zerlegen. Er will dich an die Bande drücken, bis es knirscht.',
    '[knowing] Front und Seiten doppelt gepanzert. Hinten – nichts. Du ahnst schon, wo ich den Kreis ziehe.',
    '[lively] Und dann die Prämie! Das Publikum will einen Finisher sehen. Wer den Leuten etwas bietet, bekommt einen Bonus – das war schon zu meiner Zeit so.',
  ],
  4: [
    '[engaged, a touch of drama] Blatt vier. Ab hier läuft nicht mehr alles nach Plan.',
    '[lively] Der Gegner heißt Sturer Klappspaten. Ein Katapult! Eine Platte auf dem Rücken, darunter Druckluft. Er lauert, bis du draufstehst – und dann fliegst du.',
    'Ich habe dir die Platte zweimal gezeichnet, einmal zu und einmal offen. Die dünne Linie ist der Moment, in dem du auf dem Rücken landest.',
    '[exasperated, then laughs] Und als wäre das nicht genug, hat der Paketdienst unser Ersatzteil verbummelt! Ein Teil eine Stufe schlechter – siehst du den roten Vermerk? Gewöhn dich dran.',
  ],
  5: [
    '[ominous, leaning in] Blatt fünf. Der Tückische Scharfrichter. Und der Name ist ernst gemeint.',
    '[intense] Eine Axt auf einem langen Arm. Sie kommt von oben – zack! – genau dahin, wo die meisten Bots nur eine dünne Haube haben.',
    '[engaged] Ich habe dir den Schwenkbereich eingezeichnet. Alles in diesem Bogen ist gefährlich. Alles daneben ist seine Schwachstelle: die Seiten!',
    '[urgent] Die Prämie heute: heil bleiben, mindestens siebzig Prozent. Nicht frontal vor ihm stehen bleiben – das habe ich dir in Rot dazugeschrieben. Dick!',
  ],
  6: [
    '[dry] Blatt sechs. Vinz Vollgas. Den hätte ich dir gern erspart.',
    '[laughs] Sein Bot heißt Krawallo. Eine Gabel vorne, ein viel zu großer Motor und Panzerplatten, wo immer noch Platz war!',
    '[dry] Er ruft schon über den Zaun, Krawallo fresse Anfänger zum Frühstück. Viel Motor, wenig Überlegung. Beim Bot wie beim Fahrer.',
    '[excited, conspiratorial] Mein Rat: Lass ihn anrennen. Wer so viel Gas gibt, kann nicht lenken. Ausweichen, umfahren – und dann von der Seite rein!',
  ],
  7: [
    '[excited] Blatt sieben! Der Rußige Rasenmäher – schnell, wendig und richtig gemein.',
    '[excited, fast] Ein langer Querbalken, der flach über den Boden dreht. Er sticht an deinen Rädern vorbei – und ist weg, bevor du dich umgedreht hast!',
    '[firm, excited] Hinterherjagen bringt nichts! Stell ihn an der Bande – da ist er langsam, und da gehört er hin.',
    '[dramatic] Und dann die Funkstörung. Die Halle hat alle Helfer lahmgelegt – kein Assistent, gar nichts! Heute fährst du komplett von Hand.',
  ],
  8: [
    '[excited, exasperated] Blatt acht! Der Stählerne Tresor. Ich habe beim Zeichnen geflucht wie ein Bierkutscher!',
    '[excited] Jede Platte voll gepanzert, rundherum dicker Kunststoff! Vorne eine kleine Trommel – nichts Großes, aber er muss ja auch nicht viel.',
    '[very excited, fast] An so etwas prallen Spinner und Trommeln einfach ab! Was durchgeht: Säge, Axt, Zange. Oder du wirfst ihn um – einen Aufrichter hat er nämlich nicht!',
    '[laughs, thrilled] Und die Prämie will ein K.o. sehen, keine Jury! Gegen einen Tresor! Ich habe Tränen gelacht – und dir dann den Deckel rot eingekreist.',
  ],
  9: [
    '[very excited] Blatt neun! Der Störrische Nussknacker – breit, kräftig, und er beißt!',
    '[intense, gripping] Ein Arm mit einem Stachel, der sich durch jede Platte drückt. Hat er dich einmal gepackt – dann wird es eng. Richtig eng!',
    '[urgent, fast] Von vorne ist er stark. Von der Seite ist er hilflos! Schnell bleiben, nie frontal anfahren – nie!',
    '[breathless, dramatic] Und auf der Fahrt ist uns auch noch eine Kiste umgekippt! Transportschaden – eine Sektion startet angeschlagen, keine Zeit mehr zum Richten! Es steht alles im roten Vermerk.',
  ],
  10: [
    'Blatt zehn. Der erste Boss: der Schrotthändler. Ein erfahrener Fahrer mit vielen Kämpfen.',
    '[very excited] Ein Bulldozer wie die Planierraupe – nur stärker, und rundherum gepanzert. Diesmal auch hinten!',
    '[intense, gripping] Er schiebt. Er wartet. Er schiebt. Keine Waffe, nur Geduld! Wer nervös wird, landet an der Bande.',
    'Seine Schwachstelle liegt unter der Gabel, wenn er sie anhebt. Mein Tipp: Nicht mitschieben. Weich aus, lass ihn vorbeifahren und geh unter die Gabel.',
  ],
};

for (const K of WEITERE) Object.assign(ERZAEHLUNG, K.ERZAEHLUNG);

// Randnotizen ab Kapitel 2 (Kapitel 1 steht in src/blaetter.js)
export const NOTIZEN = Object.assign({}, ...WEITERE.map((K) => K.NOTIZEN));

// Nach dem ersten Sieg einer Stufe: Hilde stempelt das Blatt ab – auch hier immer begeisterter
export const NACH_SIEG = {
  1: 'Blatt eins, geprüft. Noch neun in dieser Schublade.',
  2: 'Laut war er. Jetzt ist er leise. Blatt zwei – geprüft.',
  3: '[pleased] Die Planierraupe steht. Und du stehst noch. Geprüft!',
  4: '[delighted] Ohne das richtige Ersatzteil – und trotzdem! Geprüft, mit Sternchen.',
  5: '[relieved, excited] Der Scharfrichter hat danebengehauen! Gut gefahren. Geprüft!',
  6: '[dry] Vinz hat getobt. Er kommt wieder. Dieses Blatt ist geprüft.',
  7: '[excited, proud] Von Hand, ganz ohne Hilfe! So lernt man fahren. Geprüft!',
  8: '[thrilled, disbelieving] Den Tresor geknackt! Darauf hätte ich keinen Pfennig gewettet! Geprüft!',
  9: '[very excited] Angeschlagen gestartet – und trotzdem gewonnen! Geprüft, geprüft, geprüft!',
  10: '[pleased] Der Schrotthändler ist erledigt. Kapitel eins ist geprüft, die Hinterhof-Liga gehört dir.',
};

for (const K of WEITERE) Object.assign(NACH_SIEG, K.NACH_SIEG);

// Nach der ersten Niederlage einer Stufe (reihum): Hilde vermerkt Nacharbeit
export const NACH_NIEDERLAGE = [
  'Nacharbeit. Schau dir die Zeichnung noch einmal an, die Lösung steht meistens schon drauf.',
  'Das ging daneben. Wir ändern eine Sache und versuchen es noch mal.',
  'Zurück an die Werkbank. Das Blatt bleibt obenauf.',
];

// Untertitel ohne Regie: „[excited] Blatt acht!“ → „Blatt acht!“
export const ohneRegie = (text) => text.replace(/\[[^\]]*\]\s*/g, '').replace(/ \| /g, ' ').trim();

// Schlüssel eines Satzes (FNV-1a über den Text) – derselbe im Spiel und beim Vertonen
export function clipSchluessel(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return `h_${h.toString(16).padStart(8, '0')}`;
}

export function alleTexte() {
  return [...Object.values(ERZAEHLUNG).flat(), ...Object.values(NACH_SIEG), ...NACH_NIEDERLAGE];
}
