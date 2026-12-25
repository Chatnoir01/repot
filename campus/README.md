# DEV/LAB Campus — fondation pédagogique

> Version expérimentale. Ce Campus est une nouvelle plateforme à côté des ateliers et de l'Academy V4, non une copie visuelle d'autres services de formation.

## Parcours disponibles

| Parcours | Moteur réel | Validation |
| --- | --- | --- |
| C | Moteur C de Campus (`academy-v4/c`), WebAssembly dans un Worker, comparé à GCC dans la CI | Sortie comparée à plusieurs cas issus du cursus V4 |
| JavaScript | Moteur JS du navigateur dans un Worker créé au sein d'une iframe sandboxée sans même origine | Fonctions appelées avec plusieurs entrées |
| HTML/CSS | Navigateur, prévisualisation dans une iframe sans scripts | Validation **manuelle**, pas de certification automatique |
| Python | Pyodide 0.27.7, laboratoire navigateur | Exercices avec résultats attendus, sans stdin interactif |
| SQL | sql.js 1.13.0, laboratoire navigateur | Requêtes et résultats comparés dans une base éphémère |

12 projets guidés (4 par parcours) et des projets personnels. Les projets peuvent contenir plusieurs fichiers. **Seul le fichier d'entrée est exécuté en C et JS** : le compilateur actuel ne lie pas plusieurs fichiers C, et le moteur JS ne résout pas les imports de modules du projet. Pour HTML/CSS, les fichiers \`index.html\` et \`style.css\` sont combinés dans l'aperçu.

## Apprentissage guidé

Chaque projet du catalogue possède un contenu original dans `campus/learning.mjs` : mise en situation concrète, comparaison imagée, explication de plusieurs lignes de code, trois étapes (« Comprendre », « Expérimenter », « Vérifier »), question courte avec justification et défi facultatif pour prolonger l'exercice.

Le questionnaire de compréhension est **pédagogique** : il n'accorde aucune validation automatique de projet. Les missions C et JavaScript sont validées uniquement par leurs vrais tests ; HTML/CSS repose sur une validation manuelle explicitement nommée. Une petite fenêtre de réussite apparaît lors de la première validation et suggère une mission suivante, sans inventer de certification.

Le style additionnel de ces séquences est regroupé dans `campus/guided.css` pour ne pas désorganiser les styles de l'IDE existant. Les tests Playwright couvrent désormais les trois étapes, les réponses incorrectes et correctes, les événements de validation, ainsi que la navigation mobile à 390 px sans débordement horizontal.

## Architecture

- \`catalog.mjs\` : déclarations de projets, cours, épreuves, compétences et contenus pédagogiques originaux.
- \`state.mjs\` : gestion et validation du stockage local (fichiers, projets, progression).
- \`runner.mjs\` : adaptateurs d'exécution distincts et isolés, limite de temps, CSP.
- \`app.mjs\` : contrôleur de navigation, explorateur de fichiers, édition, tests, sauvegarde, import/export.
- \`index.html\` et \`styles.css\` : interface statique, responsive, sans framework ni compte.

### Sécurité et vie privée

Le Campus n'envoie volontairement aucun code à un serveur et n'utilise pas de suivi publicitaire. Les données sont enregistrées dans \`localStorage\`, pas synchronisées entre appareils. L'export JSON contient **le code du projet** : il ne faut pas y mettre de clés ou de secrets.

L'exécution JavaScript est cloisonnée dans une iframe \`sandbox="allow-scripts"\` sans \`allow-same-origin\`, avec CSP restrictive et Worker dédié. Un chronomètre interrompt les boucles bloquantes. Ce mécanisme diminue les risques mais ne constitue **pas** une infrastructure d'exécution multitenant résistante à des attaquants déterminés ; l'usage est pédagogique et local. Une éventuelle exécution serveur demanderait des conteneurs/microVM isolés, une restriction du réseau et un contrôle des ressources.

L'aperçu HTML/CSS n'accorde pas le droit d'exécuter des scripts. Il bloque les requêtes réseau par CSP. Le compilateur C partage le Worker et les binaires WebAssembly vérifiés et épinglés dans \`../academy-v4/\`.

## Validation

\`\`\`bash
node --test tests/*.test.mjs
node scripts/verify.mjs
\`\`\`

Le workflow \`Campus checks\` exécute aussi un scénario Playwright/Chromium en HTTP local, avec les mêmes binaires C que ceux du site : chargement de la page, test JS, blocage d'une boucle infinie, aperçu HTML/CSS, compilation C et reprise après rechargement. Ne pas publier si cette suite échoue.

## Évolution

- Construire des projets plus longs, des checkpoints pédagogiques plus exigeants et des revues de code.
- Étendre l’éditeur local aux prochains langages ; le `textarea` reste le repli si le bundle CodeMirror ne charge pas.
- Renforcer l'isolation des laboratoires Python/SQL, auto-héberger les dépendances vérifiées et documenter les limites.
- Permettre un compilateur C complet, des projets C/JS multifichiers et du débogage.
- Envisager un compte utilisateur et une synchronisation **uniquement après** mise en place d'une politique de confidentialité, des contrôles d'accès et de la sécurité serveur.

## Organisation du produit

- `essentiel/` : accueil d’apprentissage et répertoire canonique, progression par état et recommandation explicite.
- `fondations/` : parcours C, défis et projet de stock, compiler et observer séparément.
- `universal/` : activités natives paginées et filtrées ; références externes distinctes, pas de validation automatique des ressources.
- `labs/` : Python, SQL et JavaScript avec CodeMirror et Worker ; dépendances distantes versionnées, sans garantie d'intégrité immuable. Voir son README avant une diffusion large.
- `learning-engine/` : registre, observations, diagnostics, explications et graphes pédagogiques. Le registre est calculé à partir du code, pas d'un total écrit à la main.

La progression commune distingue dernier test réussi, échec, activité sans résultat, pratique déclarée et validation historique à revérifier. Aucun de ces états ne constitue une certification de maîtrise. Les anciennes URLs et données locales restent compatibles.

### Diagnostic d’erreurs et remédiation expliquée
Les tests de l’Atelier JavaScript bénéficient désormais du même tutoriel d’écart que Python et SQL : position du premier écart, type d’observation et prochaine vérification, sans supposer la cause. Les préférences d’explication sont partagées entre l’Atelier, Campus Play et Fondations via `devlab-explanation-preferences-v1` ; l’ancienne clé de l’Atelier reste lue en secours. Les échecs de tests peuvent mémoriser un type d’observation allowlisté (jamais le code ni le diagnostic brut) dans l’historique partagé, et le Studio affiche la stratégie de vérification issue du moteur de guidance. L’accueil Essentiel propose un plan de remédiation ordonné (prérequis, cours, exemple ciblé, réévaluation, révision espacée) construit uniquement à partir des observations locales. Les tests de code évalués alimentent aussi une réévaluation espacée (`code:<activité>` dans `devlab-play-review-v1`) : échec dû immédiatement, réussite autonome à 1, 3, 7, 14 puis 30 jours, réussite avec aide après 10 minutes, sans se confondre avec la révision des quiz de la même activité. Ce plan est une aide déterministe, pas une preuve de maîtrise ; voir `learning-engine/REMEDIATION.md` pour les limites.

## Campus Play
Accueil jouable : séries courtes de questions liées au registre canonique, cinq univers, XP uniques par quiz réussi (20 XP), sauvegarde locale séparée. Les quiz sont des observations de prédiction, jamais des validations de compilation. Pas de compte, de pénalité de pause ni de classement. Le bouton Coder pour de vrai ouvre l’activité existante. Les choix de direction artistique et de rétention nécessitent des tests utilisateurs.

## Aventure pilote C (Campus Play V2)
Le registre des missions conserve les IDs des quiz V1 et introduit des identifiants de variantes indépendants, liés à activityId. Le stockage XP V2 lit l'ancien stockage sans le modifier. Les cinq langages et toutes les activités natives possèdent désormais au moins une question liée. Le pilote « Ta première fonction » ajoute un puzzle par déplacement de lignes et une compilation C réelle (réutilisation des cas et Worker du Studio). Le brouillon de l'aventure est local et indépendant du Studio, aucune fusion implicite de fichiers. Les échecs et réussites évaluables sont transmis à l'orchestrateur; les erreurs d'exécution ou annulations ne valident rien. Un vrai test réussi est nécessaire pour finir l'aventure; le puzzle ne vaut pas validation de code. Les points de reprise sont sauvegardés entre les étapes; le choix/puzzle en cours doit être repris si on quitte avant validation. Pas encore de synchronisation multi-onglet transactionnelle.

## Parcours d’aventures partagées
Les huit projets C/JS et les quarante-cinq exercices du laboratoire disposent d’une aventure dans adventure-catalog.mjs. Une seule interface réutilise les questions, puzzles et tests canoniques; JavaScript utilise le Worker isolé du laboratoire. Les sessions restent isolées par ID; le checkpoint historique c-functions est conservé. Les autres langages conservent leurs quiz et ateliers, sans annoncer d’exécution intégrée non disponible.

## Rappel actif et révisions Campus Play
Les réponses aux quiz rapides alimentent un registre local distinct des XP : une erreur est à revoir immédiatement, les succès sont espacés sur 1/3/7/14/30 jours. Un succès anticipé ne raccourcit pas l’intervalle. Ce calendrier est une heuristique initiale, pas une estimation clinique de mémoire ni une preuve de maîtrise. Les anciennes validations sans date de quiz ne sont pas inventées. Les environnements historiques sont conservés à #paths, en dehors du lobby.

## Aide adaptative sans IA générative
Campus Play propose les actions Je ne comprends pas, Expliquer autrement et Faire un autre exercice. Le moteur de préférences est partagé avec Fondations. Les variantes originales vérifiées couvrent quatre activités (affectation, for, fonctions C et JS) ; les autres disposent d'une méthode générale ou d'un lien vers la leçon. Les exercices alternatifs ne donnent pas de XP et ne remplacent pas une validation canonique. Les demandes d'aide signalent une tentative assistée. Les réponses aux variantes ne sont pas encore utilisées pour estimer la maîtrise ni conservées entre sessions.

### Pratique adaptative V2
85 questions complémentaires originales couvrent 85 activités dans les cinq univers. Les résultats des variantes sont sauvegardés séparément des XP et des preuves de maîtrise. La sélection privilégie une variante non vue, puis une erreur observée, puis une réussite plus ancienne, sans répétition immédiate si possible. Les explications identiques sont écartées dans une rotation. Les boutons restent disponibles après la vérification d'une réponse. Une réussite avec aide ramène la révision à dix minutes sans avancer le niveau de mémorisation. Cet intervalle est une heuristique, non une mesure scientifique individualisée. Les anciens enregistrements sans indicateur d'assistance sont préservés.

### Carte des parcours et couverture
Le parcours est une projection du registre canonique : chaque activité est accessible par quiz ou par atelier réel. Les statuts testés, pratiqués et quiz sont distingués. Les 85 questions complémentaires sont originales et ne remplacent ni les leçons, ni leurs cas de test. Chaque activité native a désormais au moins une variante, avec une seule variante pour certaines notions. Les réponses aux questions de pratique restent des preuves de quiz et non des validations de code. Les activités non exécutables automatiquement restent explicitement manuelles. Les objectifs de parcours exhaustif et d'apprentissage autonome nécessitent des tests utilisateurs.

### Aventures Python / SQL
Les quarante-cinq exercices pratiques Python, SQL et JavaScript s’exécutent dans le laboratoire sandbox avec leurs tests canoniques. Chacun dispose aussi d’une aventure en trois étapes qui réutilise ce même laboratoire, accessible directement depuis l’exercice sélectionné dans l’Atelier. JavaScript s’exécute dans un Worker isolé, sans accès à la page. Les exemples de puzzle ne sont pas la solution du test final. Le résultat d'un test groupé de laboratoire est distinct d'une preuve de maîtrise. Les moteurs restent chargés à la demande depuis les CDN versionnés du laboratoire. Les aides sont désormais enregistrées par étape, et une nouvelle étape repart sans aide tant qu'aucune aide supplémentaire n'a été demandée. Cette extension exige les smoke tests des trois runtimes avant publication.

### Fondations intégrées et projet de stock
Les 38 leçons/défis C ont une aventure à trace ordonnée, quiz et exécution réelle. Les traces restent des démonstrations préparées et ne sont pas présentées comme des observations de l'exécution de l'élève. Le moteur réutilise makeCases et les tests existants. Pour f39, aucun préfixe de référence n'est utilisé : il faut les trois sources personnelles f35/f36/f37, chacune identique à sa dernière source validée dans Campus Play. Une modification invalide le composant; un changement du préfixe en cours de test invalide le résultat. Les brouillons et validations des anciens ateliers ne sont pas écrasés ni fusionnés implicitement. La carte propose les liens natifs et les aventures. Les contrôles navigateur complets restent requis.

### Cours avant évaluation
La découverte d’une notion dans Campus Play et les nouvelles aventures ouvre désormais un cours distinct avant le quiz. Les révisions gardent le rappel actif sans exposer la leçon à l’avance ; l’utilisateur peut volontairement la revoir ou passer directement à la pratique. Les trois profils sont des approches éditoriales et non de véritables enseignants en direct. Quatre cours pilotes (f01, f08, f14, c-functions) disposent de trois explications développées avec des exemples originaux ; les autres réutilisent les cours, analogies, démonstrations et lectures existants. La découverte C suit l’ordre du répertoire au lieu de commencer au milieu du cursus. Aucun XP n’est donné pour la lecture. Les données existantes et les exercices d’origine restent intacts. Les cours nécessitent une relecture pédagogique et une validation navigateur avant publication.

Le bouton Revoir le cours est également disponible dans le tutoriel des quiz, puzzles et éditeurs : il ouvre un panneau de cours indépendant, sans recharger l’exercice ni modifier le brouillon. Une consultation pendant une tentative est comptabilisée comme une aide, pas comme une réussite autonome.

### Finitions : lecture progressive
Les cours affichent une partie à la fois avec précédent/suivant, indicateur de lecture et option cours complet. Les traces préparées sont manipulables étape par étape et explicitement distinguées de l'exécution réelle. Aucun XP ni état de maîtrise n'est attribué à cette navigation. Les raccourcis du lobby donnent accès aux univers, parcours, aventures et révisions; la révision garde le même moteur. Les contrôles clavier et les captures restent à confirmer par CI navigateur.

### Finitions : manipulation directe et feedback
Le puzzle accepte une sélection puis une destination, les flèches existantes et un glissement depuis la poignée (pointer events). Le déplacement seul ne valide rien. Les nouveaux XP affichent une confirmation uniquement si saveWin renvoie un gain. Un test en cours est un état neutre, avec arrêt explicite et conservation du code; un indice n'est plus affiché comme une réussite. Les tests de navigateur/tactiles restent obligatoires avant publication.

Le mode concentration est facultatif et ne reconstruit pas la mission : seules les sections secondaires sont masquées. Les raccourcis et les changements de vue permettent de le quitter. Le code saisi et l'état de la tentative restent en mémoire. Ce comportement est prévu dans les smoke tests, encore non exécutés.

### Accueil compact et navigation
La liste des aventures affiche quatre entrées par défaut, avec un compteur réel et un bouton permettant de développer/réduire tous les résultats du filtre. Le filtre distingue projets et laboratoires, Python, SQL, JavaScript, C, fondations C et toutes les aventures. Changer de filtre rétablit l'aperçu. Tous les identifiants, aventures, XP, états de validation et liens restent inchangés. Les raccourcis internes du lobby ne ferment plus une aventure active; ouvrir un autre environnement ou lancer un nouveau parcours garde le comportement existant. Les styles mobiles réduisent l'encombrement de l'en-tête et des cartes sans masquer les commandes. Tests de couverture et smoke responsive ajoutés.

### Direction visuelle Campus Play
Deux colonnes indépendantes sur ordinateur : mission, univers, parcours et aventures dans un flux continu; progression et liens dans une colonne secondaire. Sur mobile les deux flux s'empilent, avec les mêmes commandes et tous les contenus. Palette et géométrie propres à Play dans `play/lobby-design.css`. Le motif orbital est purement décoratif et n'est pas Nox; aucun modèle, rig ou asset Nox modifié. Les tests de géométrie vérifient l'alignement et l'absence de vide imposé par la colonne de progression. Le moteur pédagogique reste inchangé.

### Contrats pédagogiques par mission
67 fiches originales : deux objectifs observables, prérequis conseillés non bloquants, comparaison de raisonnements et situation de transfert. Les trois anciennes approches sont conservées et deux nouvelles approches sont ajoutées. Chaque cours présente les objectifs, la consigne de pratique canonique et les limites de ses preuves. Le quiz ne valide pas la maîtrise; les tests exécutables ne garantissent pas la méthode; HTML/CSS reste manuel. Les nouveaux fragments sont des créations éditoriales et non des cours universitaires importés. Les sources existantes restent accessibles. Les situations de transfert sont des invitations à pratiquer, pas de nouveaux exercices notés. Aucun changement de Nox, des IDs, tests canoniques ou XP.

### Carte de compétences
67 étapes numérotées sur cinq univers, regroupées par chapitres de six activités au maximum. Sélection de chapitre/étape, objectifs, prérequis conseillés et actions cours/quiz, aventure, code. Les états distinguent quiz réussi, tests réussis, pratique déclarée, retry et ancien résultat; le compteur ne confond pas quiz et validation pratique. Aucun verrou ni modification du stockage. La recommandation donne priorité aux tests échoués, puis aux résultats à revérifier et aux notions dont les prérequis ont une preuve de pratique. Le répertoire complet reste disponible.

### Lecture et navigation simplifiées
Le cours montre un sélecteur natif des cinq méthodes, le contenu de la méthode choisie et sa progression, puis un bouton Expliquer autrement. Les objectifs détaillés, prérequis, preuves et lectures restent accessibles par des sections repliables; le but principal reste visible. Aucun texte pédagogique supprimé. Après le changement de page, le titre de la nouvelle explication est ramené dans la zone visible. La fiche de la carte s'affiche directement sous le nœud sélectionné, sans panneau éloigné. Les tests navigateur vérifient les cinq méthodes, les objectifs accessibles, les détails ancrés et l'absence de débordement à trois largeurs. Aucun changement de Nox ou des preuves d'apprentissage.

### Écrans Campus
Quatre écrans exclusifs : mission (cours, quiz, aide, code), parcours (univers et carte), aventures (défis), progression (XP, révisions et liens). Les panneaux restent montés; la navigation modifie uniquement leur visibilité, sans effacer le brouillon, l’étape du cours ou la sélection du puzzle. Les anciens ancres #play-world-title et #path-title ouvrent le parcours; les liens externes au lobby restent gérés par le shell existant. Les tests navigateur couvrent le changement d’écran et la reprise de la tentative, ainsi que des boutons de démonstration d’au moins 44 px. La concentration reste facultative. Pas de modification des contenus, de Nox ni des règles de validation.
