# Registre des travaux

Mission de finalisation, ouverte le 2026-12-25. Ce fichier dit ce qui est fait, ce qui reste et ce qui bloque. L'état détaillé est dans [`ETAT.md`](ETAT.md), la direction dans [`PLAN.md`](PLAN.md), les 43 exigences dans [`exigences.json`](exigences.json).

Règle : une ligne n'est « faite » que si un test ou une mesure le montre. Une absence de preuve s'écrit.

## Lots

| Lot | Sujet | État | Dépend de |
|---|---|---|---|
| A | Moteur C | fait, comparé à GCC 15.2 sur GitHub | rien |
| B | Récupérer l'utile des anciennes demandes | inventaire fait, intégration commencée | rien |
| C | Compléter les parcours | missions et fiches d'outils faites, leçons de C à compléter | A pour le C |
| D | Unifier les moteurs pédagogiques | à faire, points précis connus | B |
| E | Design | accueil, leçon, mission, Pratiquer, Bibliothèque, Fondations et Studio refaits ; Atelier et cours guidés à reprendre ; 17 anciennes feuilles à retirer | rien |
| F | Studio | à faire : plusieurs fichiers C, entrée clavier, mémoire visible | A |
| G | Fondations commerciales | à faire, sans rien activer | décisions du propriétaire |

## Fait

| Travail | Rouge | Vert |
|---|---|---|
| Moteur C remplacé | `&x` refusé, champs de `struct` faux, `p + 1` faux, `char mot[] = "…"` refusé | `tests/moteur-c.test.mjs`, 50 tests |
| Tout le C montré à l'élève est exécuté | rien ne le vérifiait sans navigateur | `tests/c-partout.test.mjs` : leçons, entraînement, épreuves |
| La leçon « Les pointeurs » lance le vrai `&score` | elle contournait la limite avec un tableau d'une case | `tests/memoire.test.mjs` |
| Leçon, entraînement et épreuve sur les objets ouverts au C | JavaScript et Python seulement | `tests/c-partout.test.mjs`, `tests/epreuves.test.mjs` |
| Semaine d'entraînement coupée à 320 px | dimanche hors de l'écran | `design-screenshots/revision-accueil-320.png` |
| Missions pour boucles et objets | 0 en JavaScript, 1 en Python | `tests/missions-code.test.mjs` : 25 missions, chaque piège refusé et expliqué |
| 54 activités employaient un outil jamais expliqué | 32 seulement étaient connues, avec une phrase d'aide | `tests/fiches-outils.test.mjs` : une fiche avec un exemple exécuté |
| L'écart observé arrive au conseil depuis les leçons, Fondations et les aventures | conseil générique | `tests/observation-partout.test.mjs` |
| Meilleur niveau atteignable ; Fondations lit le journal commun | niveau impossible à atteindre, mémoire en double | `tests/observation-partout.test.mjs` |
| Explication pas à pas du Studio | clair sur clair, contraste mesuré entre 1,2 et 1,7 | au moins 4,5, mesuré dans Edge sur les quatre pages |
| Du vrai code dès la 2e scène de la première leçon | 7e scène sur 8 | `tests/lecon.test.mjs` |

## Mesures

| Mesure | Avant | Après |
|---|---|---|
| Moteur C, poids compressé | 218 Ko, téléchargé d'un autre site à chaque publication | 45 Ko, dans le dépôt |
| Compiler et lancer un petit programme | 17 ms | 27 ms |

Temps médian de 15 lancements dans Node, machine occupée par d'autres tests. Le nouveau moteur est donc plus lent de quelques millisecondes, et plus juste.

## Comparaison avec GCC

`scripts/compare-gcc.mjs` lance chaque programme dans les deux moteurs, à chaque envoi sur GitHub, et exige la même sortie et le même code de fin. Le 2026-12-25, 390 programmes sur 390 concordent avec GCC 15.2.

Le premier passage donnait 309 sur 313. Trois programmes de contrôle modifiaient une donnée dans deux arguments du même `printf` : la norme du C laisse cet ordre libre, GCC commence par la droite et Campus par la gauche. Ils ont été réécrits. Le quatrième était une boucle sans fin voulue, que les deux arrêtent. **Reste donc une différence visible** : un élève qui écrit `printf("%d %d", depiler(), depiler())` peut lire un autre ordre sur son PC. Campus ne l'en avertit pas encore.

## Reste, dans l'ordre

1. Proposer la remédiation depuis le chemin, pas seulement dans « Toutes les notions ».
2. Leçons de C : mémoire dynamique, fichiers, tris.
3. Studio : plusieurs fichiers, entrée clavier, mémoire pas à pas. Le moteur C sait déjà fournir ces données.

## Ce que l'on ne sait pas encore

- Aucun essai sur un vrai téléphone, sur Safari ou avec un lecteur d'écran. Les tailles d'écran sont simulées dans Edge.
- Aucun élève réel n'a suivi le parcours. Rien ne permet donc d'affirmer que Campus fait mieux que Mimo.

## Décisions réservées au propriétaire

Fusion dans `main` et mise en ligne, tarifs, paiements réels, dépenses, données personnelles.
