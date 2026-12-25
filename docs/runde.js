// Die Runde: mehrere CoMsolen spielen zusammen, jede auf ihrem eigenen Gerät.
//
// Alle Geräte hängen im selben WLAN (oder im Hotspot eines Handys). Internet braucht es nicht, einen Server auch nicht:
// Die Geräte reden direkt miteinander (WebRTC-Datenkanäle). Damit sie sich finden, tauschen sie einmal zwei kurze Texte
// aus, als QR-Code von Bildschirm zu Kamera: Der Gastgeber zeigt die Einladung, der Gast scannt sie und zeigt seine
// Antwort, der Gastgeber scannt die Antwort. Danach steht die Verbindung.
//
// Der Gastgeber sitzt auf Platz 0 und ist die Mitte: Jeder Gast ist nur mit ihm verbunden, er reicht alles weiter.
// Auf jeder Verbindung liegen zwei Kanäle: „sicher“ (kommt immer an, in der richtigen Reihenfolge) und „schnell“
// (darf verloren gehen, für Dinge wie Positionen, die gleich wieder neu kommen).
//
// Was über die Leitung geht:
//   K{…}                 Steuerung zwischen den CoMsolen (wer ist da, welches Spiel startet, Karte kommt …)
//   D<von>,<an>|<text>   Daten eines Spiels. <an> leer = an alle. Den Platz <von> setzt der Gastgeber, nicht der Absender.
//   P<knöpfe>,<x>,<y>,<x2>,<y2>   ein Gerät, das nur Controller ist: gedrückte Knöpfe als Bits, Sticks in Hundertsteln
//   (Bytes)              Stücke einer Karte, zwischen „karte“ und „karteEnde“
//
// Jedes Gerät hat eine Aufgabe: „beides“ (Bildschirm und Steuern), „steuer“ (nur Controller) oder „schirm“ (nur
// Bildschirm). Ein Controller bekommt keine Karte. Seine Knöpfe kommen beim Gastgeber als ganz normales Gamepad an,
// darum geht das mit jedem Spiel, das mehrere Controller kennt. Der Gastgeber selbst kann nicht nur Controller sein.
// Bringt das Spiel eine eigene Handy-Seite mit (spiel.json „handy“), bekommt der Controller diese Seite und zeigt sie
// statt der Knöpfe der CoMsole. Seite und Spiel können sich dann Daten schicken (K mit k: 'seite' und k: 'handy').
// Ein Bildschirm bekommt das Spielbild des Gastgebers als Video über dieselbe Verbindung, auch er braucht keine Karte.
// Startet der Gastgeber ein Spiel, das keine Runden kennt, sehen und steuern alle anderen genauso mit.
//
// Wer über den Zahlencode oder den Link kommt, muss der Gastgeber erst hereinlassen: Die Verbindung steht schon,
// der Gastgeber schickt K{k:'warte'}, der Gast nennt seinen Namen, der Gastgeber sieht „<Name> will mitspielen“ und
// lässt ihn rein (dann wie sonst K{k:'hallo'}) oder schickt K{k:'abgelehnt'}. Per QR-Code oder Einfügen hat der
// Gastgeber die Antwort selbst in der Hand, da fragt die CoMsole nicht nach.
//
// Zweiter Weg zum Koppeln, für Geräte ohne Kamera: der Zahlencode. Der Gastgeber legt seine Einladung bei einem
// kleinen Vermittler im Internet ab (werkzeug/vermittler) und bekommt eine vierstellige Zahl. Der Gast tippt sie ein,
// holt damit die Einladung und legt seine Antwort dazu. Das braucht beim Koppeln Internet, das Spiel selbst läuft
// danach wie sonst direkt zwischen den Geräten.
//
// Dritter Weg, für Freunde woanders: die Runde übers Internet. Der Gastgeber bekommt beim Vermittler eine
// sechsstellige Zahl und teilt sie als Link (…/comsole/?runde=123456). Damit sich die Geräte durch die Router finden,
// holen beide beim Vermittler Verbindungshelfer (STUN, wenn eingerichtet auch TURN) und nennen in Einladung und
// Antwort auch ihre Adressen von außen. Der Gastgeber bleibt die Mitte, alles andere läuft wie im WLAN.
// Braucht qr.js. Die Oberfläche dazu steht in index.html, was Spiele davon sehen in im-spiel.js.

const Runde = (() => {
  const MEISTE = 8, STUECK = 16384;
  // Adresse des Vermittlers für den Zahlencode, z. B. 'https://comsole-vermittler.NAME.workers.dev'.
  // Leer = kein Zahlencode, gekoppelt wird nur per QR-Code. Einrichten: werkzeug/vermittler/README.md
  const VERMITTLER = 'https://comsole-vermittler.comsole-vermittler.workers.dev';
  let nummer = null;         // beim Gastgeber: { zahl, schluessel, einladung } der Runde beim Vermittler
  let rolle = null;          // null | 'gastgeber' | 'gast'
  let ich = 0, drin = false; // mein Platz; als Gast: hat mich der Gastgeber schon begrüßt?
  let stand = null;          // { plaetze: [{ p, da, name }], laeuft, pause }   da = Karten-id, die dieser Platz gerade in der Runde spielt,
                             // pause = Platz, der das Spiel der Runde für alle angehalten hat (sonst null)
  const gaeste = new Map();  // beim Gastgeber: Platz -> Verbindung
  let offen = null;          // beim Gastgeber: die Verbindung, deren Einladung gerade gezeigt wird
  let leitung = null;        // beim Gast: die Verbindung zum Gastgeber
  let anlauf = null;         // beim Gastgeber: { id, fehlt: Set(Plätze) }, solange die Karte verteilt wird
  let empfang = null;        // beim Gast: { id, groesse, stuecke, da }, solange eine Karte ankommt
  let fern = false;          // läuft die Runde übers Internet?
  let eisListe = null;       // Verbindungshelfer vom Vermittler (STUN/TURN), nur übers Internet
  let meinName = '';         // so heiße ich in der Runde (index.html fragt danach, bevor es losgeht)
  let meineArt = 'beides';   // was dieses Gerät tut: 'beides' | 'steuer' | 'schirm'
  const fremdePads = new Map(); // beim Gastgeber: Platz -> { zeit, achsen, seit: [wann jeder Knopf zuletzt gedrückt war] }
  let wartet = false;        // beim Gast: verbunden, aber der Gastgeber hat mich noch nicht hereingelassen

  // Was die CoMsole dazu tut, trägt index.html hier ein
  const bei = {
    aenderung() {}, melde() {}, fortschritt() {}, nameVorDerTuer() {},
    hatKarte: () => false, nimmKarte: async () => {}, starte() {}, beende() {}, daten() {},
    frage: async () => false, // frage(name): beim Gastgeber, lässt er diesen Gast herein? (true/false)
    leinwand: () => null,     // leinwand() -> die Zeichenfläche des laufenden Spiels (Gastgeber)
    film() {},                // film(strom): das Bild des Gastgebers ist da
    seite() {},               // seite(html): beim Controller, das Spiel des Gastgebers bringt eine eigene Seite mit (null = keine mehr)
    vonHandy() {},            // vonHandy(text, platz): beim Gastgeber, eine Handy-Seite schickt dem Spiel etwas
    anSeite() {},             // anSeite(text): beim Controller, das Spiel schickt der Handy-Seite etwas
    taste() {},               // taste(was): ein Controller-Gerät hat bei der CoMsole etwas gedrückt ('pause')
    draussen() {},            // draussen(grund): beim Gast, der Gastgeber hat ihn nicht hereingelassen
    // beende(grund, immer): das Spiel der Runde ist aus; „immer“ = auch melden, wenn hier gerade keins lief
  };

  // ---------- Namen ----------
  // Jeder Spieler gibt sich einen Namen. Er reist nach der Begrüßung mit und steht im Stand, damit alle wissen, wer
  // welcher Platz ist. Ohne Namen (ältere CoMsole) heißt ein Platz „Platz N“.
  const sauber = (n) => String(n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 12);
  const name = (p) => (stand && stand.plaetze.find((x) => x.p === p)?.name) || `Platz ${p + 1}`;
  const gastgeberName = () => (stand && stand.plaetze.find((x) => x.p === 0)?.name) || 'Der Gastgeber';
  function setzeName(n) {
    meinName = sauber(n);
    if (rolle === 'gast' && leitung && (drin || wartet)) return steuere(leitung, { k: 'name', name: meinName, art: meineArt }); // auch vor der Tür
    if (!drin || !stand) return;
    stand.plaetze[0].name = meinName; verkuende();
  }
  const ARTEN = ['beides', 'steuer', 'schirm'], gueltig = (a) => (ARTEN.includes(a) ? a : 'beides');
  const art = (p) => gueltig(stand && stand.plaetze.find((x) => x.p === p)?.art);
  const eigeneArt = () => (rolle === 'gastgeber' && meineArt === 'steuer' ? 'beides' : meineArt);
  function setzeArt(a) {
    meineArt = gueltig(a);
    if (rolle === 'gast' && leitung && drin) return steuere(leitung, { k: 'name', name: meinName, art: meineArt });
    if (!drin || !stand) return;
    stand.plaetze[0].art = eigeneArt(); verkuende();
  }

  // ---------- Geräte, die nur Controller sind ----------
  // Gast: den Stand der Knöpfe schicken. Der Kanal darf Pakete verlieren, darum schickt index.html ihn ständig neu.
  function sendePad(bits, achsen) {
    if (rolle === 'gast' && drin) schicke(leitung.schnell, 'P' + [bits, ...achsen.map((a) => Math.round(a * 100))].join());
  }
  // Gastgeber: Ein kurzer Druck zählt mindestens 60 ms, sonst fiele er zwischen zwei Bildern unter den Tisch
  function nimmPad(v, text) {
    if (art(v.platz) === 'schirm') return;
    const z = text.slice(1).split(',').map(Number); if (z.length !== 5 || !z.every(Number.isFinite)) return;
    const p = fremdePads.get(v.platz) || { seit: new Array(17).fill(-1e9) }, jetzt = performance.now();
    p.zeit = jetzt; p.bits = z[0]; p.achsen = z.slice(1).map((a) => Math.max(-1, Math.min(1, a / 100)));
    p.seit = p.seit.map((s, i) => (z[0] >> i & 1 ? jetzt : s)); fremdePads.set(v.platz, p);
  }
  // Alle Controller-Geräte als Gamepads. Meldet sich eins kurz nicht, lässt es alles los.
  function pads() {
    if (rolle !== 'gastgeber' || !stand) return [];
    const jetzt = performance.now();
    return stand.plaetze.filter((x) => x.art === 'steuer' || (x.p && x.art === 'beides' && stand.bild && !stand.laeuft)).map((x) => {
      const p = fremdePads.get(x.p), da = p && jetzt - p.zeit < 500;
      return { id: `CoMsole Handy: ${name(x.p)} (STANDARD GAMEPAD)`, platz: x.p, index: 0, connected: true, mapping: 'standard', timestamp: p ? p.zeit : 0,
        axes: da ? p.achsen : [0, 0, 0, 0],
        buttons: Array.from({ length: 17 }, (_, i) => { const an = !!da && (!!(p.bits >> i & 1) || jetzt - p.seit[i] < 60); return { pressed: an, touched: an, value: an ? 1 : 0 }; }) };
    });
  }
  // ---------- Eigene Handy-Seite des Spiels ----------
  // Der Gastgeber gibt sie jedem Controller, auch wer später dazukommt oder sein Gerät umstellt.
  let handySeite = null;
  function setzeSeite(html) { handySeite = html && new Blob([html]).size <= 180000 ? html : null; pflegeSeiten(); }
  function pflegeSeiten() {
    if (rolle !== 'gastgeber') return;
    for (const v of gaeste.values()) { const soll = art(v.platz) === 'steuer' ? handySeite : null; if ((v.seite || null) !== soll) { v.seite = soll; steuere(v, { k: 'seite', html: soll }); } }
  }
  function sendeHandy(text, platz) {
    if (!drin || String(text).length > 100000) return;
    if (rolle === 'gast') return steuere(leitung, { k: 'handy', d: String(text) });
    const v = gaeste.get(+platz); if (v && v.seite) steuere(v, { k: 'handy', d: String(text) });
  }
  // ---------- Das Spielbild als Video ----------
  // Gastgeber: Wer nur Bildschirm ist, sieht immer mit. Alle anderen nur bei Spielen, die nicht selbst für Runden gemacht sind.
  const siehtMit = (p) => p !== 0 && !!stand?.bild && (art(p) === 'schirm' || (art(p) === 'beides' && !stand.laeuft));
  let filmUhr = 0, film = null, flaeche = null;
  function zeigt(titel, haelt = false) {
    if (rolle !== 'gastgeber' || !stand) return;
    if ((stand.bild || null) !== titel || !!stand.haelt !== haelt) { stand.bild = titel; stand.haelt = haelt; verkuende(); }
    clearInterval(filmUhr); filmUhr = 0;
    if (titel) filmUhr = setInterval(pflegeFilm, 500);
    else { film?.getTracks().forEach((t) => t.stop()); film = flaeche = null; }
    pflegeFilm();
  }
  function pflegeFilm() {
    if (rolle !== 'gastgeber' || !stand) return clearInterval(filmUhr);
    const wer = [...gaeste.values()].filter((v) => siehtMit(v.platz));
    if (wer.length) {
      const l = bei.leinwand();
      if (l && l !== flaeche) {
        film?.getTracks().forEach((t) => t.stop());
        try { film = l.captureStream(30); flaeche = l; film.getVideoTracks()[0].contentHint = 'motion'; } catch { film = null; }
      }
    }
    const spur = film?.getVideoTracks()[0] || null;
    for (const v of gaeste.values()) {
      const soll = wer.includes(v) ? spur : null;
      if (soll && !v.sender) { v.sender = v.pc.addTrack(soll, film); handleAus(v); } else if (v.sender && v.sender.track !== soll) v.sender.replaceTrack(soll).catch(() => {});
    }
  }
  // Das Video kommt zur bestehenden Verbindung dazu. Ausgehandelt wird es über den sicheren Kanal
  async function handleAus(v) {
    try { await v.pc.setLocalDescription(await v.pc.createOffer()); steuere(v, { k: 'film', d: { type: 'offer', sdp: v.pc.localDescription.sdp } }); } catch { v.sender = null; }
  }
  async function nimmFilm(v, d) {
    try {
      if (d.type === 'answer') {
        await v.pc.setRemoteDescription(d);
        const p = v.sender.getParameters(); if (p.encodings?.[0]) { p.encodings[0].maxBitrate = 8e6; p.degradationPreference = 'maintain-framerate'; await v.sender.setParameters(p); }
        return;
      }
      v.pc.ontrack = (e) => { v.film = e.streams[0] || new MediaStream([e.track]); bei.film(v.film); };
      await v.pc.setRemoteDescription(d); await v.pc.setLocalDescription(await v.pc.createAnswer());
      steuere(v, { k: 'film', d: { type: 'answer', sdp: v.pc.localDescription.sdp } });
    } catch { /* dieses Gerät kann kein Video */ }
  }
  const steuerTaste = (was) => { if (rolle === 'gast') steuere(leitung, { k: 'taste', was }); };

  // ---------- Einladung und Antwort als kurzer Text ----------
  // Aus der langen Beschreibung der Verbindung (SDP) reisen nur die Teile, die sich ändern:
  // CR1 | o oder a | Kennung | Kennwort | Fingerabdruck des Schlüssels | Adressen im WLAN
  // Die Antwort nennt am Ende noch die Kennung der Einladung, zu der sie gehört.
  function alsCode(sdp, art, zu) {
    const hol = (re) => (sdp.match(re) || [])[1] || '';
    const finger = hol(/a=fingerprint:sha-256 ([0-9a-f:]+)/i).split(':').map((h) => String.fromCharCode(parseInt(h, 16))).join('');
    const alle = [...new Set([...sdp.matchAll(/a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gi)].map((m) => m[1] + ':' + m[2]))];
    if (fern) { // übers Internet: die Adressen von außen (s = wie der Router mich zeigt, r = über TURN) zählen mehr
      const von = (typ) => [...new Set([...sdp.matchAll(new RegExp(`a=candidate:\\S+ 1 udp \\d+ (\\S+) (\\d+) typ ${typ}`, 'gi'))].map((m) => m[1] + ':' + m[2]))];
      const aussen = [...von('srflx').slice(0, 2).map((a) => 's=' + a), ...von('relay').slice(0, 2).map((a) => 'r=' + a)];
      const innen = alle.filter((a) => !a.slice(0, a.lastIndexOf(':')).includes(':')).slice(0, 2); // falls doch beide im selben WLAN sind
      const adressen = [...innen, ...aussen];
      // Die Einladung braucht eine Adresse von außen. Der Antwort fehlt sie manchmal (Chrome lässt sie weg); dann findet
      // der Gastgeber den Gast trotzdem, sobald dessen erste Prüfpakete bei ihm ankommen.
      if (!finger || (art === 'o' && !aussen.length) || !adressen.length) throw new Error('Kein Weg ins Internet gefunden.');
      return ['CR1', art + (hol(/a=setup:(\w+)/) === 'passive' ? 'p' : '') + 'i', hol(/a=ice-ufrag:(\S+)/), hol(/a=ice-pwd:(\S+)/), btoa(finger), adressen.join(','), ...(zu ? [zu] : [])].join('|');
    }
    // Der Code soll klein bleiben, sonst liest ihn eine schwache Kamera (Laptop) nicht vom Handy ab: Im selben WLAN
    // reichen meist die kurzen Adressen (IPv4 oder Deckname). Eine öffentliche IPv6 reist trotzdem mit: Macht ein
    // iPhone selbst den Hotspot, nennt Safari dort nur seine Mobilfunk-Adresse, nicht die im Hotspot. Über IPv6
    // finden sich die Geräte dann trotzdem (der Hotspot reicht die IPv6 des Handys an alle weiter).
    const kurze = alle.filter((a) => !a.slice(0, a.lastIndexOf(':')).includes(':'));
    const weit = alle.find((a) => /^[23][0-9a-f]{0,3}:/i.test(a) && !kurze.includes(a));
    const adressen = kurze.length ? [...kurze.slice(0, 3), ...(weit ? [weit] : [])] : alle.slice(0, 3);
    if (!finger || !adressen.length) throw new Error('Kein Netz gefunden. WLAN an?');
    return ['CR1', art + (hol(/a=setup:(\w+)/) === 'passive' ? 'p' : ''), hol(/a=ice-ufrag:(\S+)/), hol(/a=ice-pwd:(\S+)/), btoa(finger), adressen.join(','), ...(zu ? [zu] : [])].join('|');
  }
  function ausCode(code) {
    const [kopf, art, kennung, kennwort, finger, adressen] = String(code).trim().split('|');
    if (kopf !== 'CR1' || !adressen || !/^[oa]p?i?$/.test(art)) throw new Error('Das ist kein Multiplayer-Code.');
    const einladung = art[0] === 'o';
    let fp;
    try { fp = [...atob(finger)].map((c) => c.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase()).join(':'); }
    catch { throw new Error('Das ist kein Multiplayer-Code.'); }
    const zeilen = ['v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0',
      'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0',
      'a=ice-ufrag:' + kennung, 'a=ice-pwd:' + kennwort, 'a=fingerprint:sha-256 ' + fp,
      'a=setup:' + (einladung ? 'actpass' : art[1] === 'p' ? 'passive' : 'active'), 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144',
      ...adressen.split(',').filter((a) => /^([sr]=)?[\w.:-]+$/.test(a)).map((a, i) => {
        const typ = { 's=': 'srflx', 'r=': 'relay' }[a.slice(0, 2)] || 'host', ort = typ === 'host' ? a : a.slice(2), t = ort.lastIndexOf(':');
        const vorrang = { host: 2113937151, srflx: 1677729535, relay: 16777215 }[typ] - i;
        return `a=candidate:${i + 1} 1 udp ${vorrang} ${ort.slice(0, t)} ${ort.slice(t + 1)} typ ${typ}${typ === 'host' ? '' : ' raddr 0.0.0.0 rport 0'}`;
      })];
    return { type: einladung ? 'offer' : 'answer', sdp: zeilen.join('\r\n') + '\r\n' };
  }

  // ---------- Verbindung ----------
  function neueVerbindung() {
    // Im WLAN nur das eigene Netz, kein Server im Internet. Übers Internet mit den Helfern vom Vermittler.
    const pc = new RTCPeerConnection({ iceServers: fern ? eisListe || [] : [] });
    const sicher = pc.createDataChannel('sicher', { negotiated: true, id: 0 });
    const schnell = pc.createDataChannel('schnell', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 });
    sicher.binaryType = 'arraybuffer';
    return { pc, sicher, schnell, platz: -1, zu: false };
  }
  const gesammelt = (pc) => new Promise((ok) => { // warten, bis alle eigenen Adressen bekannt sind
    if (pc.iceGatheringState === 'complete') return ok();
    pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') ok(); });
    setTimeout(ok, fern ? 6000 : 3000); // TURN braucht manchmal etwas länger
  });
  const geoeffnet = (v, gegen) => new Promise((ok, nein) => {
    if (v.sicher.readyState === 'open') return ok();
    v.sicher.addEventListener('open', ok, { once: true });
    setTimeout(() => nein(new Error(fern ? 'KEINE VERBINDUNG ' + (hatTurn() ? 'MIT' : 'OHNE') + ' TURN\nICH ' + wege(v.code) + '\nGAST ' + wege(gegen) : 'KEINE VERBINDUNG\n' + netzVon('ICH', v.code) + '\n' + netzVon('GAST', gegen))), 20000);
  });
  // Für die Fehlermeldung übers Internet: Welche Wege hat ein Gerät genannt? H = im eigenen Netz, S = von außen
  // gesehen (STUN), R = über TURN. Fehlt R auf beiden Seiten, kam TURN nicht an.
  const hatTurn = () => (eisListe || []).some((e) => [].concat(e.urls).some((u) => /^turns?:/.test(u)));
  function wege(code) {
    const a = String(code || '').trim().split('|')[5]?.split(',') || [];
    const zahl = (art) => a.filter((x) => (x.slice(0, 2) === art + '=') || (!art && !/^[sr]=/.test(x))).length;
    return `H${zahl('')} S${zahl('s')} R${zahl('r')}`;
  }
  // Für die Fehlermeldung: In welchem Netz meldet sich ein Gerät? Liegen die beiden in verschiedenen Netzen
  // (192.168.178 und 192.168.0 etwa) oder kommen nur Decknamen (.local), finden sie sich nicht.
  function netzVon(wer, code) {
    const adressen = String(code || '').trim().split('|')[5]?.split(',') || [];
    const v4 = adressen.map((a) => a.slice(0, a.lastIndexOf(':'))).find((h) => /^\d+\.\d+\.\d+\.\d+$/.test(h));
    if (v4) return wer + ' ' + v4.split('.').slice(0, 3).join('.') + '.X';
    if (adressen.some((a) => /\.local:/i.test(a))) return wer + ' NUR DECKNAME';
    return wer + (adressen.length ? ' NUR IPV6' : ' OHNE ADRESSE');
  }
  function schicke(kanal, was) {
    if (!kanal || kanal.readyState !== 'open') return;
    if (kanal.label === 'schnell' && kanal.bufferedAmount > 65536) return; // staut es sich, fällt Altes weg
    try { kanal.send(was); } catch { /* Leitung gerade weg */ }
  }
  const steuere = (v, k) => schicke(v && v.sicher, 'K' + JSON.stringify(k));
  function schliesse(v) {
    if (!v || v.zu) return;
    v.zu = true;
    try { v.pc.close(); } catch { /* schon zu */ }
  }
  // Ruft weg() genau einmal, wenn die Verbindung abreißt.
  // Der Browser meldet einen Abriss als „failed“ manchmal erst nach einer halben Minute (oder nie, wenn ein Handy die
  // Seite nur schlafen legt). Vorher steht die Verbindung schon auf „disconnected“: Die andere Seite antwortet nicht
  // mehr auf die Prüfpakete, die der Browser selbst verschickt. Bleibt das ABRISS lang so, gilt sie als weg.
  // (Kein eigenes Lebenszeichen per Nachricht: Ein Handy, das gerade eine Karte prüft und das Spiel lädt, kommt ein
  // paar Sekunden lang nicht zum Antworten und flöge sonst raus. Die Prüfpakete beantwortet der Browser auch dann.)
  const ABRISS = 5000;
  function horche(v, weg) {
    const pruefe = () => { if (!v.zu && (v.sicher.readyState === 'closed' || ['failed', 'closed'].includes(v.pc.connectionState))) { schliesse(v); weg(); } };
    v.sicher.addEventListener('close', pruefe);
    v.pc.addEventListener('connectionstatechange', pruefe);
    let seit = 0; // seit wann „disconnected“
    const uhr = setInterval(() => {
      if (v.zu) return clearInterval(uhr);
      if (v.pc.connectionState !== 'disconnected' && v.pc.iceConnectionState !== 'disconnected') { seit = 0; return; }
      seit = seit || Date.now();
      if (Date.now() - seit > ABRISS) { clearInterval(uhr); schliesse(v); weg(); }
    }, 1000);
  }

  // ---------- Gastgeber ----------
  function eroeffne(ueberNetz = false) {
    if (rolle) verlasse();
    rolle = 'gastgeber'; ich = 0; drin = true; fern = !!ueberNetz && !!VERMITTLER;
    stand = { plaetze: [{ p: 0, da: null, name: meinName, art: eigeneArt() }], laeuft: null };
    bei.aenderung();
  }
  // Der Text der Einladung für den nächsten Gast. Bleibt gleich, bis jemand darüber hereingekommen ist.
  async function einladung() {
    if (rolle !== 'gastgeber') throw new Error('Erst den Multiplayer eröffnen.');
    if (gaeste.size + 1 >= MEISTE) throw new Error(`Der Multiplayer ist voll (${MEISTE} Spieler).`);
    if (!offen) {
      if (fern) await vorbereiteFern();
      if (rolle !== 'gastgeber') throw new Error('Multiplayer beendet.');
      const v = neueVerbindung();
      await v.pc.setLocalDescription(await v.pc.createOffer());
      await gesammelt(v.pc);
      v.code = alsCode(v.pc.localDescription.sdp, 'o');
      if (rolle !== 'gastgeber') { schliesse(v); throw new Error('Multiplayer beendet.'); }
      if (offen) schliesse(v); else offen = v; // zwei Aufrufe zugleich: die erste Einladung gilt
    }
    return offen.code;
  }
  async function nimmAntwort(code, fragen = false) {
    const antwort = ausCode(code);
    if (antwort.type !== 'answer') throw new Error('Das ist eine Einladung. Hier gehört die Antwort des Gastes hin.');
    const v = offen;
    if (!v) throw new Error('Keine Einladung offen.');
    if (!antwortPasst(code)) throw new Error('Diese Antwort gehört zu einer älteren Einladung.');
    offen = null;
    try { await v.pc.setRemoteDescription(antwort); await geoeffnet(v, code); }
    catch (e) { schliesse(v); throw e; }
    if (rolle !== 'gastgeber') { schliesse(v); throw new Error('Multiplayer beendet.'); }
    const gastName = fragen ? await lassHerein(v) : '';
    let platz = 1;
    while (gaeste.has(platz)) platz++;
    v.platz = platz; gaeste.set(platz, v);
    stand.plaetze.push({ p: platz, da: null, name: gastName }); stand.plaetze.sort((a, b) => a.p - b.p);
    v.sicher.addEventListener('message', (e) => vomGast(v, 'sicher', e.data));
    v.schnell.addEventListener('message', (e) => vomGast(v, 'schnell', e.data));
    horche(v, () => gastWeg(v));
    steuere(v, { k: 'hallo', platz });
    verkuende();
    return platz;
  }
  // Gast über Zahlencode oder Link: erst nach seinem Namen fragen, dann entscheidet der Gastgeber. Wirft, wenn nicht.
  async function lassHerein(v) {
    // Auf den Namen höchstens 5 Sekunden warten (ältere CoMsolen nennen keinen). Kommt er später, solange der
    // Gastgeber noch überlegt (übers Internet dauert es manchmal), steht er danach trotzdem in der Frage.
    let gastName = '', erst = null;
    const hoer = (e) => { // nur den Namen, sonst nichts, solange er vor der Tür steht
      if (typeof e.data !== 'string' || e.data[0] !== 'K') return;
      let k; try { k = JSON.parse(e.data.slice(1)); } catch { return; }
      if (!k || k.k !== 'name' || !sauber(k.name)) return;
      gastName = sauber(k.name);
      if (erst) { const f = erst; erst = null; f(); } else bei.nameVorDerTuer(gastName);
    };
    v.sicher.addEventListener('message', hoer);
    await new Promise((ok) => { erst = ok; setTimeout(() => { if (erst) { erst = null; ok(); } }, 5000); steuere(v, { k: 'warte' }); });
    let weg = false;
    const zu = () => { weg = true; };
    v.sicher.addEventListener('close', zu, { once: true });
    const ja = !weg && await bei.frage(gastName);
    v.sicher.removeEventListener('close', zu); v.sicher.removeEventListener('message', hoer);
    if (rolle !== 'gastgeber') { schliesse(v); throw new Error('Multiplayer beendet.'); }
    if (!ja || weg || v.sicher.readyState !== 'open') {
      steuere(v, { k: 'abgelehnt' });
      setTimeout(() => schliesse(v), 500); // kurz warten, damit die Absage noch ankommt
      throw new Error(weg ? 'Der Gast ist wieder weg.' : `${gastName || 'Der Gast'} bleibt draußen.`);
    }
    return gastName;
  }
  // Gehört diese Antwort zur Einladung, die gerade gezeigt wird? (Sonst hängt noch ein alter Code vor der Kamera.)
  const antwortPasst = (code) => !!offen && /^CR1\|a/.test(code) && String(code).trim().split('|')[6] === offen.code.split('|')[2];
  function gastWeg(v) {
    if (gaeste.get(v.platz) !== v) return;
    gaeste.delete(v.platz); fremdePads.delete(v.platz); schliesse(v);
    stand.plaetze = stand.plaetze.filter((x) => x.p !== v.platz);
    verkuende();
    if (anlauf) { anlauf.fehlt.delete(v.platz); pruefeAnlauf(); }
  }
  // Allen sagen, wer da ist und was läuft
  function verkuende() {
    for (const v of gaeste.values()) steuere(v, { k: 'stand', stand });
    meldeAbgaenge(stand);
    bei.aenderung();
  }
  // Wer ist seit dem letzten Stand gegangen, aus der Runde oder aus dem laufenden Spiel? (Den Gastgeber meldet
  // der Gast selbst: Geht der, ist die Runde zu Ende.)
  let zuletzt = null;
  function meldeAbgaenge(neu) {
    const alt = zuletzt; zuletzt = neu && JSON.parse(JSON.stringify(neu));
    if (!alt || !neu) return;
    for (const x of alt.plaetze) {
      if (x.p === ich || x.p === 0) continue;
      const jetzt = neu.plaetze.find((y) => y.p === x.p);
      const wer = x.name || `Platz ${x.p + 1}`;
      if (!jetzt) bei.melde(`${wer} hat den Multiplayer verlassen`);
      else if (x.da && x.da === alt.laeuft && neu.laeuft === alt.laeuft && !jetzt.da) bei.melde(`${wer} hat das Spiel verlassen`);
    }
  }
  function vomGast(v, kanal, text) {
    if (typeof text !== 'string' || gaeste.get(v.platz) !== v) return;
    if (text[0] === 'K') { let k; try { k = JSON.parse(text.slice(1)); } catch { return; } return steuerungVomGast(v, k || {}); }
    if (text[0] === 'P') return nimmPad(v, text);
    if (text[0] !== 'D') return;
    const strich = text.indexOf('|'), an = text.slice(text.indexOf(',') + 1, strich);
    if (strich < 0) return;
    const weiter = 'D' + v.platz + ',' + an + text.slice(strich);
    if (an === '') { for (const g of gaeste.values()) if (g !== v) schicke(g[kanal], weiter); bei.daten(text.slice(strich + 1), v.platz); }
    else if (+an === 0) bei.daten(text.slice(strich + 1), v.platz);
    else schicke(gaeste.get(+an)?.[kanal], weiter);
  }
  function steuerungVomGast(v, k) {
    const platz = stand.plaetze.find((x) => x.p === v.platz);
    if (k.k === 'da') { platz.da = stand.laeuft && k.id === stand.laeuft ? k.id : null; verkuende(); }
    else if (k.k === 'pause') pausiere(!!k.an, v.platz);
    else if (k.k === 'name') { const neu = !platz.name; platz.name = sauber(k.name); platz.art = gueltig(k.art); if (platz.art !== 'beides') platz.da = null; verkuende(); pflegeFilm(); pflegeSeiten(); if (neu && platz.name) bei.melde(`${platz.name} ist dabei`); }
    else if (k.k === 'taste') { if (platz.art !== 'schirm') bei.taste(String(k.was)); }
    else if (k.k === 'film' && k.d) nimmFilm(v, k.d);
    else if (k.k === 'handy') { if (v.seite && platz.art === 'steuer') bei.vonHandy(String(k.d), v.platz); }
    else if (k.k === 'tschuess') gastWeg(v);
    else if (anlauf && k.id === anlauf.id) {
      if (k.k === 'brauche') sendeKarte(v, anlauf);
      if (k.k === 'habe') { anlauf.fehlt.delete(v.platz); pruefeAnlauf(); }
      if (k.k === 'kannNicht') { anlauf.fehlt.delete(v.platz); bei.melde(`${name(v.platz)}: ${String(k.grund || 'Karte fehlt').slice(0, 60)}`); pruefeAnlauf(); }
    }
  }
  // Ein Spiel für alle starten: Wer die Karte nicht (in dieser Version) hat, bekommt sie vorher geschickt
  function starteFuerAlle(id, version, datei) {
    if (rolle !== 'gastgeber' || anlauf) return;
    anlauf = { id, version: String(version ?? ''), datei, fehlt: new Set([...gaeste.keys()].filter((p) => art(p) === 'beides')) }; // Controller und Bildschirme brauchen keine Karte
    for (const v of gaeste.values()) if (anlauf.fehlt.has(v.platz)) steuere(v, { k: 'start', id, version: anlauf.version });
    pruefeAnlauf();
  }
  function pruefeAnlauf() {
    if (!anlauf) return;
    if (anlauf.fehlt.size) return bei.fortschritt(`WARTE AUF ${anlauf.fehlt.size} MITSPIELER`);
    const { id } = anlauf; anlauf = null;
    bei.fortschritt(null);
    stand.laeuft = id; stand.plaetze[0].da = id; stand.pause = null;
    for (const v of gaeste.values()) steuere(v, { k: 'los', id });
    bei.aenderung(); bei.starte(id);
  }
  function brichAb() {
    if (!anlauf) return false;
    for (const v of gaeste.values()) steuere(v, { k: 'abbruch', id: anlauf.id });
    anlauf = null; bei.fortschritt(null);
    return true;
  }
  async function sendeKarte(v, a) {
    const datei = a.datei;
    steuere(v, { k: 'karte', id: a.id, groesse: datei.size });
    const k = v.sicher; k.bufferedAmountLowThreshold = STUECK * 8;
    for (let ab = 0; ab < datei.size; ab += STUECK) {
      if (k.readyState !== 'open' || anlauf !== a) return;
      if (k.bufferedAmount > STUECK * 32) await new Promise((ok) => { k.addEventListener('bufferedamountlow', ok, { once: true }); setTimeout(ok, 2000); });
      const stueck = await datei.slice(ab, ab + STUECK).arrayBuffer();
      try { k.send(stueck); } catch { return; }
    }
    steuere(v, { k: 'karteEnde', id: a.id });
  }

  // ---------- Gast ----------
  // Nimmt die Einladung des Gastgebers und gibt die Antwort zurück, die der Gastgeber scannen muss
  async function tritBei(code, zahl) {
    const angebot = ausCode(code);
    if (angebot.type !== 'offer') throw new Error('Das ist eine Antwort. Hier gehört die Einladung des Gastgebers hin.');
    if (rolle) verlasse();
    const ueberNetz = /^i$|^pi$/.test(String(code).trim().split('|')[1].slice(1));
    if (ueberNetz) eisListe = (zahl && await holeEis(zahl)) || eisListe || STUN;
    fern = ueberNetz;
    const v = neueVerbindung();
    rolle = 'gast'; drin = false; leitung = v; stand = null;
    try {
      // Übers Internet bekommt der Browser die Adressen des Gastgebers erst, wenn er seine eigenen gesammelt hat:
      // Kennt Chrome sie vorher, lässt er in der Antwort die Adressen von außen (STUN, TURN) weg. Ohne die kann
      // der Gastgeber den Gast nicht erreichen, auch nicht über TURN (das lässt nur bekannte Adressen durch).
      const zeilen = angebot.sdp.split('\r\n'), wege = fern ? zeilen.filter((z) => z.startsWith('a=candidate:')) : [];
      await v.pc.setRemoteDescription(fern ? { type: 'offer', sdp: zeilen.filter((z) => !wege.includes(z)).join('\r\n') } : angebot);
      await v.pc.setLocalDescription(await v.pc.createAnswer());
      await gesammelt(v.pc);
      v.code = alsCode(v.pc.localDescription.sdp, 'a', String(code).trim().split('|')[2]);
      for (const z of wege) await v.pc.addIceCandidate({ candidate: z.slice(2), sdpMid: '0', sdpMLineIndex: 0 }).catch(() => {});
    } catch (e) { if (leitung === v) verlasse(); throw e; }
    v.sicher.addEventListener('message', (e) => vomGastgeber(v, e.data));
    v.schnell.addEventListener('message', (e) => vomGastgeber(v, e.data));
    horche(v, () => { if (leitung !== v) return; const war = drin, wer = gastgeberName(); raeumeAuf(); if (war) bei.beende(`Verbindung zu ${wer} weg. Der Multiplayer ist zu Ende`, true); bei.aenderung(); });
    return v.code;
  }
  function vomGastgeber(v, was) {
    if (leitung !== v) return;
    if (typeof was !== 'string') { // ein Stück Karte
      if (!empfang) return;
      empfang.stuecke.push(was); empfang.da += was.byteLength;
      if (empfang.da > 31 * 1048576) { empfang = null; return; }
      return bei.fortschritt(`KARTE KOMMT ${Math.min(99, Math.floor(100 * empfang.da / Math.max(1, empfang.groesse)))}%`);
    }
    if (was[0] === 'D') {
      const strich = was.indexOf('|');
      if (strich > 0 && drin) bei.daten(was.slice(strich + 1), parseInt(was.slice(1), 10) || 0);
      return;
    }
    if (was[0] !== 'K') return;
    let k; try { k = JSON.parse(was.slice(1)) || {}; } catch { return; }
    if (k.k === 'warte') { // den Namen schicken, sobald die eigene Leitung offen ist (sonst ginge er verloren)
      wartet = true; const sag = () => steuere(v, { k: 'name', name: meinName, art: meineArt });
      if (v.sicher.readyState === 'open') sag(); else v.sicher.addEventListener('open', sag, { once: true });
      bei.aenderung();
    }
    else if (k.k === 'abgelehnt') { const wer = gastgeberName(); raeumeAuf(); bei.draussen(`${wer} hat dich nicht reingelassen`); bei.aenderung(); }
    else if (k.k === 'hallo') { ich = +k.platz; drin = true; wartet = false; steuere(v, { k: 'name', name: meinName, art: meineArt }); }
    else if (k.k === 'stand' && k.stand && Array.isArray(k.stand.plaetze)) { stand = k.stand; meldeAbgaenge(stand); bei.aenderung(); }
    else if (k.k === 'start') {
      if (bei.hatKarte(k.id, k.version)) steuere(v, { k: 'habe', id: k.id });
      else { steuere(v, { k: 'brauche', id: k.id }); bei.fortschritt('KARTE KOMMT'); }
    }
    else if (k.k === 'karte') empfang = { id: k.id, groesse: +k.groesse || 0, stuecke: [], da: 0 };
    else if (k.k === 'karteEnde' && empfang && empfang.id === k.id) {
      const e = empfang; empfang = null;
      bei.nimmKarte(new File(e.stuecke, e.id + '.spiel.png'), e.id)
        .then(() => steuere(v, { k: 'habe', id: e.id }), (f) => { bei.fortschritt(null); bei.melde(f.message); steuere(v, { k: 'kannNicht', id: e.id, grund: f.message }); });
    }
    else if (k.k === 'los') { bei.fortschritt(null); if (stand) stand.laeuft = k.id; if (meineArt === 'beides' && bei.hatKarte(k.id)) bei.starte(k.id); }
    else if (k.k === 'film' && k.d) nimmFilm(v, k.d);
    else if (k.k === 'seite') bei.seite(typeof k.html === 'string' ? k.html : null);
    else if (k.k === 'handy') bei.anSeite(String(k.d));
    else if (k.k === 'abbruch') { empfang = null; bei.fortschritt(null); }
    else if (k.k === 'ende') { if (stand) stand.laeuft = null; bei.beende(`${gastgeberName()} hat das Spiel beendet`, false); bei.aenderung(); }
    else if (k.k === 'aus') { const wer = gastgeberName(); raeumeAuf(); bei.beende(`${wer} hat den Multiplayer beendet`, true); bei.aenderung(); }
  }

  // ---------- Zahlencode über den Vermittler ----------
  async function frage(methode, pfad, daten, schluessel) {
    let a;
    try {
      a = await fetch(VERMITTLER.replace(/\/$/, '') + pfad, {
        method: methode, cache: 'no-store', signal: AbortSignal.timeout?.(8000),
        headers: { ...(daten ? { 'Content-Type': 'application/json' } : {}), ...(schluessel ? { Authorization: 'Bearer ' + schluessel } : {}) },
        body: daten ? JSON.stringify(daten) : undefined,
      });
    } catch { throw new Error('Kein Internet für den Zahlencode.'); }
    let inhalt = null;
    if (a.status === 200) try { inhalt = await a.json(); } catch { /* leer */ }
    return { status: a.status, inhalt };
  }
  // Übers Internet: Helfer zum Verbinden holen (STUN/TURN). Ohne Antwort bleibt es beim freien STUN von Cloudflare.
  const STUN = [{ urls: ['stun:stun.cloudflare.com:3478'] }];
  async function holeEis(zahl) {
    try {
      const a = await frage('GET', '/runde/' + encodeURIComponent(zahl) + '/eis');
      return a.status === 200 && a.inhalt && Array.isArray(a.inhalt.iceServers) && a.inhalt.iceServers.length ? a.inhalt.iceServers : null;
    } catch { return null; }
  }
  // Gastgeber übers Internet: vor der ersten Einladung eine sechsstellige Zahl und die Helfer holen
  async function vorbereiteFern() {
    if (!nummer) {
      const a = await frage('POST', '/runde', { lang: true });
      if (a.status !== 200 || !a.inhalt) throw new Error('Der Vermittler gibt gerade keine Zahl.');
      if (rolle !== 'gastgeber') return;
      nummer = { zahl: String(a.inhalt.zahl), schluessel: a.inhalt.schluessel, einladung: null };
      eisListe = null;
    }
    if (!eisListe) eisListe = (await holeEis(nummer.zahl)) || STUN;
  }
  // Gastgeber: die Einladung, die gerade gezeigt wird, unter der Zahl der Runde ablegen. Gibt die Zahl zurück.
  async function zahlcode() {
    if (!VERMITTLER || rolle !== 'gastgeber' || !offen) return null;
    const einladung = offen.code;
    if (nummer && nummer.einladung === einladung) return nummer.zahl;
    if (nummer) {
      const a = await frage('PUT', '/runde/' + nummer.zahl, { einladung }, nummer.schluessel);
      if (a.status === 204) { nummer.einladung = einladung; return nummer.zahl; }
      nummer = null; // die Runde ist beim Vermittler abgelaufen: eine neue Zahl holen
    }
    if (fern) { // übers Internet bleibt es bei einer langen Zahl (die Helfer von vorhin gelten weiter)
      const a = await frage('POST', '/runde', { lang: true });
      if (a.status !== 200 || !a.inhalt) throw new Error('Der Vermittler gibt gerade keine Zahl.');
      if (rolle !== 'gastgeber') return null;
      nummer = { zahl: String(a.inhalt.zahl), schluessel: a.inhalt.schluessel, einladung: null };
      return zahlcode();
    }
    const a = await frage('POST', '/runde', { einladung });
    if (a.status !== 200 || !a.inhalt) throw new Error('Der Vermittler gibt gerade keine Zahl.');
    if (rolle !== 'gastgeber') return null;
    nummer = { zahl: String(a.inhalt.zahl), schluessel: a.inhalt.schluessel, einladung };
    return nummer.zahl;
  }
  // Gastgeber: Hat ein Gast über die Zahl geantwortet? Gibt seine Antwort zurück oder null.
  async function holeAntwort() {
    if (!nummer || !offen || nummer.einladung !== offen.code) return null;
    const a = await frage('GET', '/runde/' + nummer.zahl + '/antwort', null, nummer.schluessel);
    if (a.status === 404) { nummer = null; return null; }
    if (a.status !== 200 || !a.inhalt) return null;
    if (antwortPasst(a.inhalt.antwort)) return a.inhalt.antwort;
    // Ein Gast hat noch auf die vorige Einladung geantwortet. Liegen bleiben darf das nicht, sonst kommt niemand mehr
    // herein: Beim nächsten Mal legt zahlcode() die Einladung neu ab, das räumt die alte Antwort weg.
    if (nummer) nummer.einladung = null;
    return null;
  }
  // Gast: mit der Zahl beitreten. Kommt gerade ein anderer Gast herein, kurz warten und es noch einmal versuchen.
  // Der Gastgeber lässt sich beim anderen vielleicht Zeit (Tür: bis zu einer Minute), darum GEDULD Millisekunden lang,
  // und wieder von vorn, sobald eine neue Einladung da ist.
  const GEDULD = 120000;
  let zahlLauf = 0; // zählt hoch, wenn der Spieler abbricht: ein laufender Versuch hört dann auf
  let ansteht = false; // beim Gast: ein anderer kommt gerade herein, ich bin danach dran
  async function tritBeiMitZahl(zahl) {
    if (!VERMITTLER) throw new Error('Kein Vermittler eingerichtet.');
    let letzte = null, seit = 0; // letzte: die Einladung, auf die ich seit „seit“ schon geantwortet habe
    const lauf = ++zahlLauf, weiter = () => { if (lauf !== zahlLauf) throw new Error('abgebrochen'); };
    ansteht = false;
    for (let bis = Date.now() + 21000; Date.now() < bis;) {
      const a = await frage('GET', '/runde/' + encodeURIComponent(zahl)); weiter();
      if (a.status === 404) throw new Error('Diesen Multiplayer gibt es nicht. Zahl richtig?');
      if (a.status === 204) { await new Promise((ok) => setTimeout(ok, 1500)); weiter(); continue; } // die Einladung kommt gleich
      if (a.status !== 200 || !a.inhalt) throw new Error('Der Vermittler antwortet nicht richtig.');
      if (a.inhalt.einladung !== letzte || Date.now() - seit > 20000) { // dieselbe nach einer Weile noch einmal: Vielleicht ist sie wieder frei
        letzte = a.inhalt.einladung; seit = Date.now(); ansteht = false;
        const antwort = await tritBei(letzte, zahl); weiter();
        // Das Sammeln der Adressen dauert ein paar Sekunden. Gilt inzwischen eine neue Einladung (ein anderer war
        // schneller), passt meine Antwort nicht mehr: gleich auf die neue antworten.
        const jetzt = await frage('GET', '/runde/' + encodeURIComponent(zahl)); weiter();
        if (jetzt.status === 200 && jetzt.inhalt && jetzt.inhalt.einladung !== letzte) { bis = Date.now() + GEDULD; verlasse(); continue; }
        const b = await frage('POST', '/runde/' + encodeURIComponent(zahl) + '/antwort', { antwort }); weiter();
        if (b.status === 204) return;
        if (b.status !== 409) { verlasse(); throw new Error('Der Vermittler nimmt die Antwort nicht an.'); }
        ansteht = true; bis = Date.now() + GEDULD;
        verlasse(); // da war jemand schneller: auf die nächste Einladung des Gastgebers warten
      }
      await new Promise((ok) => setTimeout(ok, 1500)); weiter();
    }
    throw new Error('Der Gastgeber meldet sich nicht. Ist sein Multiplayer offen?');
  }
  function vergissZahl() {
    if (!nummer) return;
    const n = nummer; nummer = null;
    try { fetch(VERMITTLER.replace(/\/$/, '') + '/runde/' + n.zahl, { method: 'DELETE', keepalive: true, headers: { Authorization: 'Bearer ' + n.schluessel } }).catch(() => {}); } catch { /* egal */ }
  }

  // ---------- Für beide ----------
  function raeumeAuf() {
    vergissZahl();
    for (const v of gaeste.values()) schliesse(v);
    if (rolle === 'gast') bei.seite(null);
    gaeste.clear(); fremdePads.clear(); schliesse(offen); schliesse(leitung);
    offen = leitung = anlauf = empfang = stand = zuletzt = null; rolle = null; drin = false; wartet = false; ich = 0; fern = false;
    bei.fortschritt(null);
  }
  // Runde verlassen (Gast) oder auflösen (Gastgeber)
  function verlasse() {
    if (!rolle) return;
    if (rolle === 'gastgeber') for (const v of gaeste.values()) steuere(v, { k: 'aus' });
    else steuere(leitung, { k: 'tschuess' });
    raeumeAuf(); bei.aenderung();
  }
  // Gemeinsame Pause: Hält einer das Spiel der Runde an, steht es für alle still. Weiter geht es, wenn irgendwer
  // weiterspielt (sonst säßen alle fest, wenn der, der angehalten hat, weg ist). Der Gastgeber führt die Pause im
  // Stand, alle CoMsolen richten sich danach (index.html bei aenderung).
  function pausiere(an, von = ich) {
    if (!drin || !stand || !stand.laeuft) return;
    if (rolle === 'gast') { stand.pause = an ? ich : null; return steuere(leitung, { k: 'pause', an }); }
    stand.pause = an ? von : null;
    verkuende();
  }
  // Diese CoMsole spielt jetzt die Karte id in der Runde (oder keine mehr: id = null)
  function da(id) {
    if (!drin || !stand) return;
    if (rolle === 'gastgeber') {
      if (stand.plaetze[0].da === id) return;
      stand.plaetze[0].da = id;
      if (!id && stand.laeuft) { stand.laeuft = null; stand.pause = null; for (const x of stand.plaetze) x.da = null; for (const v of gaeste.values()) steuere(v, { k: 'ende' }); }
      verkuende();
    } else steuere(leitung, { k: 'da', id });
  }
  // Daten eines Spiels verschicken: text an alle anderen oder nur an einen Platz
  function sende(text, an, schnell) {
    if (!drin) return;
    const ziel = an == null ? '' : String(an | 0), kanal = schnell ? 'schnell' : 'sicher';
    if (rolle === 'gast') return schicke(leitung[kanal], 'D,' + ziel + '|' + text);
    const paket = 'D0,' + ziel + '|' + text;
    if (ziel === '') for (const v of gaeste.values()) schicke(v[kanal], paket);
    else schicke(gaeste.get(+ziel)?.[kanal], paket);
  }
  addEventListener('pagehide', () => verlasse());

  // ---------- QR-Code zeigen und mit der Kamera lesen ----------
  function maleQr(canvas, code) {
    const m = QR.schreibe(code, 'raw', { ecc: 'low', border: 3 }), n = m.length; // mit hellem Rand, sonst findet ihn die Kamera schlecht
    const p = Math.max(3, Math.floor(900 / n));
    canvas.width = canvas.height = n * p;
    const c = canvas.getContext('2d');
    c.fillStyle = '#fff'; c.fillRect(0, 0, canvas.width, canvas.height);
    c.fillStyle = '#10140c';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m[y][x]) c.fillRect(x * p, y * p, p, p);
  }
  // Sucht im Kamerabild nach einem Code der Runde (und nur nach einem, für den passt(code) gilt).
  // Gibt eine Funktion zurück, die die Suche beendet.
  function scanne(video, gefunden, passt = (t) => t.startsWith('CR1|')) {
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    let an = true, kenner = null; // kenner: der Leser des Browsers, wo es einen gibt. Er liest auch unscharfe Bilder gut.
    try {
      BarcodeDetector.getSupportedFormats().then((f) => { if (f.includes('qr_code')) kenner = new BarcodeDetector({ formats: ['qr_code'] }); }, () => {});
    } catch { /* dieser Browser hat keinen */ }
    const lauf = async () => {
      if (!an) return;
      // Safari hält ein Kamerabild an, das unsichtbar gestartet wurde. Dann stünde hier für immer dasselbe Bild.
      if (video.paused) video.play().catch(() => {});
      if (video.readyState >= 2 && video.videoWidth) {
        // Nur das Quadrat in der Mitte, das der Spieler auch sieht, und das so scharf, wie die Kamera es liefert
        const s = Math.min(video.videoWidth, video.videoHeight), g = Math.min(s, 1080);
        c.width = c.height = g;
        x.drawImage(video, (video.videoWidth - s) / 2, (video.videoHeight - s) / 2, s, s, 0, 0, g, g);
        const texte = [];
        if (kenner) try { for (const f of await kenner.detect(c)) texte.push(f.rawValue); } catch { /* dann der eigene Leser */ }
        if (!texte.length) try { texte.push(QR.lies(x.getImageData(0, 0, g, g))); } catch { /* in diesem Bild war kein Code */ }
        const text = texte.find((t) => t && passt(t)); // Codes der Runde (CR1|…) oder ein Internet-Link, je nach passt
        if (text && an) { an = false; return gefunden(text); }
      }
      setTimeout(lauf, 120);
    };
    lauf();
    return () => { an = false; };
  }

  return {
    bei, eroeffne, einladung, nimmAntwort, tritBei, verlasse, starteFuerAlle, brichAb, da, pausiere, sende, setzeName, name, setzeArt, art, meineArt: () => eigeneArt(), sendePad, pads, setzeSeite, sendeHandy, steuerTaste, zeigt, siehtMit: () => rolle === 'gast' && drin && siehtMit(ich),
    meinName: () => meinName, maleQr, scanne, antwortPasst,
    zahlcode, holeAntwort, tritBeiMitZahl, lassZahl: () => { zahlLauf++; }, mitZahl: () => !!VERMITTLER, zahl: () => (nummer ? nummer.zahl : null),
    hatEinladung: () => !!offen, ansteht: () => ansteht,
    geht: () => typeof RTCPeerConnection === 'function', fern: () => fern,
    // Gast übers Internet: was bei einem Fehlschlag auf den Bildschirm kommt
    diagnose: () => (leitung ? (hatTurn() ? 'MIT' : 'OHNE') + ' TURN · ICH ' + wege(leitung.code) + ' · ' + (leitung.pc.iceConnectionState || '').toUpperCase() : ''),
    rolle: () => rolle, ich: () => ich, drin: () => drin, wartet: () => wartet, stand: () => (drin ? stand : null),
    antwort: () => (rolle === 'gast' && leitung ? leitung.code : null),
    verteilt: () => !!anlauf,
  };
})();
