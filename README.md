# laraundjohanna Website

Website der laraundjohanna GbR, Kreativstudio aus Hamburg.
Reines HTML, CSS und JavaScript, ohne externe Abhängigkeiten. Die statischen
Leistungsseiten werden vor dem Commit mit dem enthaltenen Node-Skript erzeugt.

Live: https://laraundjohanna.de
Hosting: Cloudflare Pages, Projekt `laraundjohanna-website`.

## Dateien

```
index.html          Startseite (alle Abschnitte)
impressum.html      Impressum
datenschutz.html    Datenschutzerklärung
css/style.css       Gestaltung inkl. Tag- und Nachtmodus
css/booking.css     Fenster für die Terminbuchung
content/service-pages.json  Einleitungen, Abläufe, Übungsbeispiele, Seitentitel und Links einzelner Leistungsseiten
js/data.js          INHALTE: Angebote, Pakete, Preise, Fragen & Antworten
js/main.js          Interaktion (Tag/Nacht, Menü, Galerie, Kontaktformular, FAQ)
css/service.css     Leistungsseiten und verlinkte Angebotskacheln
*.html             Zusätzlich je eine statische Seite pro Leistung
tools/build-service-pages.mjs  Erzeugt Leistungsseiten, Kacheln, FAQ und Sitemap
tools/check-service-content.py  Prüft wortgleiche Übernahme der abgestimmten Inhalte
js/booking.js       Microsoft Bookings-Terminbuchung im Fenster (Erstgespräch)
assets/img/         Galerie- und Teamfotos
assets/img/optimized/  WebP-Varianten für unterschiedliche Bildschirmgrößen
assets/fonts/       Schriften Anton, Instrument Serif, Space Grotesk (lokal, Lizenzen in LICENSES.txt)
assets/favicon.svg  Sonnen-Symbol als Favicon
```

## Inhalte ändern

- **Preise, Pakete, Angebote, FAQ:** die Quelle bleibt `js/data.js`. Danach
  `node tools/build-service-pages.mjs` ausführen und die erzeugten HTML-Dateien und
  `sitemap.xml` mit committen. Das Skript erzeugt die statischen Kacheln, Leistungsseiten,
  Footer-Liste und FAQ-Inhalte. Welche Felder es gibt, steht oben in der Inhaltsdatei.
  Die Website benötigt zur Darstellung der Pakete und FAQ kein JavaScript.
- **Einleitungen, Abläufe und Suchmaschinen-Texte der Leistungsseiten:** in `content/service-pages.json`. Danach `node tools/build-service-pages.mjs` ausführen. Preise, Pakete und FAQ bleiben in `js/data.js`.
- **Texte der Abschnitte (Hero, Über uns, Kontakt …):** direkt in `index.html`.
- **Galerie-Bilder:** Datei nach `assets/img/` legen und in `index.html` im Abschnitt
  `id="galerie"` eintragen. Bilder mit `tile--preview` erscheinen mobil in der Vorschau.
- **Texte ohne Gedankenstriche schreiben.**

## Bilder und Ladeleistung

Die Originalbilder in `assets/img/` bleiben erhalten. Die Galerie und das Teamfoto
verwenden WebP-Varianten mit `srcset`, passenden `sizes` und intrinsischen Abmessungen.
Die Galerie-Lightbox lädt bei Bedarf weiterhin das Originalbild; vor dem Öffnen
hat ihr Bild kein `src` und verursacht keinen unnötigen Download.

Nach einem Bildaustausch `node tools/optimize-images.mjs` ausführen, anschließend
`node tools/build-service-pages.mjs`. Nur das Optimierungsskript benötigt das lokale
Node-Modul `sharp`; alternativ lässt es sich über `SHARP_MODULE_PATH` bereitstellen.
Website und normales Erzeugen der Leistungsseiten benötigen es nicht. Originale
und erzeugte Varianten gemeinsam committen; Bildinhalte und Alternativtexte bleiben
bei der Optimierung unverändert.

## Terminbuchung

Alle Links mit `data-booking` öffnen die Buchungsseite
`https://bookings.cloud.microsoft/book/LaraundJohanna@laraundjohanna.de/s/DKfsBwotuEOi2_MOjWP2bg2?ismsaljsauthenabled` in einem Fenster (`js/booking.js`).
Microsoft Bookings wird erst geladen, wenn jemand das Fenster öffnet. Ohne JavaScript führt der
Link direkt zu Microsoft Bookings.

## Kontaktformular

„Paket anfragen“, „Bestandsaufnahme anfragen“, „Kickoff anfragen“ und „Nachricht schreiben“
öffnen das Kontakt-Popup. „Worum geht es?“ ist dabei passend vorausgefüllt.
Das Formular dient ausschließlich schriftlichen Anfragen; Terminbuchungen laufen
über die separaten Microsoft Bookings-Schaltflächen.

„Nachricht senden“ überträgt die Eingaben per HTTPS direkt an Form.taxi
(`https://form.taxi/s/46vfhlsv`). Der Empfänger ist im Form.taxi-Konto fest auf
`hallo@laraundjohanna.de` eingestellt. Keine SMTP-Zugangsdaten oder Verwaltungs-API-Keys
sind im Website-Code erforderlich. Die Sendeadresse ist für die öffentliche Einbindung gedacht.

Der kostenlose Free-Tarif umfasst aktuell 40 Sendungen pro Monat. Weitere Sendungen
werden laut Anbieter gespeichert, ihre Inhalte sind erst nach einem Upgrade einsehbar.
Keine automatische kostenpflichtige Umstellung einrichten. Auslastung regelmäßig im
Form.taxi-Panel prüfen. Domainfreigabe und Spamfilter sind aktiviert; das Formular
verwendet zusätzlich das Honeypot-Feld `_gotcha`. Spamordner im Panel beachten.

Erst HTTP-Erfolg plus `success: true` lösen die Bestätigung aus. Während des Sendens
werden erneute Klicks verhindert. Bei Fehler oder nach 25 Sekunden ohne Bestätigung
bleiben die Eingaben erhalten; es gibt keine automatische Wiederholung. Ein Timeout
kann auch auftreten, wenn die Anfrage bereits angenommen wurde, daher vor einem
neuen Versuch kurz warten. Auf Erfolg wird kein automatischer E-Mail-Eingang beim
Besucher versprochen. Direktantworten auf die Benachrichtigung gehen an das `email`-Feld.

## Tastatur und Cache

Kontakt und Galerie verwenden native modale `dialog`-Elemente. Pakete öffnen als
eigene Leistungsseiten. Escape schließt
nur das oberste Fenster; der Fokus kehrt zum Auslöser zurück. Die FAQ-Tabs unterstützen
Pfeiltasten, Home und End. Der Skip-Link fokussiert den vollständigen Hauptinhalt.

Bei weiteren Änderungen an CSS oder JavaScript die Versionskennung an den entsprechenden
Dateiverweisen in allen HTML-Seiten aktualisieren, damit alte Browser-Caches nicht
unterschiedliche Versionen kombinieren.

## Offen

- [ ] Vertragsgrundlagen für Microsoft 365 / Bookings / Teams prüfen. Eine Datenschutzerklärung ersetzt keine erforderliche Auftragsverarbeitungsvereinbarung.

LinkedIn und Instagram sind mit den bestätigten Studio-Profilen verlinkt. Laut Auskunft
der Gesellschafterinnen vom 17. November 2026 gibt es noch keine Umsatzsteuer-ID,
Wirtschafts-ID oder Eintragung im Gesellschaftsregister. Bei Erteilung nachtragen;
keine persönliche Steuer-ID oder gewöhnliche Steuernummer veröffentlichen.

## Lokal ansehen

```sh
python3 -m http.server 8080
```

## Automatische Veröffentlichung

Cloudflare Pages ist direkt mit diesem GitHub-Repository verbunden. Jeder Push bzw. Merge
auf `main` startet automatisch eine neue Produktionsveröffentlichung. Nach einem
erfolgreichen Deployment sind die Änderungen auf https://laraundjohanna.de live.

- Produktionsbranch: `main`
- Framework: None (statisches HTML)
- Build-Befehl: `exit 0`
- Ausgabeverzeichnis: `.` (Repository-Stamm)
- Pages-Adresse: https://laraundjohanna-website.pages.dev

Änderungen lassen sich über Branch und Pull Request vorbereiten. Der Merge auf `main`
veröffentlicht sie automatisch. Den Status zeigen Cloudflare unter **Deployments** und die
GitHub-Commit-Checks.

Bestehende Domain- und IONOS-E-Mail-Einstellungen beibehalten.

## Pflege

Rechtstexte anpassen, wenn sich Anbieterangaben, Hosting oder eingesetzte Dienste ändern
(z. B. beim Anschluss eines Formular-Dienstes). Noch zu prüfen sind gegebenenfalls bereits
erteilte Umsatzsteuer-/Wirtschafts-Identifikationsnummern und Registerangaben sowie die
bestehenden Auftragsverarbeitungsvereinbarungen. Keine Zugangsdaten, Vertragsunterlagen
oder internen Projektdateien hochladen.

## Anfragen und Buchungen den Seiten zuordnen

Das Kontaktformular enthält das Feld `anfrageseite` mit dem festen Pfad der Seite,
z. B. `/branding`. Form.taxi erhält das Feld erst zusammen mit einer abgeschickten
Anfrage. Erfolgreich gespeicherte Anfragen lassen sich im Form.taxi-Posteingang
oder dessen Export nach diesem Feld zuordnen. Angefangene oder fehlgeschlagene
Anfragen zählen nicht als bestätigte Kontakte.

Microsoft Bookings ersetzt die bisherige Cal.com-Buchung. Die Website übergibt keine UTM-Parameter und verspricht keine Zuordnung gebuchter Termine zur auslösenden Leistungsseite. Die Form.taxi-Zuordnung bleibt erhalten.

Die gemeinsame Bookings-Seite ist auf 30 Minuten, Onlinebesprechung per Teams und beide Mitarbeiter fest eingestellt: l@laraundjohanna.de und j@laraundjohanna.de. Beide Kalender beeinflussen die Verfügbarkeit; beide Mitarbeiter erhalten E-Mail-Benachrichtigungen. Die öffentliche Seite wurde mit verfügbaren Zeiten geprüft. Der tatsächliche Eingang der Einladungen muss bei einer Buchung geprüft werden.

Assessment-Antworten bleiben lokal und werden nach Zustimmung im Buchungsfenster zum Kopieren angezeigt. Die buchende Person fügt sie selbst in das Zusatzfeld ein. Keine Antworten werden in der URL übergeben.

## Social Media und Workshop-Beispiele

`/social-media` beschreibt Strategie, Inhalte und laufende Betreuung mit individuellem Angebot. Umfang und Preis werden vor dem Start vereinbart. Die Übungen auf `/ki-schulungen` sind mögliche Workshop-Inhalte, keine Kunden-Cases. Sie stehen als optionaler `examples`-Block in `content/service-pages.json`.

Der Seitengenerator ergänzt außerdem `Organization`-Daten mit dem Namen `laraundjohanna`, Website, E-Mail und den bestehenden Social-Profilen. Suchmaschinen-Sichtbarkeit oder KI-Zitate werden dadurch nicht garantiert. Die vorhandene robots.txt erlaubt Suchcrawler; HTTP-Prüfungen mit Googlebot-, Bingbot- und OAI-SearchBot-Kennung lieferten am 7. Dezember 2026 die Seite mit Status 200. Das ersetzt keine Prüfung von Zugriffen aus den tatsächlichen Crawler-IP-Netzen. Bing Webmaster Tools ist im GSC-Wizard-Konto noch nicht angebunden.

## Gemeinsamer Leistungspunkt Social Media & Kampagnen

`/social-media` bündelt zwei eigenständige Leistungen: Strategie und laufende Betreuung sowie Kampagnenkonzept und Creatives. Die Preise und Leistungsumfänge bleiben getrennt. Das Feld `groupedUnder` in `js/data.js` ordnet das Kampagnenangebot dem gemeinsamen Navigationspunkt zu; `navigationName` und `navigationShort` benennen diesen Punkt. Die `sections` in `content/service-pages.json` definieren die Abschnitte der gemeinsamen Seite.

Der Generator und `js/main.js` verwenden dieselbe Gruppierung für Startseitenkacheln, Footer, FAQ-Tabs und allgemeine Anfragen. Alle bisherigen Fragen und Pakete bleiben in der Inhaltsquelle erhalten. `_redirects` leitet die bisherige Kampagnenseite dauerhaft auf `/social-media#kampagnen` weiter; die Sitemap enthält nur die gemeinsame Seite. Cloudflare setzt die Weiterleitung beim Deployment um.
