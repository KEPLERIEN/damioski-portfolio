# DAMIOSKI Portfolio

![Aperçu du portfolio](public/og-image.png)

Portfolio d'**Enzo Delhaye Wolff**, administrateur systèmes et réseaux en alternance chez Winoa France, et de son homelab **DAMIOSKI NETZWERK**.

Site en ligne : [portfolio.damioski.de](https://portfolio.damioski.de)

> L'ancienne version du site est conservée dans la branche [`v1`](https://github.com/KEPLERIEN/damioski-portfolio/tree/v1).

## Le site

- **Accueil** : hero avec le nom en très grand, présentation, compétences en cartes empilées (réseau, systèmes, services, dev), chiffres, section DAMIOSKI NETZWERK avec les logos des services du homelab, parcours complet et formulaire de contact.
- **Études de cas** : une page par expérience (`/parcours/winoa`, `/parcours/rttb`).
- **Ambiances** : la page passe d'une palette à l'autre au fil du scroll (nuit violette, papier, noir, NETZWERK). L'étude Winoa suit la charte graphique Winoa (couleurs, logos officiels, extrait vidéo du site du Cheylas).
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

## Installation

Prérequis : [Node.js](https://nodejs.org/) 18 ou plus récent.

```bash
git clone https://github.com/KEPLERIEN/damioski-portfolio.git
cd damioski-portfolio
npm install
```

Pour le formulaire de contact, créer un fichier `.env` à la racine (il n'est pas versionné) :

```
EMAIL_HOST=smtp.exemple.com
EMAIL_PORT=465
EMAIL_USER=adresse@exemple.com
EMAIL_PASS=mot-de-passe-application
```

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement sur [localhost:4545](http://localhost:4545) |
| `npm run build` | Build client + build SSR + pré-rendu de chaque page dans `dist/` (avec `404.html`) |
| `npm run preview` | Sert le build et l'API du formulaire de contact |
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
│   ├── services/         # Envoi des e-mails (Nodemailer)
│   ├── styles/           # tokens.css, base.css, site.css
│   ├── router.jsx        # Routeur client
│   ├── routes.js         # Liste des routes (titres, descriptions)
│   ├── entry-server.jsx  # Entrée du rendu serveur
│   └── main.jsx          # Entrée client
├── TODO.md               # Prochaines évolutions
└── vite.config.js        # Config Vite + route /api/sendMail
```

Le contenu se modifie dans `src/data/site.js` : pas besoin de toucher aux composants pour changer un texte, une expérience ou une compétence.

## Déploiement

```bash
npm run build
npm run preview
```

`dist/` contient une page HTML pré-rendue par route. Le formulaire de contact a besoin du serveur Vite (`npm run preview`) ou d'un équivalent qui expose `/api/sendMail`.

## Licence

Projet sous licence GNU. Voir [LICENSE](LICENSE).

## Auteur

**DAMIOSKI** (Enzo Delhaye Wolff)

- [GitHub](https://github.com/KEPLERIEN)
- [LinkedIn](https://www.linkedin.com/in/enzo-delhaye-wolff/)
- [X](https://x.com/DAMIOSKI/)
