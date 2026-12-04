# Der Ankick

Fußballmanager im Stil von Anstoss 2005, als einzelne HTML-Datei im Browser spielbar.

- 13 Länder, 30 Ligen, 577 Vereine der Saison 2026/27 (Namen abgewandelt)
- Spielerstärke 0–100, Talent 0,5–5 Sterne, Foto- oder Comic-Avatare
- Transfermarkt mit Scouting, Verträge mit Boni und Versprechen, Mitarbeiter mit übertragbaren Aufgaben
- Sponsoren, Stadion- und Geländeausbau, Finanzen mit Jahresbilanz
- Pokale, Europapokale, Nationalteams (Nations League, EM, WM), Nachwuchsmeisterschaften
- Kalender mit taggenauen Terminen (Testspiele, Trainingslager, Öffentlichkeitsarbeit)

## Spielen
Live: **https://ankick.tonisteiner.com** – oder `site/index.html` direkt im Browser öffnen. Spielstände werden im Browser gespeichert.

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
setzt alles zu `site/index.html` zusammen.

## Tests
```
node tests/t11.js
```
simuliert ganze Saisons ohne Browser.

## Online-Betrieb (tonisteiner.com)

| Pfad | Zweck |
|---|---|
| `Dockerfile`, `compose.yml` | Kleiner Caddy-Container `der-ankick` im Docker-Netz `web`, ohne Port nach außen |
| `deploy/caddy-add.sh` | Trägt `ankick.tonisteiner.com` einmalig in `/opt/caddy/conf/Caddyfile` ein |
| `deploy/server-deploy.sh` | Empfangsskript am Server (`/opt/apps/der-ankick/`) |
| `.github/workflows/deploy.yml` | Automatischer Deploy bei jedem Push auf `main` |
| `einrichten.ps1` | Einmalige Einrichtung vom eigenen Rechner (Windows), auch als manueller Deploy nutzbar |

Einmalig: `powershell -ExecutionPolicy Bypass -File .\einrichten.ps1` im Repo-Ordner ausführen.
Danach im GitHub-Repository die Secrets `DEPLOY_KEY` und `KNOWN_HOSTS` speichern (das Skript legt sie in die Zwischenablage).
Deploy-Zugang sperren: am Server in `~/.ssh/authorized_keys` die Zeile mit `der-ankick-deploy` löschen.
