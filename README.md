# Portfolio développeur — version initiale

Site personnel indépendant, en français, sur une branche de préparation. Le pseudonyme public est **Chatnoir01** ; aucun domaine personnalisé n'est configuré (publication prévue sur l'URL GitHub Pages).

## Contenus
- Accueil et présentation
- Projets, dont StopArnaques
- Laboratoire R&D (description générale uniquement)
- Technologies, À propos, Journal, Contact
- Confidentialité

## Architecture
HTML sémantique, CSS et JavaScript minimal, sans dépendances de compilation. Les liens sont **relatifs** pour fonctionner sur GitHub Pages sous `/repot/` ou sur un autre hébergement.

## Vérifier
```sh
npm run check        # syntaxe, tests et liens
npm run test         # suite de tests seule
npm run verify       # liens, métadonnées et secrets connus
npm run build:editor # reconstruit les bundles CodeMirror et Nox
```
Les scénarios navigateur (`node scripts/*-smoke.mjs`) nécessitent Playwright et Chrome, comme dans GitHub Actions.

## Consulter localement
Ouvrir `index.html` dans un navigateur ; certains navigateurs nécessitent un serveur HTTP pour tester tous les liens. Exemple : `python -m http.server 8000`.

## Publier (après validation)
1. Relire toutes les informations affichées ; confirmer le pseudonyme (Chatnoir01) et l'URL GitHub Pages attribuée.
2. Fusionner la branche dans `main`.
3. Dans GitHub : Settings > Pages > Build and deployment > Source : GitHub Actions.
4. Déclencher le workflow Pages et vérifier l'URL réellement attribuée.
5. Compléter les mentions légales et les informations d'hébergement réelles avant d'ouvrir un formulaire de contact.

Aucun dépôt privé, secret ou identifiant personnel n'est nécessaire pour publier ce portfolio.

## Limites assumées
- Le moyen de contact direct n'est pas encore défini (seul le profil GitHub est public).
- La recherche décrite est expérimentale ; aucune supériorité du détecteur n'est affirmée.
- Pas de formulaire fonctionnel ni de tracking.
- La configuration Pages dépend du compte GitHub, et n'est pas activée par la simple présence du workflow.
