# TODO

## Fait

- [x] **Expériences annexes du CV** : bloc « À côté des études » dans le parcours (Ciné Léman, Carrefour Market, Monoprix Chablais Parc, stage TILT Informatique), plus un chiffre « emplois en commerce ».
- [x] **Microsoft 365 dans les compétences** : nouvelle carte « Microsoft 365 et cloud » (Entra ID, Intune, Azure, suite Office) avec sa console dessinée, outils ajoutés au bandeau. Active Directory et VMware ESXi (présents sur le CV) ajoutés à la carte Systèmes.
- [x] **Habillage RTTB** d'après [rttb.fr](https://www.rttb.fr/) : ambiances `rttb` / `rttb-light` (noir #1D1D1B, rouge #A10025), bandeau multicolore du site en signature sur l'étude de cas, la carte de l'accueil et la ligne du parcours.
- [x] **Section « Quand suis-je disponible ? »** : route `/api/availability` (CalDAV côté serveur, free-busy-query avec repli sur calendar-query, cache 5 min), grille des 10 prochains jours ouvrés, bouton « Proposer » qui pré-remplit le formulaire de contact.

## À faire

- [x] **Calendrier réel branché** : `CALDAV_URL` pointe sur la racine `https://nextcloud.damioski.de/remote.php/dav`, les 11 agendas d'événements du compte sont lus et additionnés (vérifié contre Nextcloud).
- [x] **Une couleur par agenda** (couleurs Nextcloud), survol lumineux avec le nom de l'agenda et les horaires ; journées entières et événements de 24 h ou plus ignorés.
- [ ] Choisir les agendas à ignorer si besoin (`CALDAV_EXCLUDE`), par exemple « Rendez-vous autres que moi ».
- [x] **Logo RTTB** : logo officiel en tête de l'étude (version éclaircie sur fond sombre), en signature (version d'origine) et sur la carte de l'accueil.
- [x] **Photo RTTB** : vue aérienne des bureaux de Danjoutin, en 16:9.
- [x] **Section « Où suis-je ? »** : position OwnTracks reçue sur `/api/location`, arrondie à 200 m côté serveur, carte MapLibre recolorée, nom de la commune.
- [ ] Configurer OwnTracks sur le téléphone et ajouter `LOCATION_USER` / `LOCATION_PASS` dans le `.env` du serveur.
- [ ] Facultatif : zones privées (`LOCATION_PRIVATE`).
