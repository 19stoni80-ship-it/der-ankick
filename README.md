# Der Ankick

Fußballmanager im Stil von Anstoss 2005, als einzelne HTML-Datei im Browser spielbar.

- 13 Länder, 30 Ligen, 577 Vereine der Saison 2026/27 (Namen abgewandelt)
- Spielerstärke 0–100, Talent 0,5–5 Sterne, Foto- oder Comic-Avatare
- Transfermarkt mit Scouting, Verträge mit Boni und Versprechen, Mitarbeiter mit übertragbaren Aufgaben
- Sponsoren, Stadion- und Geländeausbau, Finanzen mit Jahresbilanz
- Pokale, Europapokale, Nationalteams (Nations League, EM, WM), Nachwuchsmeisterschaften
- Kalender mit taggenauen Terminen (Testspiele, Trainingslager, Öffentlichkeitsarbeit)

## Spielen
Live: **https://ankick.tonisteiner.com** – Startseite mit Anmeldung; Zugänge vergibt der Admin. Ohne Server (Datei `site/spiel.html` direkt öffnen) läuft das Spiel mit Browser-Speicher.

## Aufbau
| Datei | Inhalt |
|---|---|
| `src/shell.html` | HTML-Gerüst und CSS |
| `src/data.js` | Länder, Ligen, Vereine |
| `src/squads.js`, `src/eu_data.js`, `src/nat_data.js` | Kader, Europapokal- und Nationalteamdaten |
| `src/img.js`, `src/avatar.js`, `src/photo_av.js` | Bilder des Vereinsgeländes, Comic-Avatare, Foto-Avatare |
| `src/engine.js` | Spiellogik (Saison, Spiele, Finanzen, Kalender …) |
| `src/ui.js` | Oberfläche |

## Bauen
```
python3 build.py
```
setzt alles zu `site/spiel.html` zusammen.

## Tests
```
node tests/t11.js
```
simuliert ganze Saisons ohne Browser.

## Online-Betrieb (tonisteiner.com)

| Pfad | Zweck |
|---|---|
| `site/index.html` | Startseite mit Spielvorstellung und Anmeldung |
| `site/verwaltung.html` | Zugangsverwaltung (nur Admin) |
| `site/_server/server.js` | Spielserver: Anmeldung, Zugänge, Spielstände (SQLite im Volume `ankick-data`) |
| `Dockerfile`, `compose.yml` | Node-Container `der-ankick` im Docker-Netz `web`, ohne Port nach außen |
| `deploy/caddy-add.sh` | Trägt `ankick.tonisteiner.com` einmalig in `/opt/caddy/conf/Caddyfile` ein |
| `deploy/server-deploy.sh` | Empfangsskript am Server (`/opt/apps/der-ankick/`) |
| `.github/workflows/deploy.yml` | Automatischer Deploy bei jedem Push auf `main` |
| `einrichten.ps1` | Einmalige Einrichtung vom eigenen Rechner (Windows), auch als manueller Deploy nutzbar |

Einmalig: `powershell -ExecutionPolicy Bypass -File .\einrichten.ps1` im Repo-Ordner ausführen.
Danach im GitHub-Repository die Secrets `DEPLOY_KEY` und `KNOWN_HOSTS` speichern (das Skript legt sie in die Zwischenablage).
Deploy-Zugang sperren: am Server in `~/.ssh/authorized_keys` die Zeile mit `der-ankick-deploy` löschen.

## Zugänge

- **Admin:** `thomas`. Beim allerersten Start wird ein Erst-Passwort erzeugt:
  `ssh tonisteiner "docker exec der-ankick cat /data/admin-erstpasswort.txt"`
  Beim ersten Login muss es geändert werden – danach wird die Datei automatisch gelöscht.
- **Neue Zugänge:** nach dem Anmelden unter **Verwaltung** (https://ankick.tonisteiner.com/verwaltung). Das Erst-Passwort wird einmal angezeigt.
- Jeder Zugang hat 5 Speicherplätze und eine automatische Sicherung auf dem Server.
