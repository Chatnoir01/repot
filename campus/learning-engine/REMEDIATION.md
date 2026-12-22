# Remédiation expliquée

Le diagnostic décrit un **symptôme observé**, jamais une cause certaine. `error-dna.mjs` classe les observations en familles et propose une stratégie de prochaine vérification. `advice.mjs` fournit les libellés français correspondants.

## Chaîne

1. **Observation** : `logic-engine.mjs` (`compareBehavior`, `compareRows`) et `checkSuite` produisent un type d'écart précis (`missing-output`, `numeric-value`, `cell-type`, `same-display-mismatch`, etc.).
2. **Diagnostic** : `diagnose(event)` associe ce type à une famille et à une stratégie (`output-missing` / `check-output-reached`, `sql-cell-type` / `check-sql-types`, etc.). Pour `compile-error`, des motifs textuels séparent identifiant, bloc/accolade, type et syntaxe générique ; cette classification reste heuristique. Une prédiction incorrecte est signalée comme preuve conceptuelle à vérifier, pas comme un diagnostic de cause.
3. **Mémoire** : `orchestrator.observe` ne conserve dans l'historique partagé qu'une observation allowlistée d'un test échoué. Le stderr brut et le code source n'entrent jamais dans le journal. Les événements de prédiction, les tests réussis et les observations inconnues ne stockent pas d'observation.
4. **Guidance** : `guidance(id, history, event)` expose `family`, `strategy`, `action`, `assessment` et `observation`, avec `mastery: false`. Le Studio affiche la stratégie et le niveau de preuve sous l'écart observé.
5. **Plan de remédiation** : `remediationPlan(id, {history, review, practiceRecords, event, from, now})` ordonne les étapes réutilisant l'existant :
   - prérequis en difficulté (lien activité + cours),
   - retour sur la notion (cours),
   - exemple ciblé (variante adaptative, sans XP ni validation),
   - réévaluation avec les tests d'origine,
   - révision espacée si elle est due ou après une prédiction incorrecte.
   Les résultats historiques (`legacy-completed`) ne demandent qu'une réévaluation. `nextRemediation(ids, context)` choisit le plan le plus urgent : échec observé, puis révision due, puis résultat historique, à égalité l'activité la plus récemment observée.
6. **Mémorisation du code** : `play/review.mjs` accepte aussi des entrées `code:<activité>` dans le même stockage `devlab-play-review-v1` que les révisions de quiz. `recordCodeReview(storage, id, passed, now, assisted)` est appelé après chaque test évalué d'une activité de code (Studio, Atelier, Fondations, aventures Play). Un échec rend la réévaluation immédiate (niveau 0), une réussite autonome suit les intervalles 1, 3, 7, 14 puis 30 jours, et une réussite avec aide revient après 10 minutes sans avancer l'intervalle. Les identifiants préfixés gardent la réévaluation de code distincte de la révision de quiz d'une même activité. `dueCodeReviews(state, now)` liste les réévaluations échues. Le plan de remédiation les expose avec `focus: "review-due"` et une étape `kind: "review", mode: "code"` qui renvoie vers l'activité et ses tests d'origine ; l'accueil Essentiel l'annonce comme « Réévaluation espacée à faire ». Les défis générés et les activités web manuelles ne sont pas planifiés.
7. **Interface** : l'accueil Essentiel affiche « Ta prochaine remédiation » avec les étapes et leurs liens. Le plan est recalculé à partir du stockage local, sans compte ni appel distant.

## Limites

- Le plan est une aide déterministe : il ne mesure pas l'efficacité pédagogique des stratégies et ne prouve pas la maîtrise.
- Le compteur et la file de révision de Campus Play (`dueMissions`) restent limités aux quiz ; les réévaluations de code sont visibles dans la remédiation Essentiel et via les liens d'activité, pas dans le compteur « à revoir » de Play.
- Un test de code peut être marqué `assisted` dès qu'un indice, un coach ou une référence ont été ouverts dans la session d'exercice ; cette sémantique vient des interfaces existantes et n'est pas réinitialisée par le moteur de révision.
- Les erreurs de compilation des Fondations ne sont pas enregistrées dans l'historique partagé et ne programment donc pas de réévaluation espacée.
- Les événements `transfer` ne sont pas encore émis par les interfaces ; `transfer-demonstrated` reste donc inatteignable en pratique.
- Le coach adaptatif des Fondations conserve son propre historique de concepts ; il n'utilise pas encore `remediationPlan`.
- Aucun mode examen n'est fourni à ce stade.
- L'observation mémorisée est optionnelle : les événements déjà enregistrés sans observation restent valides et retombent sur la famille générique `output-mismatch`.
