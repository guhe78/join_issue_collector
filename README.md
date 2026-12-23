# Join Issue Collector

Join ist ein webbasiertes Aufgabenmanagement-Projekt, das im Rahmen eines Gruppenprojekts entstanden ist. Die Anwendung verwaltet Aufgaben und Kontakte. Mit Join Issue Collector können Stakeholder über ein Formular zusätzliche Anfragen einreichen. Diese werden bis zum täglichen KI-Limit automatisch durch n8n und eine KI als Aufgaben in Firebase angelegt.

## Funktionen

- Benutzerregistrierung und Anmeldung sowie Gastzugang
- Aufgaben erstellen, bearbeiten und nach Status auf dem Board organisieren
- Kontakte verwalten und Aufgaben Personen zuweisen
- Zusammenfassung der Aufgaben auf der Uebersichtsseite
- Einreichen von Stakeholder-Anfragen über ein eigenes Formular
- Automatische Erfassung von Aufgaben per n8n und KI
- Manuelle Weiterleitung über E-Mail nach Erreichen des täglichen KI-Limits
- Anzeige des verbleibenden beziehungsweise verwendeten täglichen KI-Kontingents

Bei der Anmeldung eines Members wird dessen Kontakt anhand der E-Mail-Adresse
zugeordnet oder bei Bedarf angelegt. Eine Telefonnummer ist optional. Der eigene
Kontakt ist mit „(You)“ markiert; das Profil eines Task-Erstellers öffnet den
passenden Kontakt. Für die Zuordnung muss die E-Mail-Adresse eindeutig sein.
Ältere Tasks ohne Ersteller-E-Mail können nicht zugeordnet werden.

## Technologie

- HTML
- CSS
- JavaScript
- Firebase Realtime Database für Aufgaben, Kontakte und Benutzerdaten
- n8n und Google Gemini für die automatische Verarbeitung von Stakeholder-Anfragen

## Erweiterung: Stakeholder-Anfragen

Stakeholder können über die Startseite beziehungsweise die Seite `pages/issue_collector/stakeholder.html` eine Anfrage erstellen. Das Formular sammelt Name, E-Mail-Adresse, Betreff und Nachricht.

Pro Tag sind maximal 10 KI-Anfragen erlaubt. Die Anzeige zeigt die bereits verwendeten KI-Anfragen. Anfragen nach Erreichen des Limits werden nicht als KI-Aufgabe erstellt, sondern per E-Mail manuell an das Team weitergeleitet.

Der Ablauf ist:

1. Ein Stakeholder sendet das Formular an den Webhook `join_issue`.
2. n8n prüft den täglichen Zähler in der n8n Data Table `daily_quota`.
3. Solange das Limit nicht erreicht ist, analysiert Gemini Betreff und Nachricht.
4. Die erkannte Aufgabe wird mit Status `triage` in Firebase gespeichert.
5. Nach Erreichen des Limits sendet n8n die Anfrage per E-Mail an das Team.

Die Automatisierung muss separat eingerichtet werden. Dazu gehören der n8n-Workflow, die Gemini-Anbindung, SMTP für E-Mails, die Firebase-Verbindung und die n8n Data Table für das tägliche Limit.

## Projektstruktur

- `index.html`: Anmeldung und Einstieg in die Anwendung
- `pages/`: Seiten fuer Board, Aufgaben, Kontakte, Uebersicht und weitere Inhalte
- `pages/issue_collector/`: Seiten für Stakeholder-Anfragen
- `scripts/`: Anwendungslogik, UI, Services und Hilfsfunktionen
- `scripts/issue_collector/`: Formulardaten, Quotenanzeige und Stakeholder-Logik
- `scripts/ui/templates/issue_collector/`: Templates der Stakeholder-Seite
- `styles/` und `style.css`: Layout und Gestaltung
- `styles/issue_collector/`: Styles für Formular und Stakeholder-Seiten
- `assets/`: Bilder, Schriften und Favicons
- `n8n/`: exportierter n8n-Workflow für Analyse, Quota und E-Mail-Weiterleitung

## Starten

Das Frontend besteht aus statischen HTML-, CSS- und JavaScript-Dateien. Oeffne das Projekt ueber einen lokalen Webserver, damit Seiten und Skripte korrekt geladen werden. Fuer die laufende Anwendung muessen ausserdem die benoetigten Backend-Konfigurationen eingerichtet sein.

Die n8n-Konfiguration wird in `config.js` gepflegt:

- `WEBHOOK_URL`: Produktions-URL des Webhooks `join_issue`
- `QUOTA_URL`: Produktions-URL des Webhooks `quota`

Importiere `n8n/Contact Form - AI Request Analysis.json` in n8n, hinterlege dort die eigenen Gemini-, SMTP- und Firebase-Zugangsdaten und veröffentliche beide Webhooks. Passe anschließend die Produktions-URLs in `config.js` an.

Die Stakeholder-Seite und die Summary-Card `Email requests` laden den Quotenstand beim Öffnen und aktualisieren ihn danach alle 30 Sekunden. Die Card zeigt die genutzten KI-Anfragen, nicht die danach manuell weitergeleiteten Anfragen.
