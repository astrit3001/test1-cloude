# Unik Fliesen – Website-Optimierung (fliesenleger-rheine.de)

Stand: 30.11.2026 · Plattform: Wix · Audit von außen (ohne Wix-Zugang)

Labels: **[sicher]** = im Quelltext/auf der Seite geprüft · **[vermutlich]** = begründete Einschätzung, nicht gemessen

## Status Zugang
- Wix-Connector ist verbunden, das Konto hat aber **0 Seiten** [sicher]. Die Seite gehört einem anderen Wix-Konto
  oder du bist dort nur Mitarbeiter. Bis das gelöst ist, laufen alle Änderungen über den Wix-Editor (Anleitung unten).

## Priorität 1 – Recht & Vertrauen (sofort)
| # | Problem | Fundort | Lösung |
|---|---------|---------|--------|
| 1 | Impressum: „USt-IdNr., **z. B.** DE321725545“ – Vorlagentext [sicher] | /impressum | „USt-IdNr.: DE…“ (echte Nr. prüfen) |
| 2 | Impressum beruft sich auf „§ 5 TMG“ – TMG ist seit 14.05.2024 durch das DDG ersetzt [sicher] | /impressum | „Angaben gemäß § 5 DDG“ |
| 3 | Rechtsform widersprüchlich: Impressum „GmbH“, Startseite-Footer „UG (haftungsbeschränkt)“ [sicher] | Startseite | überall „Unik Fliesen GmbH“ |
| 4a | **Datenschutzseite enthält nur den Wix-Platzhaltertext** („muss angepasst werden …“) – keine echte Datenschutzerklärung [sicher laut Abruf] | /datenschutz | echte DSGVO-Erklärung (Generator, s. texte-zum-einfuegen.md §7) – höchstes Abmahnrisiko |
| 4 | Fremdbilder: Unsplash-/Wix-Stockfotos („Image by Jurre Houtkamp“, „A soffa…“) als Leistungsbilder [sicher] | Start, /innenraeume, /angebot | durch eigene Projektfotos ersetzen |

## Priorität 2 – Mehr Anfragen
| # | Problem | Lösung |
|---|---------|--------|
| 5 | Telefonnummer nicht anklickbar (`format-detection: telephone=no`, kein `tel:`-Link) [sicher] | Nummer als Link „tel:+4917662596394“, Button „Jetzt anrufen“ oben am Handy |
| 6 | /badezimmer und /innenraeume: nur Bilder, **kein Text**, Bilder ohne Beschreibung [sicher] | je 300–600 Wörter: Leistung, Ablauf, Region, Vorher/Nachher |
| 7 | „Bodenbeläge“ verlinkt auf die Startseite [sicher] | eigene Seite oder auf /angebot verlinken |
| 8 | Handy-Zoom gesperrt (`user-scalable=no`) [sicher] | Wix-Einstellung prüfen; schadet Barrierefreiheit |

## Priorität 3 – Google / SEO
| # | Problem | Lösung |
|---|---------|--------|
| 9 | Sitemap enthält Vorlagen-Seiten: general-5, general-clean, projects-7, single-project(-1), book-online, fliesen-1, info [sicher; Inhalt nur bei general-8/shop geprüft] | einzeln öffnen: leere löschen |
| 9a | **/general-8 ist eure echte Epoxidharz-Seite** (guter Inhalt), aber mit Vorlagen-URL [sicher] | URL ändern auf /epoxidharz-boden-rheine (Wix legt Weiterleitung an); Tippfehler „indieviduelle“, „Pommer“ |
| 9b | **Shop: rund 25 Fliesen mit „Preis 0,00 €“** [sicher] | Preise eintragen oder Text „Preis auf Anfrage“ / Produkte ausblenden |
| 10 | H1 Startseite „Außergewöhnliche Gestaltung & Renovierungen“ ohne „Fliesenleger Rheine“ [sicher] | z. B. „Fliesenleger in Rheine – Fliesen, Badsanierung & Mikrozement“ |
| 11 | Meta-Keywords „Business, tagline“ auf allen Seiten (Vorlagenrest) [sicher; SEO-Wirkung gering] | entfernen |
| 12 | Tippfehler: „Leistunen“, „weitere Leisungen“ (Start); „Sänitärbereich“, „Sillikonfuge“, „spezialisten“, „Terassen“ (/angebot) [sicher] | korrigieren |
| 13 | Bilddateinamen/Alt-Texte: „Ohne Titel.png“, „8b.jpg“, leere Alt-Texte [sicher] | beschreibende deutsche Alt-Texte („Bad mit Großformatfliesen, Rheine“) |
| 14 | Schema: Hausnummer-Format „284 Osnabrücker Straße“ [sicher] | „Osnabrücker Straße 284“, Telefon im Format +49 |

## Gut / bleibt
Seitentitel & Meta-Beschreibungen sind gut formuliert, LocalBusiness-Schema vorhanden, Impressum/Datenschutz verlinkt,
echte Kundenstimmen, WhatsApp-Chat, HRB & Geschäftsführer im Impressum [sicher].

## Nicht geprüft
Ladezeit/Core Web Vitals (Netz im Container gesperrt), Google-Unternehmensprofil, aktuelle Rankings, Datenschutzseite im Detail.
