// Das Alphabet der Welt: Jedes graublaue Ding hat eine Form und feste Regeln, die überall gelten.
// Neue Stationen dürfen nur benutzen, was hier steht. bild ist zugleich das Zeichen auf den Toren.
export const DING = {
  kugel: { name: 'Kugel', text: 'Lässt sich schieben, vom Greifer tragen und von der Zunge holen. Eine Kanone verschießt sie.', bild: '<circle cx="15" cy="15" r="10"/><path d="M15 5l-6 8 6 6 6-6zM9 13l-3 6M21 13l3 6M15 19v6"/>' },
  platte: { name: 'Schalter', text: 'Braucht Gewicht: dich, eine Kugel oder einen Block. Liegt nichts mehr darauf, geht er wieder aus.', bild: '<path d="M4 18h22l-3 5H7zM15 4v9M11 10l4 4 4-4"/>' },
  griff: { name: 'Griff', text: 'Muss festgehalten werden, von dir als Greifer oder von deinem Schnipsel.', bild: '<circle cx="15" cy="10" r="6"/><path d="M15 16v11"/>' },
  ring: { name: 'Ring', text: 'Hält dich. Die Zunge schwingt daran, die Harpune zieht dich hin, und der Greifer hängt sich ein.', bild: '<circle cx="15" cy="15" r="10"/><circle cx="15" cy="15" r="5"/>' },
  tor: { name: 'Tor', text: 'Die Zeichen darauf verraten, was es öffnet. Leuchten alle, geht es auf.', bild: '<path d="M8 3h14v24H8zM15 9l3 3-3 3-3-3z"/>' },
  gitter: { name: 'Gitter', text: 'Lässt Kugeln, Blöcke und deinen Schnipsel durch, dich nicht.', bild: '<path d="M7 4v22M15 4v22M23 4v22M5 9h20M5 21h20"/>' },
  block: { name: 'Block', text: 'Zu schwer zum Schieben. Mit einem Rad darunter rollt er, oder ihr schiebt zu zweit.', bild: '<path d="M5 7h20v18H5zM5 25L25 7"/>' },
  ziel: { name: 'Zielscheibe', text: 'Will getroffen werden, von einem Pfeil oder einer Kugel. Danach bleibt sie an.', bild: '<path d="M15 3l8 4 4 8-4 8-8 4-8-4-4-8 4-8z"/><circle cx="15" cy="15" r="3"/>' },
  sensor: { name: 'Papierballon', text: 'Ganz blasses Papier: Platzt, wenn es neben ihm knallt, und faltet sich bald wieder auf.', bild: '<path d="M15 4l8 4 3 8-5 8H9l-5-8 3-8zM15 4v20M7 8l8 5 8-5M4 16l11-3 11 3"/>' },
  wind: { name: 'Wind', text: 'Weht zurück, was Flügel hat. Ein Segel nutzt ihn, und Aufwind trägt den Drehflügel. Manchen Wind stellt ein Schalter ab.', bild: '<path d="M3 10h15a4 4 0 1 0-4-4M3 15h21a3 3 0 1 1-3 4M3 20h10a3 3 0 1 1-3 4"/>' },
  bruch: { name: 'Dünnes Papier', text: 'Ganz blasses Papier: Reißt bei einem Knall oder wenn eine geschossene Kugel es trifft.', bild: '<path d="M10 3h10v24H10zM10 3l10 12-10 12M20 3L10 15l10 12"/>' },
  hauch: { name: 'Hauchdünner Steg', text: 'Trägt nur, wer ganz leicht ist: du, wenn zwei Stücke von dir unterwegs sind.', bild: '<path d="M2 13h26M2 13l5 4 5-4 5 4 5-4 6 4"/>' },
  latte: { name: 'Lose Platte', text: 'Trägt dich, kippt aber, wenn außen zu viel Gewicht liegt. Ein Nagel hält sie am Boden.', bild: '<path d="M2 11h26v4H2zM2 15v12h13V15M8 8v14M5 8h6"/>' },
  getriebe: { name: 'Räder', text: 'Drehen sich, wenn du als Zahnrad dazwischen sitzt.', bild: '<circle cx="10" cy="11" r="6"/><circle cx="21" cy="20" r="6"/><path d="M10 2v3M1 11h3M27 20h3M21 26v3"/>' }
};
export const art = d => d.typ === 'tor' && d.gitter ? 'gitter' : d.typ;
