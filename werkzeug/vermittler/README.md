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

## Lokal ausprobieren

```bash
node werkzeug/vermittler/lokal.mjs        # http://localhost:8787
```

Dann zum Testen `VERMITTLER = 'http://localhost:8787'` eintragen (nicht committen) und die CoMsole von `localhost` öffnen.

## Grenzen

- Vier Ziffern sind kein Geheimnis: Wer eine gerade offene Zahl errät, kann der Runde beitreten. Es geht um Spiele im selben WLAN, mehr Schutz gibt es bewusst nicht.
- Der Gastgeber fragt alle zwei Sekunden nach, solange sein Koppel-Dialog offen ist. Im kostenlosen Tarif von Cloudflare (100 000 Anfragen am Tag) sind das gut 50 Stunden offener Dialog pro Tag.
- Es gibt keine Bremse gegen Dauerfeuer von einer Adresse. Bei Missbrauch in Cloudflare eine Rate-Limit-Regel davorsetzen.
