# Campus : système de design « La trace »

Référence actuelle. `DESIGN-V5.md` et `DESIGN-V11.md` restent comme historique.

## Idée directrice

Apprendre à coder, c'est voir ce que fait le programme. La couleur sert donc à montrer, pas à décorer.

| Couleur | Sens | Jamais pour |
|---|---|---|
| Vert Nox | où en est le programme, l'action possible, le juste | décorer une carte |
| Jaune | ce qui vient de changer, ce qu'on tient | un avertissement |
| Corail | ce qui est à corriger | une suppression ou une promotion |

### La nuit et le jour

- La nuit (fond sombre) : le programme et le parcours de l’élève. Accueil, Pratiquer, Studio, atelier de Fondations, recherche de la Bibliothèque, « Ce que tu sais faire », missions, fins de leçon, d’entraînement, de projet et d’épreuve réussie.
- Le jour (fond clair) : la page où l’on lit et réfléchit. Questions, déroulé, erreurs, explications de Fondations, liste de la Bibliothèque.
- La nuit ne crée pas d’autres composants : elle redéfinit les jetons `--n-*` dans un seul bloc de `ui.css`. Pour rendre un écran sombre, ajoute son sélecteur à ce bloc.
- Dans la nuit, un fond vert ou jaune porte un texte `--n-nuit`, jamais `--n-encre` (devenu clair).

### La lune et le chemin

- Nox se tient devant une lune verte, à deux moments seulement : le départ (accueil) et la réussite, y compris les fenêtres de Fondations et du Studio. Ailleurs, Nox reste petit, sur une pastille verte quand le fond est sombre.
- L’anneau de l’accueil a une part par leçon. Une part s’allume quand la leçon est terminée (`--faites`, `--total`, posés par `peindreChemin`). La phrase sous « Ton chemin » dit le même nombre.
- Le chemin se lit comme un programme : le fil est vert jusqu’à la ligne en cours, qui est la seule entièrement allumée. Un projet est décalé, comme un bloc. Une épreuve ferme un groupe.
- Une case remplie est un vrai résultat : question réussie, notion, jour, mission. Aucune case décorative.

### Pratiquer, Bibliothèque, Fondations, Studio

- Pratiquer : l'entraînement du jour d'abord, avec la même carte que l'accueil (`peindreSeance`). Un défi porte trois segments, un par mission réussie.
- Bibliothèque : la recherche occupe la nuit, la liste se lit au jour. Le trait à gauche d'une ligne est vert si le dernier test est réussi, jaune si l'activité est à reprendre, gris sinon. L'état est aussi écrit.
- Fondations : à gauche on lit, à droite le programme tourne. Une seule action pleine, « Tester ma solution ». Recommencer, Un indice et Observer sont des liens. Stop n'apparaît que pendant l'exécution.
- Studio : le code, le terminal et la vérification sont les seules surfaces. La barre langage et moteur reste lue par les lecteurs d'écran, sans être affichée.
- Un message se reconnaît à son trait de gauche : corail pour un écart, jaune pour une aide, vert pour l'objectif ou une réussite.

### Les gestes

- Une réponse est une touche : elle s’enfonce et reste enfoncée. Son numéro marche aussi au clavier.
- Juste : tout le quai s’allume en vert. Faux : fond doux et trait de corail. Le signe ✓ ou ✗ et le titre portent la même information.
- Mission réussie : le quai passe à la nuit (`data-mission="reussie"` sur `#retour`).

### Le mouvement

- Il explique un trajet, moins d’une demi-seconde pendant la leçon : la ligne allumée glisse (`--de`), la valeur lue rejoint sa boîte (`envoyer`, seulement à l’étape `ajout` d’un tableau), la boîte modifiée montre « avant → après ».
- À la fin : la lune monte, les cases se remplissent, les lignes entrent une à une. Rien ne tourne en boucle.
- Seuls `transform` et `opacity` sont animés. Avec `prefers-reduced-motion`, tout s’affiche d’un coup.
- Aucun mouvement ne laisse croire que du code tourne quand ce n’est pas le cas.

Une variable a la même forme partout : une boîte étiquetée. Un tableau est une rangée de boîtes numérotées. Le code est sur fond sombre, l'explication sur fond clair.

## Navigation

- Quatre espaces : Apprendre, Pratiquer, Studio, Progression. L'en-tête est identique sur les six pages (vérifié par `tests/campus-product-shell.test.mjs`).
- Tout le reste est dans Explorer.
- Mobile : barre basse. À partir de 1080 px : colonne à gauche.
- Pendant une mission sur téléphone, l'en-tête et le titre de page disparaissent, la barre basse reste.

## Feuilles

`ui.css` est chargée en dernier. Ses règles sont imbriquées sous `:is(body,#ui#ui)`, ce qui leur donne la priorité sur les feuilles historiques sans `!important`. Les jetons `--n-*` sont la seule source de couleurs pour du nouveau code. Le lecteur de leçon n'utilise que `ui.css` et `lecon/lecon.css`.

Dette connue : les 17 feuilles historiques sont toujours chargées par `index.html`. Les retirer demande un lot séparé, écran par écran.

## Leçons jouables (`lecon/`)

- Ordre : premiers pas, conditions, boucles et tableaux, tant que, fonctions, pile d'appels, texte, listes, objets, pointeurs (C seulement), SQL, HTML et CSS. Une leçon n'emploie jamais une notion qu'une leçon précédente n'a pas présentée.
- `ordre` : deux lignes indépendantes (`libres`) peuvent s'échanger. Un programme correct n'est jamais refusé.
- Un programme sans fin est signalé comme un problème du programme, pas comme une panne du moteur.
- SQL et web n'existent que dans un langage (`langues`) et ne changent pas celui choisi par l'élève.
- Web : les critères se lisent dans la page réellement affichée (`allow-same-origin`, jamais `allow-scripts` avec). SQL : chaque requête à écrire est essayée sur deux stocks différents.
- Texte, listes et objets : un programme est décrit une fois (`rendreProgramme`) puis rendu en JS, Python et C. En C, une liste est un tableau de 10 places et un compteur `n`, un texte un `char *`. Les objets existent dans les trois langages ; en C, ce sont des `struct` (depuis le moteur du 2026-12-25).
- `atelier` : une liste ou une fiche à transformer par des actions. La ligne de code affichée fait exactement ce que montre l'écran.
- `empiler` : l'élève joue l'ordinateur et choisit d'entrer dans un appel, de suivre ou de revenir. `partage` : deux noms pour les mêmes cases, à côté d'une vraie copie.
- Pile d'appels : un cadre par appel, le plus récent en haut, avec ses propres boîtes. Une flèche `▲ p` marque la case visée par un pointeur.
- Une limite de Campus n'est jamais présentée comme une erreur de l'élève, et ne compte pas comme un essai raté (`phase:"limit"`, `horsPortee`).
- Pointeurs : `&` et `p + 1` sont réellement exécutés par le moteur C (depuis le 2026-12-25).
- Déroulé sur téléphone : la mémoire colle en haut, la note en bas, et la ligne en cours reste visible entre les deux. `scripts/lecon-smoke.mjs` le contrôle à chaque pas à 320 px (sauf les tables SQL).
- Deux scènes d'une leçon n'ont jamais le même titre : le bilan les cite.
- `lecons.mjs`, `lecons-suite.mjs`, `lecons-memoire.mjs`, `lecons-structures.mjs`, `lecons-donnees.mjs` : contenu et logique, sans DOM. `moteurs.mjs` : appels aux moteurs réels. `lecon.mjs` : écran.
- Une trace est calculée à partir des valeurs choisies par l'élève. Seules les scènes `executer`, `completer` et `ecrire` parlent d'exécution, et elles passent par le vrai moteur.
- Un programme écrit par l'élève est testé avec au moins deux jeux de données.
- Une erreur n'est nommée que si la sortie réelle la reconnaît (`diagnostic`). Sinon on montre l'écart, sans supposer.
- Une question ratée revient une fois avant la fin. Le premier résultat n'est jamais réécrit : le bilan compte les réussites du premier coup, sans aide.

## Expliquer autrement (`lecon/explications.mjs`, `lecon/autrement.mjs`)

- Proposé après chaque erreur liée à une notion, dans les leçons, l'entraînement et les projets. Il explique l'idée, jamais la réponse de l'exercice en cours.
- Changer d'explication, c'est changer de représentation : ligne par ligne, deux cas comparés, schéma, situation du quotidien, définition précise. Les conseils généraux de `learning-engine/explanation-engine.mjs` restent dans Fondations et les ateliers.
- « Deux cas » : le même programme avec deux valeurs. Les lignes sautées et les résultats sont calculés par le déroulé de la leçon, pas écrits à la main.
- Une forme vue reste accessible. Celle que l'élève juge « plus claire » passe devant la fois suivante. C'est une préférence enregistrée, pas un « style d'apprentissage ».
- La question neuve sert à vérifier. Elle ne change ni le score ni la mémoire.
- Dans une leçon ou un projet, l'ouvrir compte comme une aide.

## Entraînement (`lecon/entrainement.mjs`)
- HTML et CSS (`lecon/entrainement-web.mjs`) : assembler ou corriger, puis écrire. Les critères lisent la page affichée ; le code n'est relu que pour ses fermetures, que le navigateur répare en silence. Accents, majuscules et apostrophes ne comptent pas. Rien n'est coché avant la vérification, et la solution n'apparaît qu'après une erreur.

- Une séance : huit questions, trois minutes environ, dans l'écran des leçons (`?s=jour` ou `?s=<leçon>`, `&g=` fixe la graine).
- Chaque question est générée. Un programme est décrit une fois puis rendu en JS, Python et C ; les tests exécutent le code affiché et le comparent à la réponse attendue.
- Une mauvaise proposition correspond à une confusion connue, et la correction la nomme. Sinon on montre seulement le déroulé.
- Difficulté : reconnaître (choix), puis retrouver (saisie), puis combiner. Deux réussites de suite montent d'un palier, une erreur redescend.
- Une erreur ajoute une question neuve sur la même notion, une seule fois. Seule la première réponse compte.
- Mémoire de 0 à 5 : une réussite à l'échéance l'augmente (1, 3, 7, 14, 30 jours), réviser en avance ne la gonfle pas, une erreur la baisse d'un cran.
- `construire` : du code assemblé au doigt, jugé par le vrai moteur sur deux jeux de données. En C, l'enveloppe (`main`) est cachée à l'écran mais bien exécutée.
- Pas de vies, pas de série perdue, pas de verrou : la semaine montre les jours faits, sans reproche.

## Mini-projets (`lecon/projets.mjs`, `?p=<projet>`)

- Quatre projets, après boucles (cagnotte), fonctions (jeu des étoiles), objets (soirée film, JS et Python) et web (page à télécharger). Ils sont ouverts à tous, sans verrou, et n'emploient que des notions déjà présentées.
- Un seul programme grandit : le code de l'élève est repris tel quel à l'étape suivante. Une étape passée est remplie par l'exemple.
- Code et brouillons sont gardés dans le navigateur (`devlab-projets-v1`). Le langage se choisit au départ et ne change plus en route.
- L'élève choisit des valeurs et du contenu : une règle du jeu est jugée sur ce qu'elle doit garantir, pas sur un nombre imposé.
- Jeu (`jeu-etoiles.mjs`) : l'écran est fourni, les règles viennent de l'élève. Son code tourne dans un worker, dans un cadre `allow-scripts` seul, sans réseau. Une règle qui ne répond pas est arrêtée et nommée.
- L'indice vient d'abord ; la solution ne s'ouvre qu'après. Le bilan compte les étapes réussies sans indice.
- Le code déjà écrit est replié : l'éditeur reste visible sans défiler sur un téléphone.

## Épreuves (`lecon/epreuves.mjs`, `lecon/epreuve-ecran.mjs`, `?e=<épreuve>`)

- Une par groupe de leçons : bases, textes et données, pile et pointeurs, SQL, page web. Rien n'est verrouillé.
- Aucun indice, aucune solution avant d'avoir rendu. L'élève peut essayer son programme sur l'exemple autant qu'il veut, et le rend une seule fois.
- Tant que l'exemple échoue, rien n'est compté : une faute de frappe n'est pas un échec.
- Les autres cas visent les bords (égalité au seuil, rien à compter, dernière case). Chaque problème a un piège : une réponse fausse qui réussit l'exemple. Les tests vérifient que les autres cas la refusent.
- Un problème de récursion refuse un programme qui ne s'appelle pas lui-même, avant de compter quoi que ce soit : l'énoncé le demande.
- Recommencer donne la variante suivante de chaque problème. Le dernier résultat compte, dans les deux sens.
- Un nouveau problème doit utiliser un contexte absent des leçons et seulement des notions déjà vues.
- Le verdict amène les lignes ✓ et ✗ sous les yeux : il ne doit pas les cacher.

## Exercices et compétences

- Quai d'exercice (`.quai-exercice`) : la correction et l'action suivante sont toujours ensemble, collées en bas de l'écran. Une seule action pleine à la fois ; une action verrouillée n'est pas affichée. Les prolongements (« Vérifier sur un autre exemple », « Pratiquer cette notion ») viennent après le quai.
- Progression (`play/competences.mjs`) : une case par activité. Seul un test de code réussi vaut « Validé » ; un quiz, une aide ou une pratique déclarée restent « En cours » ; un dernier échec repasse en « À reprendre ». Les XP restent affichés, au second plan.
- Notions des leçons (`play/notions.mjs`) : cinq niveaux, tirés des leçons, de l'entraînement et des projets. Finir une leçon ne vaut jamais une réussite. Détail dans `ETAT.md`.
- Sauvegarde (`sauvegarde.mjs`) : un fichier, gardé par l'élève. On montre ce qu'il contient et ce qui sera remplacé avant d'agir.
- Au doigt, tout ce qui s'appuie fait au moins 44 px de haut.

## Limites

- Tailles d'écran émulées dans un navigateur de bureau. Aucun essai sur téléphone physique, ni avec un lecteur d'écran.
- Python télécharge son moteur au premier lancement et demande donc une connexion.
- Aucun essai avec de vrais débutants n'a encore eu lieu.

## Protocole d'essai avec des débutants

Cinq à huit personnes n'ayant jamais codé, sur leur propre téléphone, sans aide ni démonstration.

1. « Commence à apprendre. » Noter le temps et le nombre de gestes jusqu'à la première réponse. Objectif : moins de 30 secondes.
2. Terminer la première leçon. Noter les blocages, les retours en arrière et l'abandon éventuel.
3. Après une erreur : « Qu'est-ce qui n'allait pas ? » L'explication doit être redite avec leurs mots.
4. « Trouve un exercice Python. » Noter le chemin suivi.
5. Le lendemain, sans Campus : prévoir le résultat d'une boucle nouvelle sur papier. C'est la mesure qui compte.

Seuil proposé : quatre personnes sur cinq réussissent les étapes 1, 2 et 4 sans aide. Un même blocage vu deux fois devient une correction prioritaire.
