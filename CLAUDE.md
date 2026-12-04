# Hinweise für Claude

- Das Spiel ist eine einzige Datei: `site/spiel.html`. Sie wird mit `python3 build.py` aus `src/` gebaut – nie direkt bearbeiten, sondern `src/` ändern und neu bauen.
- `build.py` schreibt auch `site/_build.txt` (Versionskennung); das Spiel fragt `/api/version` ab und bietet bei neuer Version das Neuladen an.
- `site/index.html` ist die Startseite (Vorstellung + Anmeldung), `site/verwaltung.html` die Zugangsverwaltung (nur Admin), Bilder in `site/img/`.
- Der Spielserver `site/_server/server.js` (Node, SQLite in Volume `ankick-data`) regelt Anmeldung, Zugänge und Spielstände (5 Plätze + Autosave je Zugang). `/spiel` und `/verwaltung` liefert er nur angemeldet aus. Admin: `thomas`. Volume `ankick-data` nie löschen ohne Rückfrage.
- Live unter https://ankick.tonisteiner.com (Server 194.164.203.140, `/opt/apps/der-ankick`, Container `der-ankick` im Docker-Netz `web` hinter Caddy).
- Jeder Push auf `main`, der `site/`, `Dockerfile`, `compose.yml` oder den Workflow ändert, löst über GitHub Actions automatisch den Deploy aus.
- **Regel:** Nach einem Spiel-Update immer zuerst Thomas fragen, ob es auf Git gepusht werden soll. Nur bei „Ja“ committen und pushen. Danach den Actions-Lauf und die Live-Seite prüfen.
- Keine Schlüssel, Passwörter oder `.env`-Dateien ins Repository.
- Server-Regeln: nur dieser Server; keine Firewall-/SSH-/Benutzer-Änderungen ohne Rückfrage; vor dem Löschen von Containern, Volumes oder Daten fragen. Die Erben 1980 (`die-erben`) läuft auf demselben Server – nicht anfassen.
