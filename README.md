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

## Qualité & CI

Neuf workflows GitHub couvrent les pushes sur `main`, les pull requests ciblées et le déploiement GitHub Pages. Quatre **composite actions** partagées factorisent les étapes répétées (installation de Node, syntaxe + tests + verify, téléchargement du compilateur C WebAssembly, installation de Playwright) dans `.github/actions/` :

- `common-setup` : installation de Node 22 (cache npm optionnel lorsqu'un fichier de verrouillage est fourni)
- `check-verify` : vérification de syntaxe, suite de tests et vérification des pages/métadonnées
- `download-c-compiler` : téléchargement et vérification (SHA-256) de `compiler.wasm` + `assembler.wasm`
- `install-playwright` : installation de Playwright 1.56.1 et vérification du navigateur

Chaque workflow commence par `actions/checkout@v5` : une action locale (`./.github/actions/...`) ne peut être chargée qu'après le checkout du dépôt. Les étapes `run` des actions composites déclarent explicitement `shell: bash`.

### Commandes de vérification locale

```sh
npm run check        # syntaxe, tests et liens (équivalent CI)
npm run test         # suite de tests seule (403 tests)
npm run verify       # liens, métadonnées et secrets connus
npm run build:editor # reconstruit les bundles CodeMirror et Nox
npm run syntax       # garde-fou syntaxe JS/JSON seul
```

### Workflows

| Workflow | Événement | Rôle |
|----------|-----------|------|
| `campus-checks.yml` | push main | Tests, syntaxe, verify, compilateur C, smoke navigateur Campus |
| `browser-labs.yml` | push main / PR | 21 smoke tests navigateur (dont limites du moteur C, épreuves, explications, progression et sauvegarde, leçons, entraînement, projets, cours, design, labs, Nox), build editor, vérifications Python/SQL/C |
| `pages.yml` | push main | Déploiement GitHub Pages du site public |
| `portfolio-checks.yml` | push main / PR | Syntaxe, tests, verify du portfolio |
| `academy-c-checks.yml` | push main / PR | Compilateur C réel, curriculum, tests |
| `academy-v4-quality.yml` | push main / PR | V4 Academy : tests, compilateur WebAssembly, verify |
| `fondations-checks.yml` | push main | Tests Fondations C, compilateur, smoke navigateur |
| `fondations-observation-checks.yml` | push main / PR | Traces runtime, tests, Fondations C, smoke navigateur |
| `universal-exercises.yml` | PR ciblées / manuel | Import exercices universels (Python, SQL, JS, Go, Rust) |

## Consulter localement
Ouvrir `index.html` dans un navigateur ; certains navigateurs nécessitent un serveur HTTP pour tester tous les liens. Exemple : `python -m http.server 8000`.

Le Campus se trouve dans `campus/index.html` (parcours, studio, défis) ; l'index des cours guidés est dans `campus/cours.html` (12 cours guidés du Studio et 45 pratiques guidées de l'Atelier, avec recherche et progression locale) et le répertoire des activités dans `campus/essentiel/index.html`.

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
