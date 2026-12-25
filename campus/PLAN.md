# Campus : plan pour devenir numéro 1

Écrit le 2026-12-24. Proposition à valider par le propriétaire. L'état réel reste dans [`ETAT.md`](ETAT.md), les règles d'écran dans [`DESIGN.md`](DESIGN.md).

## Le pari

**Numéro 1 pour le débutant francophone qui part de zéro sur son téléphone et veut vraiment savoir programmer.**

On ne bat pas Mimo, Brilliant et Codecademy partout à la fois. On gagne d'abord ce terrain, puis on élargit. Notre promesse tient en trois verbes : **tu vois** ce que fait le programme, **tu fais** tourner du vrai code, **tu prouves** que tu sais refaire seul.

## Où on en est

Mesuré le 2026-12-24, écrans à 390 × 844.

| Constat | Mesure |
|---|---|
| Le chemin guidé est court | 13 leçons, 141 scènes, 145 minutes, 31 notions |
| Il se termine par des preuves | 4 projets, 5 épreuves, 17 problèmes en 41 variantes |
| Le reste est à côté du chemin | 95 activités, 91 aventures, 95 démonstrations visuelles, 12 projets de Studio |
| La bibliothèque est surtout un stock | 1 562 exercices Exercism dans 12 langages, à lire, presque tous non exécutés |
| Une leçon est claire | 8 éléments à toucher, un seul écran |
| « Pratiquer » ne l'est pas | 233 éléments à toucher, 5,7 écrans de haut |
| Le parcours et la bibliothèque non plus | 170 et 141 éléments à toucher |

Les chiffres se recoupent : une même activité peut avoir une aventure et une démonstration. **Le problème n'est pas le manque d'exercices. C'est qu'un élève ne sait pas lequel faire, quand, ni pourquoi.**

## Ce que font les autres

Sources publiques lues par une recherche. Nous n'avons encore utilisé aucune de ces applications : c'est une lacune à combler, pas un verdict.

| Produit | À égaler | Ouverture pour Campus |
|---|---|---|
| Mimo | leçons courtes, finition, aide sur l'erreur ([fiche](https://play.google.com/store/apps/details?id=com.getmimo)) | des utilisateurs disent ne pas vraiment apprendre à coder, ou rencontrer des notions jamais expliquées ([avis](https://www.trustpilot.com/review/mimo.org?page=2)) |
| Brilliant | chaque idée se manipule, la réponse réagit tout de suite ([méthode](https://brilliant.org/resources/choosing-brilliant/how-brilliant-teaches-math/)) | nous exécutons du vrai code dans la leçon |
| Tutoriels en général | exemples bien guidés | beaucoup finissent sans savoir commencer seuls ([freeCodeCamp](https://www.freecodecamp.org/news/how-to-break-free-from-tutorial-hell/)) |

## La méthode : une seule boucle pour tout

Chaque notion suit ces huit étapes. Chaque exercice existant reçoit une place dans la boucle, ou il quitte l'écran.

| Étape | L'élève | Ce qu'on a déjà |
|---|---|---|
| 1. Essayer | manipule avant tout mot technique | scènes jouables, 95 démonstrations |
| 2. Voir | suit le programme ligne par ligne | déroulés, pile, mémoire |
| 3. Comprendre | lit une idée, de plusieurs façons | « Expliquer autrement » |
| 4. Reconstruire | remet en ordre, complète, corrige | scènes, puzzles des aventures |
| 5. Écrire | écrit seul, testé par le vrai moteur | leçons, 38 exercices de Fondations C |
| 6. Retenir | revoit au bon moment | entraînement espacé |
| 7. Transférer | résout un problème jamais vu | épreuves, 95 activités, sélection Exercism |
| 8. Créer | fabrique une chose à lui et la montre | projets, Studio |

L'aide diminue de l'étape 4 à l'étape 7. On ne saute pas une étape, sauf si l'élève prouve qu'il sait déjà.

**Ce qui appuie ces choix.** Une méta-analyse de 139 interventions trouve un effet net de l'enseignement de la programmation, avec un effet moyen à fort de la visualisation ([Scherer et al., 2020](https://openarchive.usn.no/usn-xmlui/handle/11250/2649258)). Les exemples découpés en sous-buts aident au début, mais les résultats sont partagés ([étude](https://stemeducationjournal.springeropen.com/articles/10.1186/s40594-020-00222-7)). Résumés lus, pas les articles entiers. Rien de cela ne prouve que **notre** boucle marche : seul le chantier 6 le dira.

### Carte d'identité d'un exercice

Aucun exercice n'est montré à l'élève sans ces six réponses : quelle notion, quelle étape, quels prérequis, quelle erreur fréquente il révèle, quelle preuve il donne, quelle aide si on échoue.

## Les six chantiers

### 1. Trier et relier l'existant (en premier)

Commencé le 2026-12-24 : les 95 activités ont leur carte et leur place, et chaque leçon mène à ses missions quand il en existe. Les missions comptent dans le niveau des notions. Il n'y a plus qu'une liste à revoir. 66 missions ont été écrites pour sept leçons. Chaque leçon a au moins une mission dans chaque langage qu'elle enseigne. Les outils que les leçons n'enseignent pas ont une fiche avec un exemple à lancer. Les manques sont listés dans [`ETAT.md`](ETAT.md).

- Donner sa carte d'identité à chacune des 95 activités et à sa démonstration.
- Décider : dans le chemin, en renfort, ou retirée de l'écran. Rien n'est effacé du projet.
- Après chaque leçon, proposer 3 à 5 missions tirées de ce fonds, dans l'ordre de la boucle.
- Un seul calcul de progression et une seule révision, au lieu de deux.
- **Fini quand** chaque activité gardée s'atteint depuis une leçon, et qu'un test refuse un exercice sans carte.

### 2. Un design au niveau des meilleurs

- « Pratiquer », Parcours, Bibliothèque, Fondations et Studio passent dans le style des leçons : une idée et une action principale par écran.
- « Pratiquer » devient un bouton « Continuer », les notions à revoir, puis une recherche.
- Donner de la vie : mouvement qui explique, son et vibration réglables, Nox qui réagit à ce que fait l'élève.
- Remplir les écrans vides de l'entraînement avec le programme qui tourne, pas avec du décor.
- Retirer les 17 anciennes feuilles de style, écran par écran.
- **Fini quand** aucun écran d'apprentissage ne dépasse 25 éléments à toucher, et que des personnes extérieures préfèrent nos écrans à l'aveugle au moins une fois sur deux.

### 3. Un vrai parcours complet, en Python d'abord

- Passer de 12 leçons à une quarantaine en Python : dictionnaires, erreurs, fichiers, tris, découper un problème, lire le code d'un autre, chercher un bug, tester.
- Python d'abord : un parcours fini vaut mieux que cinq à moitié. JavaScript suit avec la même méthode, puis le C.
- Chaque groupe de leçons finit par un projet et une épreuve.
- **Fini quand** un élève qui termine sait créer seul un petit programme que nous ne lui avons pas décrit.

### 4. Choisir une centaine d'exercices dans la bibliothèque

- Prendre les meilleurs des 1 562, en Python, JavaScript et C, pour l'étape 7.
- Pour chacun : français simple, vérification réelle, cas limites, carte d'identité, licence citée.
- Le reste devient « Aller plus loin », hors du chemin.
- **Fini quand** les cent sont corrigés par un vrai moteur et reliés à une notion.

### 5. Jouer et créer

- Quatre jeux dont l'élève écrit les règles. Un seul existe : le jeu des étoiles.
- Chaque projet donne une chose à garder et à montrer.
- Une mission courte par jour, sans punition ni série perdue.
- **Fini quand** la moitié des testeurs relancent un jeu sans qu'on le leur demande.

### 6. Prouver avec de vraies personnes (dès maintenant)

- Utiliser Mimo, Brilliant et Sololearn sur téléphone, avec la même grille que Campus.
- Observer 5 débutants, corriger, recommencer avec 5 autres.
- Puis une trentaine de personnes : un petit test avant, un après, un autre une semaine plus tard.
- **Fini quand** on a ces chiffres, même s'ils sont mauvais.

## Quand pourra-t-on dire « numéro 1 » ?

Quand ces mesures seront tenues avec de vraies personnes. Les seuils sont une proposition.

| Critère | Aujourd'hui | Cible |
|---|---|---|
| Premier vrai exercice | 1 action depuis l'accueil | garder |
| Finit la première leçon sans aide extérieure | jamais mesuré | 9 sur 10 |
| Revient le lendemain | jamais mesuré | 4 sur 10 |
| Réussit un problème neuf une semaine après | jamais mesuré | 7 sur 10 |
| Crée seul un petit programme à la fin | jamais mesuré | 6 sur 10 |
| Préfère Campus après avoir essayé les deux | jamais mesuré | plus de la moitié |

## Ordre

1. Chantier 1 et début du chantier 6, en même temps.
2. Chantier 2, en commençant par « Pratiquer ».
3. Chantier 3, avec le chantier 4 qui nourrit ses épreuves.
4. Chantier 5, puis grand test du chantier 6.

Chaque lot reste petit, testé et envoyé. Après chaque série de tests avec des débutants, l'ordre peut changer.

## Ce qu'on ne fera pas

- Ajouter des exercices avant d'avoir relié ceux qui existent.
- Ouvrir de nouveaux langages avant un parcours Python complet.
- Faire payer une erreur, punir une absence, ou afficher un faux résultat.
- Écrire « meilleur que Mimo » sans mesure.

## Décisions du propriétaire

- Python en premier : oui ou non.
- Mise en ligne de la nouvelle version, qui n'est pas encore publique.
- Cinq débutants à trouver dans l'entourage.
- Plus tard : comptes en ligne et prix. Rien n'est lancé sans accord.
