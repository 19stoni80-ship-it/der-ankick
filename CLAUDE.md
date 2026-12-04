# Hinweise für Claude

- Das Spiel ist eine einzige Datei: `site/index.html`. Sie wird mit `python3 build.py` aus `src/` gebaut – nie direkt bearbeiten, sondern `src/` ändern und neu bauen.
- Live unter https://ankick.tonisteiner.com (Server 194.164.203.140, `/opt/apps/der-ankick`, Container `der-ankick` im Docker-Netz `web` hinter Caddy).
- Jeder Push auf `main`, der `site/`, `Dockerfile`, `compose.yml` oder den Workflow ändert, löst über GitHub Actions automatisch den Deploy aus.
- **Regel:** Nach einem Spiel-Update immer zuerst Thomas fragen, ob es auf Git gepusht werden soll. Nur bei „Ja“ committen und pushen. Danach den Actions-Lauf und die Live-Seite prüfen.
- Keine Schlüssel, Passwörter oder `.env`-Dateien ins Repository.
- Server-Regeln: nur dieser Server; keine Firewall-/SSH-/Benutzer-Änderungen ohne Rückfrage; vor dem Löschen von Containern, Volumes oder Daten fragen. Die Erben 1980 (`die-erben`) läuft auf demselben Server – nicht anfassen.
