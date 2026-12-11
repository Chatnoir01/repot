# Campus V8 — comprendre, raisonner, vérifier

## Changement pédagogique
- Les 57 activités ont une nouvelle fiche originale de raisonnement, composée d'une méthode concrète et d'un piège à éviter. La fiche complète la méthode pas à pas sans remplacer les exemples d'origine.
- Les cinq approches de chaque activité se terminent par un contrôle formatif, soit 285 points d'autoévaluation. Il réutilise le générateur déterministe existant (256 variantes par activité) : le choix initial varie entre activités ; les variantes ne sont pas de nouveaux exercices de programmation.
- L'élève choisit une réponse, vérifie explicitement, reçoit une explication après validation et peut essayer un autre exemple. Une réponse demeure visible lors d'un déplacement dans le cours. Les variantes sont bornées et séparées par approche. Aucune écriture de progression, aucune XP, aucun test de code simulé ; le quiz et les ateliers existants restent inchangés.
- Plan repliable avec accès à chaque partie, indication de la méthode active, progression de lecture indépendante des preuves, hiérarchie pédagogique et boutons de navigation plus lisibles, accès explicite au laboratoire visuel existant. Les cinq méthodes restent accessibles dans Options et via Expliquer autrement. Respect du choix de lecture libre et des anciennes ancres.
- Le changement concerne le lecteur commun cours/quiz et aventures du Campus, pas la totalité des interfaces historiques séparées. Le modèle Nox n'est pas modifié.

## Vérification
- Test rouge initial : aucune fiche de raisonnement ni point formatif dans les cours. Quatre nouveaux tests couvrent l'ensemble des activités, variantes et isolation des états ; 256 tests verts localement.
- Vérification de structure des 10 pages, paquet public et empreintes.
- Smoke navigateur intégré à la CI : cinq langages, quatre largeurs 320/390/820/1440, échec puis réussite formative, réponse conservée, variante suivante, laboratoire et passage au quiz sans crédit de progression. Les résultats de la CI restent consultables dans GitHub.
- Les résultats techniques n'établissent pas un gain de compréhension chez des élèves réels ; une évaluation pédagogique sur utilisateurs est encore nécessaire. Les cours historiques de Fondations et labs, la création de nouveaux exercices exécutables et le mode examen restent à consolider.
