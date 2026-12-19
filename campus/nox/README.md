# Nox — compagnon pédagogique du Campus (V35, 5 décembre 2026)

Ce lot intègre le véritable modèle 3D V35 de Nox sur l'accueil du Campus, les missions guidées, les aventures et le Studio. Le compagnon est un affichage du moteur pédagogique existant, pas une nouvelle source de vérité. Il ne modifie ni l'XP, ni les critères de correction, ni les prérequis, ni les résultats des tests. Les réponses avec aide, les exemples complémentaires, les tests de code, les sorties d'exécution et les aperçus Web restent distincts. Pas d'IA conversationnelle, de requête externe ni de collecte supplémentaire.

## Intégration

- Une instance DOM partagée entre accueil, mission et Studio ; image de repli WebP de 13 406 octets, issue du GLB réel.
- 3D automatique dès que Nox entre dans la zone visible : Three.js 0.187.0, bundle ESM local (environ 623 Kio) et GLB autonome (5 656 180 octets). Pas de chargement pour les écrans où Nox est absent, ni quand le mouvement réduit est activé. Aucune CDN d'exécution.
- Annulation du chargement (AbortController), retour au poster sur échec réseau/WebGL, libération des géométries, matériaux, textures, canvas et contexte lors de la désactivation. Pause hors écran, onglet masqué, mode concentration et pendant les exécutions réelles ; cadence plafonnée à 24 images/s, DPR à 1,5. La compilation est annoncée sans faire concourir l'animation continue avec le moteur de code.
- Respect de la préférence de mouvement réduit (poster uniquement) ; texte accessible, boutons natifs. Les aides appellent les explications et indices existants et ne produisent aucune explication inventée.
- Le build de l'éditeur produit aussi le bundle 3D ; le paquet public exige le GLB, le poster, le bundle et les notices MIT de Three.js.

## Audit et optimisation du modèle

L'original privé NOX-V35.glb est conservé. SHA-256 : `5e83c71aa28aa0368b336c6d03db2f7a4dad603b973801b8a578330f01340346`.
gltf-validator 2.0.0-dev.3.10, rapport intégral (`maxIssues: 0`).

| Mesure | V35 original | V35 bornes/indices réparés | Version Campus |
|---|---:|---:|---:|
| Erreurs | 64 | 0 | 0 |
| Avertissements | 19 127 | 61 | 44 |
| Maillages / appels de dessin maximum observés | 291 | 291 | 105 |
| Triangles maximum observés | 119 708 | 119 708 | 119 708 |
| Nœuds | 393 | 393 | 169 |
| Clips | 8 | 8 | 8 |
| Maillages avec morphs | 22 | 22 | 22 |
| Octets | 6 209 276 | 6 209 984 | 5 656 180 |

Réparation : sept accesseurs VEC3 FLOAT, bornes min/max recalculées sur les valeurs binaires ; 19 066 indices d'articulation non nuls remplacés par zéro exclusivement pour les poids exactement nuls. Les valeurs des autres indices et toutes les influences non nulles sont conservées. Ensuite glTF-Transform 4.5.1 `join` : regroupement seulement des maillages frères statiques compatibles ; aucun maillage animé directement, skinné, avec morphs ou de matériau BLEND éligible. Nettoyage des ressources vides/inutilisées. Réduction de 63,9 % du nombre maximum d'appels de dessin. Les huit clips et leurs 347 canaux d'animation sont conservés.

SHA-256 copie réparée : `60b6ce936f42f92228fab9fca477abd7b2aaf9d05f15563137d273e8c082e7e5`.
SHA-256 GLB public : `71233016d47d48fe9d7f4d38f2caf7a1928bd1b4cbc81596f6a8ae612eae42b6`.

## Tests mesurés

- Chromium 141 / SwiftShader / Three.js 0.187.0 : 216 poses de la copie réparée et 216 poses de la version Campus (8 clips × 9 poses × 3 tailles : 390, 768, 1440 px). Matrices et morphs finis, morphs actifs dans chaque clip. À cadrage identique, 72 images comparées : maximum 36 pixels différents par image, écart moyen maximal 0,002303 sur une échelle de 255 ; aucune image strictement identique de bout en bout. Pas de perte visuellement significative décelée dans ces échantillons ; pas de garantie image par image.
- Nouveau test `scripts/nox-browser-smoke.mjs` : quatre tailles (320, 390, 820, 1440), image de repli, aucun chargement du modèle/bundle en mouvement réduit, mauvais quiz, aide réelle, réussite, XP inchangé, vrai test JS échoué/réussi, exécution libre, concentration, routes, activation automatique 3D mobile/bureau, déplacement du même canvas, annulation et libération en mouvement réduit, échec de chargement ; aventure JavaScript complète avec réponse assistée et vrais tests.
- `node --test tests/*.test.mjs` : 243 tests réussis. `scripts/campus-vnext-smoke.mjs` et `scripts/campus-browser-smoke.mjs` : verts, dont compilation C réelle en WebAssembly, JavaScript, aperçu Web, navigation mobile et persistance. `scripts/package-public-site.mjs` et `scripts/verify-packaged-runtime.mjs` : intégrité SHA-256 du paquet public.
- Le test Nox est inclus dans la CI navigateur après génération de l'éditeur/bundle.

## Limites

34 avertissements de tangentes générées au rendu, 10 avertissements de maillages skinnés non racine, quatre informations d'objets inutilisés. Le modèle est conforme sans erreur mais ces avertissements inter-moteurs ne sont pas masqués ; modifier les tangentes ou la hiérarchie des peaux nécessiterait une validation visuelle et des squelettes distincte. Aucun essai sur iPad/iPhone physique ; pas de chiffre de FPS ou d'autonomie revendiqué. Le GLB se charge seulement quand Nox devient visible. L’image de repli permet de continuer en cas d’échec. Compagnon intégré sur la page Campus principale ; les routes de bibliothèque et d'ateliers séparées sont inchangées.
