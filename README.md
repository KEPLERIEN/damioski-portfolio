# DAMIOSKI Portfolio

![Aperçu du portfolio](public/og-image.png)

Portfolio d'**Enzo Delhaye Wolff**, administrateur systèmes et réseaux en alternance chez Winoa France, et de son homelab **DAMIOSKI NETZWERK**.

Site en ligne : [portfolio.damioski.de](https://portfolio.damioski.de)

> L'ancienne version du site est conservée dans la branche [`v1`](https://github.com/KEPLERIEN/damioski-portfolio/tree/v1).

## Le site

- **Accueil** : hero avec le nom en très grand, présentation, compétences en cartes empilées (réseau, systèmes, services, dev), chiffres, section DAMIOSKI NETZWERK avec les logos des services du homelab, parcours complet et formulaire de contact.
- **Études de cas** : une page par expérience (`/parcours/winoa`, `/parcours/rttb`).
- **Ambiances** : la page passe d'une palette à l'autre au fil du scroll (nuit violette, papier, noir, NETZWERK). Chaque étude de cas porte les couleurs de l'entreprise : charte Winoa (logos officiels, extrait vidéo du site du Cheylas) et identité RTTB (bandeau multicolore, rouge).
- **Disponibilités** : la section « Quand suis-je disponible ? » lit les plages occupées des agendas Nextcloud en CalDAV, côté serveur, chacune dans la couleur de son agenda (nom de l'agenda au survol), et propose un jour libre via le formulaire de contact. Les journées entières sont ignorées, et aucun titre ni détail de rendez-vous n'est transmis au navigateur.
- **Où suis-je ?** : ma position en direct, envoyée par mon téléphone (OwnTracks) et arrondie à 200 m côté serveur, sur une carte recolorée dans la nuit violette du site, avec le nom de la commune et ma vitesse. Chaque nouvelle position est poussée à la page dès son arrivée (Server-Sent Events), sans recharger. La position exacte n'est ni gardée ni transmise au navigateur.
- **Animations** : sections ancrées au scroll, textes qui se révèlent, transitions entre pages.
- **Version douce** : quand les animations sont désactivées dans le système (`prefers-reduced-motion`), les fondus et les ancrages restent, les déplacements, zooms et boucles disparaissent, et la vidéo ne démarre pas seule.
- **Rendu statique** : chaque page est pré-générée en HTML au build, pour le référencement et un affichage rapide.

## Technologies

- [React 18](https://react.dev/) + [Vite 6](https://vitejs.dev/), routeur maison (`src/router.jsx`)
- [GSAP](https://gsap.com/) (ScrollTrigger, SplitText) et [Lenis](https://lenis.darkroom.engineering/) pour le scroll, sur une seule horloge
- CSS natif avec design tokens (`src/styles`), mobile first
- Pré-rendu SSR au build (`scripts/prerender.mjs`)
- Images responsives WebP + JPEG générées avec [sharp](https://sharp.pixelplumbing.com/) (`scripts/images.mjs`)
- Formulaire de contact : route `/api/sendMail` servie par Vite, envoi SMTP avec [Nodemailer](https://nodemailer.com/)
- Position : route `/api/location` (réception OwnTracks, arrondi à 200 m, nom du lieu via Nominatim) et flux en direct `/api/location/stream` (Server-Sent Events), carte [MapLibre GL](https://maplibre.org/) avec les fonds [OpenFreeMap](https://openfreemap.org/), chargée à l'approche de la section
- Disponibilités : route `/api/availability`, requêtes CalDAV (`REPORT` free-busy-query) vers Nextcloud, cache de 5 minutes

## Installation

Prérequis : [Node.js](https://nodejs.org/) 20 ou plus récent (exigé par Nodemailer 10).

```bash
git clone https://github.com/KEPLERIEN/damioski-portfolio.git
cd damioski-portfolio
npm install
```

Créer un fichier `.env` à la racine (il n'est pas versionné) :

```
# Formulaire de contact (SMTP)
EMAIL_HOST=smtp.exemple.com
EMAIL_PORT=465
EMAIL_USER=adresse@exemple.com
EMAIL_PASS=mot-de-passe-application

# Disponibilités (CalDAV Nextcloud). La racine suffit : tous les agendas d'événements du compte
# sont trouvés et additionnés. On peut aussi donner un ou plusieurs agendas précis (séparés par des virgules).
CALDAV_URL=https://nextcloud.exemple.com/remote.php/dav
CALDAV_USER=utilisateur
CALDAV_PASS=mot-de-passe-application-nextcloud
# Facultatif : agendas à ignorer (nom affiché ou identifiant), séparés par des virgules
CALDAV_EXCLUDE=

# Position (OwnTracks). Identifiants que l'appli utilise pour envoyer la position.
LOCATION_USER=owntracks
LOCATION_PASS=mot-de-passe-long-et-aleatoire
# Facultatif : zones privées « lat,lon,rayon_m,Libellé » séparées par des « ; ».
# Dans une zone, la position est arrondie à 5 km et le libellé remplace le nom du lieu.
LOCATION_PRIVATE=
# Facultatif : User-Agent envoyé à Nominatim (idéalement avec une adresse de contact)
LOCATION_UA=
```

Sans configuration CalDAV, la section des disponibilités affiche un message et renvoie vers le formulaire de contact.

### Envoyer sa position depuis Android

1. Installer [OwnTracks](https://owntracks.org/) (Play Store ou F-Droid) et lui donner l'accès à la position « Toujours ».
2. Préférences → Connexion : mode **HTTP**, URL `https://portfolio.damioski.de/api/location`, identifiant et mot de passe = `LOCATION_USER` / `LOCATION_PASS`.
3. Choisir le mode de suivi : « Significatif » économise la batterie mais n'envoie qu'après un vrai déplacement ; « Déplacement » envoie à intervalle régulier (réglable dans Préférences → Avancé, par exemple 15 à 30 s) pour une carte vraiment en direct. La vitesse affichée est celle que donne le téléphone (champ `vel`).

Le serveur garde seulement la dernière position arrondie dans `data/location.json` (non versionné) : le dossier doit être accessible en écriture.

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement sur [localhost:4545](http://localhost:4545) |
| `npm run build` | Build client + build SSR + pré-rendu de chaque page dans `dist/` (avec `404.html`) |
| `npm run preview` | Sert le build (page pré-rendue de chaque route, `404.html` sinon) et les routes `/api` |
| `npm run images` | Régénère les images responsives après le remplacement d'une photo |
| `npm run lint` | Vérification ESLint |

## Structure

```
damioski-portfolio/
├── public/
│   ├── fonts/            # Polices auto-hébergées
│   ├── img/              # Images générées, logos NETZWERK et Winoa
│   └── video/            # Extrait vidéo de l'étude Winoa (WebM + MP4 + affiche)
├── scripts/
│   ├── images.mjs        # Génération des images responsives
│   └── prerender.mjs     # Pré-rendu HTML de chaque route
├── src/
│   ├── assets/           # Photos sources (avant génération)
│   ├── components/       # Header, Footer, Picture, Film, Mark, visuels des compétences…
│   ├── data/site.js      # Tout le contenu du site (textes, parcours, compétences, études de cas)
│   ├── engine/           # Scroll, révélations, transitions de page, cycle de vie onPage()
│   ├── motion/           # Animations : ancrages, ambiances, film, compteurs…
│   ├── pages/            # Home, Case (études de cas), NotFound
│   ├── services/         # E-mails (Nodemailer), disponibilités (CalDAV), position (OwnTracks)
│   ├── styles/           # tokens.css, base.css, site.css
│   ├── router.jsx        # Routeur client
│   ├── routes.js         # Liste des routes (titres, descriptions)
│   ├── entry-server.jsx  # Entrée du rendu serveur
│   └── main.jsx          # Entrée client
├── TODO.md               # Prochaines évolutions
└── vite.config.js        # Config Vite + routes /api/sendMail, /api/availability et /api/location
```

Le contenu se modifie dans `src/data/site.js` : pas besoin de toucher aux composants pour changer un texte, une expérience ou une compétence.

## Déploiement

```bash
npm run build
npm run preview
```

`dist/` contient une page HTML pré-rendue par route. Le formulaire de contact, les disponibilités et la position ont besoin du serveur Vite (`npm run preview`) ou d'un équivalent qui expose `/api/sendMail`, `/api/availability` et `/api/location`.

## Licence

Projet sous licence GNU. Voir [LICENSE](LICENSE).

## Auteur

**DAMIOSKI** (Enzo Delhaye Wolff)

- [GitHub](https://github.com/KEPLERIEN)
- [LinkedIn](https://www.linkedin.com/in/enzo-delhaye-wolff/)
- [X](https://x.com/DAMIOSKI/)
