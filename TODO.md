# TODO

## Contenu

- [ ] **Ajouter les expériences annexes du CV** (secteur commerce et premier stage), dans `src/data/site.js` :
  - [ ] Ciné Léman, Thonon-les-Bains : agent d'accueil polyvalent en cinéma (octobre 2023 à juin 2026). Caisse et réception des commandes, contrôle des billets et placement en salle, entretien des 8 salles, ouverture et fermeture.
  - [ ] Carrefour Market, Thonon-les-Bains (Morcy) : employé polyvalent (mars à juin 2024). Caisse, facing, mise en rayon, réception des commandes, aide multilingue à la clientèle.
  - [ ] Monoprix Chablais Parc, Annemasse : employé polyvalent (mai 2022 à juillet 2023). Caisse, facing, mise en rayon, aide multilingue à la clientèle.
  - [ ] TILT Informatique, Thonon-les-Bains : stage d'observation, vente et maintenance informatique (juin 2018).
  - Idée : une rangée « à côté des études » plus discrète dans la route du parcours, qui met en avant le relationnel client.

- [ ] **Ajouter la suite Microsoft 365 aux compétences** : Entra ID, Intune, Azure, suite Office.
  - Carte « Systèmes » ou nouvelle carte « Cloud et poste de travail » dans `skills`.
  - Ajouter les outils au bandeau défilant (`tools`).
  - Prévoir un visuel dans `SkillVisual.jsx` si une nouvelle carte est créée.

## Design

- [ ] **Habiller l'étude de cas RTTB** aux couleurs de la Régie des Transports du Territoire de Belfort, comme l'étude Winoa.
  - Référence : [rttb.fr](https://www.rttb.fr/) (couleurs, logo, typographie, photos).
  - Ajouter une ambiance `rttb` / `rttb-light` dans `site.css` et `src/motion/moods.js`, puis `brand: 'rttb'` dans `cases.rttb`.
  - Récupérer le logo officiel (idéalement en SVG) et une photo nette (réseau de bus, dépôt).
  - Habiller aussi la carte RTTB et sa ligne dans le parcours sur l'accueil.

## Fonctionnalités

- [ ] **Section « Quand suis-je disponible ? »** connectée au calendrier Nextcloud en CalDAV (`https://nextcloud.damioski.de/remote.php/dav`).
  - Le navigateur ne peut pas interroger CalDAV directement (CORS, identifiants) : ajouter une route serveur `/api/availability` dans `vite.config.js`, sur le modèle de `/api/sendMail`.
  - Identifiants dans le `.env` (`CALDAV_URL`, `CALDAV_USER`, `CALDAV_PASS` avec un mot de passe d'application Nextcloud, jamais le mot de passe principal).
  - Interroger le calendrier en `REPORT` (requête `free-busy-query` ou `calendar-query` sur une plage de dates) et ne renvoyer au site que des créneaux libre / occupé, sans titre ni détail des événements.
  - Mettre la réponse en cache quelques minutes pour ne pas solliciter Nextcloud à chaque visite.
  - Affichage : une semaine ou deux en grille, créneaux libres en couleur d'accent, version lisible sans animation et pour lecteur d'écran.
  - Lien vers le formulaire de contact pour proposer un créneau.
