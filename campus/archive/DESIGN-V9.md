# Campus V9 — identité Nox et expérience d'exercices

## Direction artistique
- Nox devient le signe de reconnaissance du Campus : pictogramme vectoriel original dérivé de la tête du modèle V35 (oreilles, lunettes, yeux verts), lisible à taille favicon, sans image distante. Logo et favicon communs aux cinq entrées principales (Campus, Fondations, Cours, Atelier et Bibliothèque). Le modèle 3D et ses animations ne changent pas.
- Une couleur d'action vert menthe sur le parcours sombre. La bibliothèque claire utilise le vert profond pour les actions et états choisis. Les états d'erreur sont distincts et portent des indications non chromatiques.
- Les exercices donnent priorité à la consigne, au code, à la sélection et à l'action de vérification. Les réponses du quiz, des aventures et des contrôles formatifs partagent le même composant de présentation. Retour de Nox sur les résultats, progression des aventures lisible en trois étapes, contrôle de code réel conservé.
- Les choix restent modifiables avant vérification. En aventure, une erreur identifie seulement la réponse essayée, sans révéler le bon choix. Changer de réponse efface le retour obsolète. Le résultat apparaît avant l'action principale. Les quiz et contrôles formatifs gardent leurs règles d'évaluation.
- Navigation clavier native, focus visible, libellés d'état accessibles, zones d'appui et réduction des animations. Aucune notation, XP, règle pédagogique ni moteur d'exécution remplacé.

## Vérification
Deux tests nouveaux, rouges avant implémentation puis verts; 258 tests unitaires locaux. La vérification navigateur existante est étendue à l'identité, aux choix, aux erreurs/réussites, à la reprise après erreur et aux quatre largeurs 320/390/820/1440. Le statut des vérifications distantes est consultable dans la PR.
Le repère concurrentiel est le principe d'exercices courts, de code interactif et de feedback immédiat décrit par Mimo; la direction graphique de Campus reste originale. Une supériorité sur Mimo n'est pas démontrée sans comparaison utilisateur. Les interfaces de code historiques ne sont pas entièrement refondues dans cette version.
