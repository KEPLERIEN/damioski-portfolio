// Tout le texte visible du site vit ici. Source : l'ancien portfolio, rien n'est inventé.
// Les années des diplômes ne figuraient pas sur l'ancien site : elles ne sont pas affichées.

export const site = {
  name: 'Enzo DELHAYE WOLFF',
  signature: 'Enzo Delhaye Wolff', // forme courante, pour le pied de page
  first: 'Enzo',
  last: ['DELHAYE', 'WOLFF'],
  handle: 'DAMIOSKI',
  host: 'enzo.delhaye-wolff',
  role: 'Administrateur systèmes et réseaux',
  url: 'https://portfolio.damioski.de',
  email: 'admin@damioski.de',
  title: 'Enzo DELHAYE WOLFF, administrateur systèmes et réseaux',
  description:
    "Enzo DELHAYE WOLFF (DAMIOSKI), administrateur systèmes et réseaux en alternance chez Winoa France et étudiant en Bachelor ASRBD à l'EPSI Grenoble.",
  now: {
    org: 'Winoa France',
    place: 'Le Cheylas, Isère',
    since: 'octobre 2026',
  },
  intro:
    "J'administre le réseau et les postes d'un site industriel, entre les bureaux et l'usine. Avant ça, j'ai écrit des jobs d'API et schématisé le réseau informatique d'une régie de transport.",
  socials: [
    { label: 'GitHub', href: 'https://github.com/InspecteurKepler/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/enzo-delhaye-wolff/' },
    { label: 'X', href: 'https://x.com/DAMIOSKI/' },
  ],
};

// Le parcours, dans l'ordre de la route : du premier saut à la destination (aujourd'hui).
export const hops = [
  {
    id: 'jean-monnet',
    kind: 'École',
    title: 'Bac STI2D option SIN',
    detail: 'Spécialité systèmes informatiques et numériques',
    where: 'Lycée Jean Monnet',
    city: 'Annemasse (74)',
    meta: '12,34 / 20',
  },
  {
    id: 'charles-poncet',
    kind: 'École',
    title: 'BTS Systèmes Numériques Informatique et Réseaux',
    detail: 'Option informatique et réseaux',
    where: 'Lycée des métiers Charles Poncet',
    city: 'Cluses (74)',
    meta: '16,22 / 20',
  },
  {
    id: 'rttb',
    kind: 'Stage',
    title: 'Développeur Java, technicien réseau',
    detail: 'Régie des Transports du Territoire de Belfort',
    where: 'RTTB',
    city: 'Danjoutin (90)',
    meta: 'mai → juil. 2023',
    case: 'rttb',
  },
  {
    id: 'epsi',
    kind: 'École',
    title: 'Bachelor III ASRBD',
    detail: 'Administrateur systèmes, réseaux et bases de données',
    where: 'EPSI Grenoble',
    city: "Saint‑Martin‑d'Hères (38)",
    meta: '2026 → 2027',
  },
  {
    id: 'winoa',
    kind: 'Alternance',
    title: 'Administrateur systèmes et réseaux',
    detail: 'Winoa France, site du Cheylas',
    where: 'Winoa France',
    city: 'Le Cheylas (38)',
    meta: "depuis oct. 2026",
    case: 'winoa',
    current: true,
  },
];

// Compétences rangées par couche du modèle OSI (du câble à l'application).
export const layers = [
  { n: 7, name: 'Application', items: ['NGINX en reverse proxy', 'Postfix et Dovecot (serveur mail)', 'MariaDB, MySQL, phpMyAdmin', 'HTML, CSS, PHP, JS'] },
  { n: 6, name: 'Présentation', items: ['Certificats SSL automatisés avec Certbot'] },
  { n: 5, name: 'Session', items: ['VPN OpenVPN et WireGuard', 'Scripts C++, Bash, Batch', 'CRON et services systemd'] },
  { n: 4, name: 'Transport', items: ['TCP et UDP', 'Règles de pare‑feu pfSense'] },
  { n: 3, name: 'Réseau', items: ['Routage pfSense', 'IP, DNS, DHCP', 'Ubuntu Server, Windows Server'] },
  { n: 2, name: 'Liaison', items: ['VLAN', 'Commutation Cisco', 'Switchs virtuels Hyper‑V'] },
  { n: 1, name: 'Physique', items: ['Remplacement CPU, RAM et stockage serveur'] },
];

// À côté des études : stage d'observation et emplois en commerce (source : CV v3).
export const sideJobs = [
  {
    id: 'cine-leman',
    title: 'Agent d’accueil polyvalent',
    org: 'Ciné Léman',
    city: 'Thonon-les-Bains (74)',
    dates: 'oct. 2023 → juin 2026',
    sector: 'Cinéma',
    text: 'Caisse et réception des commandes, contrôle des billets et placement en salle, entretien des 8 salles, ouverture et fermeture du cinéma.',
  },
  {
    id: 'carrefour',
    title: 'Employé polyvalent',
    org: 'Carrefour Market',
    city: 'Thonon-les-Bains (74)',
    dates: 'mars → juin 2024',
    sector: 'Grande surface',
    text: 'Caisse, facing, mise en rayon et réception des commandes, aide à la clientèle en plusieurs langues.',
  },
  {
    id: 'monoprix',
    title: 'Employé polyvalent',
    org: 'Monoprix Chablais Parc',
    city: 'Annemasse (74)',
    dates: 'mai 2022 → juil. 2023',
    sector: 'Grande surface',
    text: 'Caisse, facing et mise en rayon, aide à la clientèle en plusieurs langues.',
  },
  {
    id: 'tilt',
    title: 'Vente et maintenance informatique',
    org: 'TILT Informatique',
    city: 'Thonon-les-Bains (74)',
    dates: 'juin 2018',
    sector: 'Stage d’observation',
    text: 'Une semaine en boutique en classe de 4e : vente et réparation d’équipements informatiques. Le premier contact avec le métier.',
  },
];

export const soft = [
  { name: 'Résoudre', text: 'Analyser une panne, en trouver la cause, appliquer une solution adaptée.' },
  { name: 'Organiser', text: 'Mener plusieurs projets en parallèle en tenant délais et budgets.' },
  { name: "S'adapter", text: 'Prendre en main vite une techno ou un outil nouveau.' },
  { name: 'Collaborer', text: 'Travailler avec les équipes dev, sécurité et production.' },
  { name: 'Expliquer', text: 'Rendre un sujet technique clair pour tous, et le documenter.' },
];

// Études de cas (une page par expérience professionnelle).
export const cases = {
  winoa: {
    slug: 'winoa',
    brand: 'winoa', // affichage aux couleurs de la charte Winoa (ambiances winoa / winoa-light)
    hop: 5,
    org: 'Winoa France',
    title: 'Un réseau entre bureaux et usine',
    summary:
      "En alternance sur le site du Cheylas, j'administre le parc, les comptes et le réseau d'un site industriel où bureaux et ateliers partagent la même infrastructure.",
    meta: [
      ['Poste', 'Administrateur systèmes et réseaux'],
      ['Contrat', 'Alternance, Bachelor III'],
      ['Période', "Octobre 2026, aujourd'hui"],
      ['Lieu', '600 av. de Savoie, 38570 Le Cheylas'],
    ],
    image: { name: 'winoa', widths: [640, 1100, 1600], w: 1600, h: 600, alt: "Vue aérienne de l'usine Winoa France au Cheylas : halls de production, cheminée et stocks au milieu des arbres" },
    // Extrait (18 s, muet) du film de présentation du site, fourni avec les ressources Winoa.
    film: {
      name: 'winoa-coulee',
      w: 1280,
      h: 640,
      label: 'Le Cheylas, en atelier',
      caption: "Coulée de l'acier en fusion, à 1600 °C. Extrait du film de présentation de l'usine Winoa du Cheylas.",
    },
    sections: [
      {
        heading: 'Le contexte',
        text: "Sur un site industriel, les postes des bureaux, les machines de l'usine et les utilisateurs dépendent du même réseau : une coupure se voit tout de suite, des deux côtés.",
      },
      {
        heading: 'Ce que je fais',
        list: [
          'Gestion des utilisateurs du site',
          'Amélioration continue du réseau informatique',
          "Lien informatique entre les bureaux et l'usine",
          'Pilotage des projets informatiques du site',
          "Documentation de l'entreprise et de ses outils",
        ],
      },
      {
        heading: 'Ce que ça m’apprend',
        text: "Prioriser : une demande d'atelier n'attend pas comme un ticket de bureau. Et documenter chaque changement pour que le réseau reste lisible par toute l'équipe.",
      },
    ],
    next: 'rttb',
  },
  rttb: {
    slug: 'rttb',
    brand: 'rttb', // affichage aux couleurs de la RTTB (bandeau multicolore, rouge, d'après rttb.fr)
    hop: 3,
    org: 'RTTB',
    title: 'Une API et un réseau cartographié',
    summary:
      "Stage de BTS à la Régie des Transports du Territoire de Belfort : du développement de jobs Talend pour une API, et la mise à plat du réseau de l'entreprise.",
    meta: [
      ['Poste', 'Développeur Java, technicien réseau'],
      ['Contrat', 'Stage, année de BTS'],
      ['Période', 'Mai à juillet 2023'],
      ['Lieu', 'Rue des 3 Réseaux, 90400 Danjoutin'],
    ],
    image: { name: 'rttb', widths: [640, 1100, 1600], w: 1600, h: 900, alt: 'Vue aérienne des bureaux de la RTTB à Danjoutin : bâtiment au toit en dents de scie, entrée Optymo et parking' },
    sections: [
      {
        heading: 'Le contexte',
        text: "La régie gère le réseau de bus Optymo. Ses données devaient être exposées par une API, et son réseau informatique n'avait pas de schéma à jour.",
      },
      {
        heading: 'Ce que j’ai fait',
        list: [
          "Développement de jobs Talend Open Studio pour mettre en place une API",
          "Schématisation du réseau d'entreprise",
          "Documentation de l'API",
        ],
      },
      {
        heading: 'Ce qu’il en reste',
        text: "Un schéma réseau que l'équipe pouvait relire, et une API documentée prête à être reprise après mon départ.",
      },
    ],
    next: 'winoa',
  },
};

// Compétences regroupées en quatre métiers (cartes), avec les couches OSI qu'ils couvrent.
export const skills = [
  {
    id: 'reseau',
    title: 'Réseau',
    osi: 'couches 2 à 4',
    text: 'Concevoir, segmenter et filtrer le réseau : du port du switch à la règle de pare-feu.',
    items: ['VLAN et commutation Cisco', 'Routage pfSense', 'IP, DNS, DHCP', 'TCP et UDP', 'Règles de pare-feu pfSense'],
    visual: 'topology',
  },
  {
    id: 'systemes',
    title: 'Systèmes',
    osi: 'couches 1, 3 et 5',
    text: "Installer, maintenir et automatiser les serveurs, jusqu'au remplacement d'une barrette de RAM.",
    items: ['Ubuntu Server, Windows Server', 'Active Directory', 'Hyper-V et VMware ESXi', 'CRON et services systemd', 'Remplacement CPU, RAM et stockage serveur'],
    visual: 'rack',
  },
  {
    id: 'cloud',
    title: 'Microsoft 365 et cloud',
    osi: 'identités et postes',
    text: 'Gérer les comptes, les licences et les postes de travail depuis le cloud Microsoft.',
    items: ['Entra ID', 'Intune', 'Azure', 'Suite Office'],
    visual: 'tenant',
  },
  {
    id: 'services',
    title: 'Services et sécurité',
    osi: 'couches 5 à 7',
    text: 'Publier des services proprement : derrière un proxy, chiffrés, joignables à distance.',
    items: ['NGINX en reverse proxy', 'Certificats SSL automatisés avec Certbot', 'VPN OpenVPN et WireGuard', 'Postfix et Dovecot (serveur mail)'],
    visual: 'terminal',
  },
  {
    id: 'dev',
    title: 'Développement et données',
    osi: 'couche 7',
    text: 'Écrire les scripts et les petites applications qui font gagner du temps à une équipe.',
    items: ['MariaDB, MySQL, phpMyAdmin', 'HTML, CSS, PHP, JS', 'Scripts C++, Bash, Batch', 'Jobs Talend Open Studio (API)'],
    visual: 'code',
  },
];

// Le homelab. Logos fournis par Enzo (public/img/netzwerk).
export const netzwerk = {
  name: 'DAMIOSKI NETZWERK',
  lead:
    "DAMIOSKI NETZWERK, c'est mon homelab : l'infrastructure que j'héberge moi-même, sous le domaine damioski.de. J'y installe, publie et sauvegarde mes propres services, hors du cadre de l'entreprise.",
  services: [
    { id: 'jellyfin', name: 'DAMIOSKI Jellyfin', tag: 'Médiathèque', text: 'Serveur multimédia : films, séries et musique diffusés sur tous mes appareils.', logo: 'jellyfin', w: 220, h: 55 },
    { id: 'portainer', name: 'DAMIOSKI Portainer', tag: 'Conteneurs', text: 'Interface de gestion des conteneurs Docker qui font tourner les services.', logo: 'portainer', w: 190, h: 46 },
    { id: 'backup', name: 'DAMIOSKI Backup Bot', tag: 'Sauvegardes', text: 'Bot qui sauvegarde automatiquement les données du homelab.', logo: 'backup-bot', w: 220, h: 53 },
    { id: 'mail', name: 'DAMIOSKI Webmail', tag: 'Mail', text: 'Webmail Roundcube, branché sur le serveur mail Postfix et Dovecot.', logo: null },
  ],
};

// Chiffres (tous vérifiables dans le reste du site).
export const numbers = [
  { value: 5, label: 'étapes de parcours, du bac à aujourd’hui' },
  { value: 7, label: 'couches du modèle OSI pratiquées' },
  { value: 4, label: 'services auto-hébergés dans le homelab' },
  { value: 2, label: 'entreprises : RTTB, puis Winoa France' },
  { value: 3, label: 'emplois en commerce, à côté des études' },
];

// Bandeau défilant : les outils du quotidien.
export const tools = ['pfSense', 'Cisco', 'Hyper-V', 'VMware ESXi', 'Ubuntu Server', 'Windows Server', 'Active Directory', 'Microsoft 365', 'Entra ID', 'Intune', 'Azure', 'NGINX', 'WireGuard', 'Certbot', 'Postfix', 'Docker', 'MariaDB'];
