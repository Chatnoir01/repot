# Campus VNext — parcours et compréhension (5 décembre 2026)

## Portée

Évolution de Campus DEV/LAB sur la base `3ae4ba151ed846350f8128fd4e5b280bcb640780`. Les cinq langages, les 57 activités natives, les routes directes, les aventures, les tests de code, l’éditeur et leurs données existantes sont conservés. Ce lot ne remplace pas le moteur de compilation ni les contenus pédagogiques déjà validés.

| Défaut reproduit | Correction |
| --- | --- |
| Une série Python neuve débutait par « Calculer un panier » plutôt que par la première fonction ; des séries proposaient des notions dépendantes sans résultat préalable. | Séries guidées de 1 à 3 missions disponibles, construites à partir des prérequis éditoriaux ; exploration et liens directs toujours libres. |
| Un XP historique pouvait faire passer un ancien quiz pour une notion comprise alors qu’une prédiction plus récente était incorrecte ou aidée. | État de préparation séparé de l’XP, fondé sur les dernières observations et, si la prédiction a expiré du journal, le registre de révision. L’erreur observée reste prioritaire. |
| La carte conservait le badge de quiz historique malgré une prédiction incorrecte récente. | Badge de prédiction à revoir ou aidée ; résultats de code et prédictions affichés séparément. |
| Les activités n’avaient pas de difficulté cohérente dans le catalogue. | Classification éditoriale des 57 activités (Découverte, Application, Approfondissement), filtrage combinable, objectifs visibles, et cinq points d’entrée en tête de bibliothèque. |
| Le résultat d’une série ne distinguait pas l’aide ni les missions passées. | Bilan détaillé, liens vers la pratique réelle, exemple complémentaire facultatif sans nouvel XP. |
| La reprise après rechargement pouvait changer de langage. | Dernier monde d’étude conservé indépendamment de la progression. |

## Contrats

- Les quiz **ne sont pas des tests de code**. La réussite sans aide indique qu’une réponse a été donnée correctement pendant une tentative ; elle ne constitue pas une mesure de maîtrise. Le Web conserve la pratique déclarée et l’aperçu, pas une validation automatique.
- La difficulté est une classification éditoriale de l’activité, pas un niveau personnel mesuré. Le niveau de jeu reste un compteur d’XP.
- Une mission directe, une aventure ou l’exploration libre reste accessible même si un prérequis conseillé manque. Une série guidée ne complète pas artificiellement ses places avec des missions déjà réussies tant que de nouvelles activités disponibles existent.
- Les clés historiques ne changent pas. Seule la préférence du monde d’étude utilise une nouvelle clé locale. Pas de backend ou de transmission de données supplémentaires.
- La reprise reconstruit le prochain parcours à partir du monde et des observations ; elle ne restaure pas toutes les étapes d'un cours interrompu.
- Le bilan présente les résultats des variantes facultatives observées dans cette série, sans les confondre avec les réussites de quiz ou de code.

## Validation

- Avant modification : 227 tests existants verts ; cinq nouvelles régressions rouges ; le scénario navigateur Python reproduit le mauvais point d’entrée.
- Tests ciblés : graphes complets et acycliques, décisions pour cinq mondes, historique ancien et aide, résultats de code, classement et filtre, bilan, reprise, carte de compétences.
- `node --test tests/*.test.mjs` et `node scripts/verify.mjs`.
- `scripts/campus-vnext-smoke.mjs` : Chromium, 320 / 390 / 820 / 1440 px ; mauvais choix, réussite, aide, passage, révision du même exemple, exercice complémentaire, XP, reprise, niveau et remise à zéro des filtres. Exécuté également par le test design existant.
- Les tests de conception, de bibliothèque et de progression partagée restent inclus dans le contrôle navigateur.

Ce lot ne prétend ni avoir évalué la compréhension de véritables élèves ni avoir établi un classement face aux concurrents. De tels résultats nécessitent des observations comparables et un benchmark d’utilisation.
