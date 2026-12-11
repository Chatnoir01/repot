# Campus — pile CSS (V11)

Dernière mise à jour : 11 décembre 2026.

Ce document décrit **l'état réel** de la pile CSS de `campus/index.html`. Il remplace
l'idée d'une « consolidation en deux feuilles » : la pile est longue, mais elle n'est pas
redondante.

## Règle d'or

**Ne pas réordonner ni supprimer une feuille au prétexte qu'elle semble ancienne.**
Chaque feuille de la liste ci-dessous modifie effectivement la page.

## Ordre de chargement de `campus/index.html`

| # | Feuille | Rôle |
|---|---------|------|
| 1 | `styles.css` | Base commune, thème sombre |
| 2 | `guided.css` | Panneau de cours guidé du studio |
| 3 | `campus-v3.css` | Accueil clair du Campus |
| 4 | `experience-v4.css` | Héritage de l'expérience V4 |
| 5 | `learning-engine/application.css` | Répertoire d'applications partagé |
| 6 | `studio-essential.css` | Studio de code (`#studio`) |
| 7 | `product-shell.css` | Jetons partagés **V5** |
| 8 | `workspace-system.css` | Boutons d'espace de travail |
| 9 | `play/play.css` | Écrans de jeu et quiz |
| 10 | `play/lobby-design.css` | Lobby et cours |
| 11 | `play/skill-map.css` | Carte de compétences |
| 12 | `play/screens.css` | Bascule des écrans |
| 13 | `nox/nox.css` | Compagnon Nox |
| 14 | `campus-layout.css` | Coque produit V6 |
| 15 | `play/course-reader.css` | Lecture de cours |
| 16 | `play/exercise-design.css` | Exercices |
| 17 | `design-v11.css` | **Dernier** : surcharge complète |

Les `<script type="module">` sont volontairement intercalés dans la pile ; les conserver
à leur place.

## Feuilles partagées avec d'autres pages

Ces fichiers ne servent pas qu'à `campus/index.html` : ne pas les supprimer.

- `product-shell.css`, `workspace-system.css`, `learning-engine/application.css`
  → aussi chargés par `essentiel/`, `fondations/`, `labs/`, `universal/`
- `design-system.css`, `design-v11-shared.css` → `essentiel/`, `labs/`, `universal/`

## Jetons : V5 à la racine, V11 scopé

- `:root` conserve les jetons **V5** de `product-shell.css`
  (`--campus-paper:#f5f6f8`, `--campus-accent:#315fc4`, `--campus-night:#101214`,
  `--campus-touch:44px`).
- `design-v11.css:30` redéfinit les jetons sous `body:has(.play-home)` :
  `--campus-night-code:#0d1210`, `--campus-night-ink:#f1f5f1`,
  `--campus-paper:#f5f3ea`, `--campus-accent:#1f5c41`.

Conséquence : les sous-pages (`essentiel/`, `fondations/`, `labs/`, `universal/`) voient
les jetons V5, alors que le Campus voit V11. C'est voulu.

## Vérification empirique (11/12/2026)

Méthode : sur `campus/index.html`, désactivation d'une feuille à la fois, puis comparaison
atomique (sans interruption asynchrone) des styles calculés et des boîtes des ~1 680
éléments de la page, sur 5 écrans : accueil, parcours, aventures, progression, studio.

Résultat : **17 feuilles sur 18 modifient la page sur au moins un écran.**
Seule `fondations-entry.css` n'avait aucun effet (18 règles, 0 élément ciblé
`.foundation-*` dans le HTML ou le JS) : feuille supprimée.

Attention : la mesure doit se faire de façon **atomique**. Le rendu du Campus est asynchrone
(changement d'écran, chargement 3D de Nox, dialogue d'accueil) : une comparaison espacée
dans le temps donne de faux positifs, et un empreinte globale instable fait croire que
toutes les feuilles sont nécessaires.

## CI

`scripts/design-smoke.mjs` vérifie les couleurs du terminal du studio. Il attend maintenant
les valeurs V11 (`rgb(13, 18, 16)` / `rgb(241, 245, 241)`) et non plus V5. Les jetons
racine et les quatre sous-pages restent attendus en V5.

## Archivage et tests

- `DESIGN-V6.md` à `DESIGN-V9.md` décrivent des états antérieurs : déplacés dans
  `campus/archive/` (11/12/2026). `DESIGN-V5.md` a été créé pour documenter les jetons
  racine réellement en vigueur sur les sous-pages.
- `tests/v11-design-tokens.test.mjs` couvre `design-v11.css` : portée des jetons (scopés
  sous `body:has(.play-home)`, jamais à `:root`), position de la feuille en **dernier**
  dans la cascade, correspondance exacte avec les attentes de `design-smoke.mjs`
  (anti-dérive), contrastes WCAG AA de la palette sombre, présence des polices auto-hébergées.

## Historique des versions

`EXPERIENCE-V4.md` et `VNEXT-GUIDED.md` restent à la racine de `campus/` : ils décrivent
des choix pédagogiques encore en vigueur, pas un état visuel révolu.
