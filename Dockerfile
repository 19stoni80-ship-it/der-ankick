# Der Ankick – statische Spielseite, ausgeliefert von einem kleinen Caddy-Container
FROM caddy:2-alpine
COPY site/ /srv/
EXPOSE 80
CMD ["caddy", "file-server", "--root", "/srv", "--listen", ":80"]
