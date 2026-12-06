# Campus V7 — espace de pratique

## Ce qui change
- 57 activités canoniques, 5 langages, 11 familles de compétences. Le classement utilise le concept principal enregistré par le moteur ; il ne prétend pas décrire toutes les notions mobilisées.
- 3 difficultés éditoriales (N1 découverte, N2 application, N3 approfondissement) ; elles ne représentent pas la maîtrise de l’apprenant.
- 5 modes réellement disponibles : cours et quiz (57), aventure (53), exercices de code testables (53), projets sélectionnés (11), création web avec aperçu manuel (4). Les modes se chevauchent ; une activité n'est comptée qu'une fois dans le total.
- Espace de pratique accessible directement depuis « Pratiquer ». Filtres cumulables : langage, compétence, niveau, état, recherche et mode ; compteurs calculés à partir des autres filtres ; état des filtres conservé dans l'URL. Pagination préservée.
- Les cartes montrent l'objectif, le niveau, le dernier état observé, la nature de la preuve possible et les prérequis conseillés non confirmés. L'accès reste libre. Aucune réussite n'est attribuée à l'ouverture.
- Les modes cours/aventure ouvrent directement l'activité existante et ses mécanismes de progression ; les autres ouvrent l'environnement de pratique canonique. Les 4 activités web ne peuvent pas être proposées en mode tests ou aventure. Ne pas confondre prédiction, test et pratique manuelle.
- Même taxonomie dans le répertoire des cours Essentiel. La collection externe reste distincte : aucune difficulté ni validation Campus inventée pour les références non adaptées.
- Design plus sobre, palette Campus bleue/gris, carte compacte centrée sur l'activité, bouton principal selon le mode. Les moteurs, les contenus de cours, les données et le modèle 3D Nox ne sont pas modifiés.

## Vérifications
- Les trois premiers tests de classification échouaient avant implémentation ; sept tests de découverte vérifient désormais le classement, les liens valides et les exclusions, les prérequis et l'absence de modification de preuve.
- 252 tests unitaires verts localement ; 10 pages validées en structure. Un nouveau test navigateur vérifie les filtres, les compteurs, la persistance des filtres, les liens directs, l'absence de crédit à l'ouverture, les modes manuels et le répertoire des cours à 320/390/820/1440 px. Il est inclus dans la suite CI existante.
- Les résultats de CI et du déploiement sont consultables sur GitHub. Pas de mesure sur appareil physique ni de validation de compréhension par un panel d'apprenants.

## Limites et suite
La réécriture pédagogique détaillée et la création d'exercices nouveaux (en particulier pour les autres langages), le vrai mode examen et l'animation de course dédiée de Nox restent des chantiers séparés.
