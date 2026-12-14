# Vermittler für den Zahlencode

Mit Kamera koppeln zwei CoMsolen über QR-Codes, ganz ohne Internet. Geräte ohne Kamera (Computer, Hardware-CoMsole) nehmen den **Zahlencode**: Der Gastgeber zeigt vier Ziffern, der Gast tippt sie ein. Dafür braucht es diesen kleinen Dienst im Internet, der Einladung und Antwort kurz aufbewahrt.

- Er sieht nur die beiden Koppel-Texte (darin: Adressen der Geräte im WLAN und ein Schlüssel-Fingerabdruck), keine Spiele und keine Spieldaten.
- Er merkt sich alles nur im Arbeitsspeicher, höchstens 15 Minuten.
- Das Spiel selbst läuft danach direkt zwischen den Geräten. Beide müssen weiter im selben WLAN sein.

Solange in `docs/runde.js` bei `VERMITTLER` nichts eingetragen ist, gibt es in der CoMsole keinen Zahlencode, nur den QR-Code.

## Einrichten (einmal, kostenlos)

Braucht ein Konto bei Cloudflare und Node.js.

```bash
cd werkzeug/vermittler
npx wrangler login      # öffnet den Browser
npx wrangler deploy     # zeigt am Ende die Adresse, z. B. https://comsole-vermittler.NAME.workers.dev
```

Die Adresse in `docs/runde.js` eintragen und veröffentlichen:

```js
const VERMITTLER = 'https://comsole-vermittler.NAME.workers.dev';
```

Prüfen: `curl -X POST https://…/runde -d '{"einladung":"CR1|o|test"}'` antwortet mit einer Zahl.

Der Dienst ist noch nie bei Cloudflare gelaufen, nur lokal. Falls `wrangler deploy` an der `wrangler.toml` etwas bemängelt (Cloudflare ändert die Angaben für Durable Objects gelegentlich), dort nachbessern.

## Runde übers Internet

Derselbe Vermittler macht auch die Runde mit Freunden woanders möglich (in der CoMsole: **MULTIPLAYER → Freunde einladen → Woanders**). Der Gastgeber bekommt einen sechsstelligen Internet-Code und einen Link (`…/comsole/?runde=123456`), den er per WhatsApp & Co. verschickt. Wer ihn öffnet, gibt seinen Namen ein und ist drin. Der Gastgeber bleibt die Mitte der Runde, die Spieldaten laufen direkt zwischen den Geräten.

Damit sich die Geräte durch die Router finden, holt die CoMsole beim Vermittler Verbindungshelfer (`/runde/<zahl>/eis`):

- **STUN** (frei, von Cloudflare): reicht bei den meisten Heimnetzen.
- **TURN** (optional): für Netze, in denen sich zwei Geräte nicht direkt erreichen, oft Handys im Mobilfunk. Dann laufen die Daten über Cloudflare. Einrichten: im Cloudflare-Dashboard unter **Realtime → TURN Server** einen Schlüssel anlegen und beide Werte als Geheimnis hinterlegen:

```bash
npx wrangler secret put TURN_ID      # die „Turn Token ID“
npx wrangler secret put TURN_TOKEN   # das „API Token“
```

Der Vermittler gibt die TURN-Zugangsdaten nur an offene Runden übers Internet (sechsstellige Zahl) heraus, jeweils für sechs Stunden.

**Schutz vor Missbrauch:** Pro Adresse (IP) und Viertelstunde höchstens 30 neue Runden, 30 Fehlgriffe auf unbekannte Zahlen (gegen das Durchprobieren) und 30 Helfer-Abrufe (TURN kostet). Darüber antwortet er mit 429. Die Grenzen stehen oben in `worker.js` (`GRENZEN`). Den Ordner `.wrangler/`, den `wrangler` beim Deploy anlegt, nie committen: Er enthält Konto-ID und E-Mail.

## Lokal ausprobieren

```bash
node werkzeug/vermittler/lokal.mjs        # http://localhost:8787
```

Dann zum Testen `VERMITTLER = 'http://localhost:8787'` eintragen (nicht committen) und die CoMsole von `localhost` öffnen.

## Grenzen

- Vier Ziffern sind kein Geheimnis: Wer eine gerade offene Zahl errät, kann der Runde beitreten. Es geht um Spiele im selben WLAN, mehr Schutz gibt es bewusst nicht. Übers Internet sind es sechs Ziffern.
- Übers Internet kann nur beitreten, solange beim Gastgeber die Einladung offen ist (er fragt dann nach Antworten). Schließt er sie länger als 15 Minuten, gilt der Link nicht mehr und er bekommt beim nächsten Öffnen einen neuen.
- Der Gastgeber fragt alle zwei Sekunden nach, solange sein Koppel-Dialog offen ist. Im kostenlosen Tarif von Cloudflare (100 000 Anfragen am Tag) sind das gut 50 Stunden offener Dialog pro Tag.
- Es gibt keine Bremse gegen Dauerfeuer von einer Adresse. Bei Missbrauch in Cloudflare eine Rate-Limit-Regel davorsetzen.
