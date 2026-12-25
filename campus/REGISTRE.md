# Registre des travaux

Mission de finalisation, ouverte le 2026-12-25. Ce fichier dit ce qui est fait, ce qui reste et ce qui bloque. L'état détaillé est dans [`ETAT.md`](ETAT.md), la direction dans [`PLAN.md`](PLAN.md), les 43 exigences dans [`exigences.json`](exigences.json).

Règle : une ligne n'est « faite » que si un test ou une mesure le montre. Une absence de preuve s'écrit.

## Lots

| Lot | Sujet | État | Dépend de |
|---|---|---|---|
| A | Moteur C | fait en local, comparaison avec GCC à lire sur GitHub | rien |
| B | Récupérer l'utile des anciennes demandes | inventaire fait, intégration commencée | rien |
| C | Compléter les parcours | en cours : missions JavaScript et Python, notions non enseignées, fiches en C | A pour le C |
| D | Unifier les moteurs pédagogiques | à faire, points précis connus | B |
| E | Design | accueil, leçon et mission refaits ; Pratiquer, Bibliothèque, Fondations et Studio à refaire | rien |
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

## Mesures

| Mesure | Avant | Après |
|---|---|---|
| Moteur C, poids compressé | 218 Ko, téléchargé d'un autre site à chaque publication | 45 Ko, dans le dépôt |
| Compiler et lancer un petit programme | 17 ms | 27 ms |

Temps médian de 15 lancements dans Node, machine occupée par d'autres tests. Le nouveau moteur est donc plus lent de quelques millisecondes, et plus juste.

## Reste, dans l'ordre

1. Donner le vrai écart observé au conseil d'erreur dans les leçons, Fondations et les aventures. Aujourd'hui, seuls le Studio et les ateliers le font.
2. Rendre atteignable le meilleur niveau de Learning DNA, puis supprimer la mémoire parallèle de Fondations après migration.
3. Proposer la remédiation depuis le chemin, pas seulement dans « Toutes les notions ».
4. Lancer du vrai code plus tôt dans la première leçon. Il arrive à la 7e scène sur 8.
5. Leçons de C : mémoire dynamique, fichiers, tris.
6. Refaire Pratiquer, Bibliothèque, Fondations et Studio dans le nouveau style.
7. Studio : plusieurs fichiers, entrée clavier, mémoire pas à pas. Le moteur C sait déjà fournir ces données.

## Ce que l'on ne sait pas encore

- Aucun essai sur un vrai téléphone, sur Safari ou avec un lecteur d'écran. Les tailles d'écran sont simulées dans Edge.
- Aucun élève réel n'a suivi le parcours. Rien ne permet donc d'affirmer que Campus fait mieux que Mimo.

## Décisions réservées au propriétaire

Fusion dans `main` et mise en ligne, tarifs, paiements réels, dépenses, données personnelles.
