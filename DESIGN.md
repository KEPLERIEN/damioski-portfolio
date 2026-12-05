# DESIGN.md — portfolio Enzo Delhaye Wolff (DAMIOSKI)

## Phase 0 · Brief

- **Sujet** : Enzo Delhaye Wolff, alias DAMIOSKI. Administrateur systèmes et réseaux en alternance
  chez Winoa France (Le Cheylas, Isère), Bachelor ASRBD à l'EPSI Grenoble (2026‑2027).
  BTS SN option IR (16,22/20), bac STI2D SIN. Stage dev Java / réseau à la RTTB (Belfort).
- **Public** : recruteurs IT, responsables infra, écoles. Lecture surtout sur téléphone (lien LinkedIn).
- **Job du site** : en 10 secondes, dire qui il est, ce qu'il administre, où il en est, et comment le joindre.
- **Langue** : français. **Demande** : refonte complète, épurée, actuelle, mobile first.
- **Contraintes** : garder Vite + React (projet existant), garder le formulaire SMTP (`/api/sendMail`).
- **Hypothèses** : aucune donnée inventée. Les contenus viennent de l'ancien site.

## Phase 1 · Concepts

| | Idée | Ancre | Signature | O / F / Fe / P |
|---|---|---|---|---|
| A. Matière du métier | **Le site est un traceroute** : le parcours d'Enzo se lit comme une route réseau, chaque école et chaque poste est un saut (hop) jusqu'à la destination, lui aujourd'hui | il configure des routeurs, VLAN, pfSense : la route est son objet quotidien | un paquet descend la ligne de route au scroll, chaque saut « répond » quand il est atteint ; au repos le saut actif émet un ping | 4 / 5 / 5 / 2 |
| B. Système formel | Le site est un modèle OSI en 7 couches, du câble (hardware) à l'application | ses compétences couvrent de la couche 1 à 7 | on descend les couches, chaque couche change de densité | 4 / 4 / 4 / 3 |
| C. Lieu | Les Alpes du Grésivaudan : altitude et courbes de niveau entre Annemasse, Cluses, Grenoble | lieux réels du parcours | courbes topographiques qui dérivent | 3 / 3 / 4 / 4 |

**Choix : A.** C'est le seul où la forme (une route numérotée) est littéralement son métier et son
parcours en même temps. On emprunte à B un détail : les compétences sont rangées par couche OSI.

### Concept card
```
Idée :        Le parcours d'Enzo est un traceroute : chaque étape est un saut jusqu'à lui.
Métaphore :   la sortie d'un terminal réseau (traceroute, ping), mise en page comme une affiche suisse
Signature :   la ligne de route : un paquet descend au scroll, chaque saut s'allume et répond ;
              au repos, le saut courant émet un ping (anneau). Driver unique : src/motion/route.js
Émotion :     chaud, net, précis. Une fin de journée d'été sur un réseau qui tourne.
Verbe :       « router » : glisser d'un point à l'autre en ligne droite puis s'arrêter net (expo.out)
Screenshot :  le hero : nom en très grand, la commande traceroute au-dessus, la route qui commence
```

## Phase 2 · Système

### Palette (révision 2 : demande d'Enzo) : nuit violette, coucher de soleil façon GTA VI
Référence donnée : un hero violet avec des nœuds réseau isométriques (légère inspiration seulement).
| Rôle | Hex | Usage |
|---|---|---|
| ground | `#160A2E` | fond, violet nuit |
| ground‑deep | `#0E0620` | finale contact |
| ink | `#F7F1FF` | texte |
| muted | `#B9A9D6` | texte secondaire (AA sur ground) |
| line | `rgb(247 241 255 / 0.14)` | filets |
| accent | `#FF8A3D` | orange d'été : libellés, focus, flèches |
| sunset | `#9B5CFF → #E23D9B → #FF8A3D → #FFC36B` | dégradé : nom, route, paquet, boutons |

Le dégradé raconte la route : le paquet part violet au premier saut et arrive orange à aujourd'hui
(le soleil se couche le long du parcours). Le nom du hero est un dégradé vertical, comme un logo de jeu.

**Motif isométrique** : dans le hero, une petite topologie isométrique (5 nœuds = les 5 sauts, reliés
par des câbles sur une grille). Un paquet y circule en continu : c'est l'idle du hero.
### Typo
- **Geist** (variable, local, OFL) : display et texte. Display 600, tracking -0.055em, leading 0.86.
- **Geist Mono** 400/500 : uniquement la sortie terminal (numéros de saut, commande, dates, couches).
  Le mono porte une info réelle à chaque fois, jamais de décor.
- Échelle : `--t-mega` 15vw mobile → 13.5rem desktop ; corps 16‑18 px, mesure 36rem.

### Grille et rythme
- Mobile (base) : 4 colonnes, marge = gutter 1.25rem. La ligne de route est une colonne fixe de
  2.25rem à gauche ; tout le contenu « pend » à droite de cette ligne.
- Desktop ≥ 1024 : 12 colonnes. Ligne de route en colonne 1, titres de saut col. 2‑7, détails col. 8‑12.
- Rythme : hero plein écran / route serrée / couches aérées / contact plein écran.
- **Rayon** : 0 partout sauf le paquet et les anneaux de ping (cercles). Les photos sont droites.

### Motion
- Ease unique `expo.out` (entrées), `expo.inOut` (rideau). Survol 0.35‑0.5 s.
- Liens nav : roulement de lettres (le texte « transite »). CTA : remplissage depuis le côté du pointeur.
  Lignes de saut : la flèche glisse et le numéro passe en bleu, la ligne se décale de 0.5rem (le paquet passe).
- Transition de page : un rideau encre qui traverse de haut en bas comme un paquet, 0.8 s chaque sens.
- Pas de loader (portfolio sobre, contenu immédiat). Pas de WebGL.
- Idle : un paquet parcourt la topologie isométrique du hero ; le saut actif de la route émet un ping
  toutes les 2,4 s (ticker GSAP, pausé hors écran, coupé en reduced motion).

### Composition (familles différentes par section)
```
HERO (poster)                ROUTE (index list)            COUCHES (data)          CONTACT (finale)
$ traceroute enzo…           │ 1  Lycée Jean Monnet   2019  L1 Physique  ……       Écrire à Enzo
                             ●─ 2  Lycée Ch. Poncet    2022  L2 Liaison   ……       admin@damioski.de
ENZO                         │ 3  RTTB · stage        2023  L3 Réseau    ……       [formulaire]
DELHAYE                      │ 4  EPSI Grenoble       2026  …                     GitHub LinkedIn X
WOLFF  [portrait]            ● 5  Winoa · aujourd'hui  ▸     L7 Application
admin sys & réseaux · Winoa
```
- Pages : `/`, `/parcours/winoa`, `/parcours/rttb` (études de cas), 404 « Destination host unreachable ».
