// Original editorial fragments. Each row: activity, suggested prerequisites, two observable objectives, contrast, transfer.
const rows=[
 [
  "f01",
  [],
  "Repérer main et printf dans un programme.",
  "Écrire un message dans la sortie standard.",
  "Les guillemets délimitent le message ; le nom printf est une instruction, pas du texte à afficher.",
  "Un panneau de gare affiche le nom du prochain train. Change le texte entre guillemets et prédis la nouvelle sortie."
 ],
 [
  "f02",
  [
   "f01"
  ],
  "Distinguer un saut de ligne d’un espace.",
  "Construire une sortie sur plusieurs lignes.",
  "Un espace sépare deux mots sur la même ligne ; \\n déplace la sortie vers la ligne suivante.",
  "Compose un ticket avec un nom de magasin et un prix sur deux lignes. Vérifie l’ordre et les sauts de ligne."
 ],
 [
  "f03",
  [
   "f01"
  ],
  "Déclarer un entier et identifier sa valeur.",
  "Afficher la valeur d’une variable avec %d.",
  "Afficher \"age\" écrit les lettres ; afficher un entier avec %d utilise sa valeur actuelle.",
  "Stocke un nombre de places disponibles, affiche-le, puis change seulement l’initialisation."
 ],
 [
  "f04",
  [
   "f01"
  ],
  "Distinguer commentaire et instruction exécutée.",
  "Documenter une intention sans modifier la sortie.",
  "Une instruction printf produit une sortie ; un commentaire est ignoré. En C89, utilise /* ... */ ; // est standard depuis C99.",
  "Ajoute un commentaire qui explique un calcul, puis vérifie que le résultat du programme ne change pas."
 ],
 [
  "f05",
  [
   "f03"
  ],
  "Calculer une somme de variables.",
  "Réutiliser le résultat dans l’affichage.",
  "L’addition de deux entiers calcule une valeur ; écrire directement le résultat ne s’adapte pas aux entrées.",
  "Additionne les places libres de deux salles. Modifie l’une des quantités et recalcule."
 ],
 [
  "f06",
  [
   "f05"
  ],
  "Associer multiplication et répétition d’une quantité.",
  "Calculer un montant à partir de deux données.",
  "Additionner prix et quantité n’a pas le même sens que multiplier un prix unitaire par le nombre d’articles.",
  "Calcule le prix de plusieurs tickets identiques ; compare une quantité nulle et une quantité positive."
 ],
 [
  "f07",
  [
   "f03",
   "f06"
  ],
  "Prédire le quotient de deux entiers positifs.",
  "Distinguer quotient entier et résultat décimal.",
  "Avec deux int, 13 / 5 donne 2 ; une division en virgule flottante peut conserver une fraction. Ne divise jamais par zéro.",
  "Répartis 17 bouteilles dans des caisses de 4 et détermine combien de caisses complètes tu obtiens."
 ],
 [
  "f08",
  [
   "f05"
  ],
  "Lire l’ancienne valeur d’une variable.",
  "Mettre à jour cette valeur avec une affectation composée.",
  "points = 4 remplace la valeur ; points += 4 ajoute quatre à la valeur qui existait avant.",
  "Un solde reçoit un dépôt puis subit une dépense. Écris l’état après chaque opération, sans repartir de la valeur initiale."
 ],
 [
  "f09",
  [
   "f07"
  ],
  "Calculer le reste d’une division entière positive.",
  "Choisir le modulo pour représenter des éléments non répartis.",
  "Le quotient indique le nombre de groupes complets, le modulo indique ce qui reste ; le diviseur doit être non nul.",
  "Répartis 26 objets par lots de 7. Explique séparément le nombre de lots et le nombre d’objets restants."
 ],
 [
  "f10",
  [
   "f03"
  ],
  "Lire une comparaison de seuil.",
  "Exécuter une instruction seulement si la condition est vraie.",
  "Un seuil inclusif accepte la valeur limite ; un seuil strict l’exclut.",
  "Déclenche une alerte si un réservoir atteint au moins 80 unités. Examine les valeurs 79, 80 et 81."
 ],
 [
  "f11",
  [
   "f10"
  ],
  "Choisir entre deux branches exclusives.",
  "Prédire la sortie lorsque la condition est fausse.",
  "Deux if indépendants peuvent exécuter deux blocs ; if/else choisit un seul des deux chemins.",
  "Décide si un colis est lourd ou léger selon un seuil. Vérifie les deux côtés du seuil."
 ],
 [
  "f12",
  [
   "f11"
  ],
  "Combiner deux critères avec ET.",
  "Refuser une action si un seul critère nécessaire manque.",
  "Avec &&, un critère vrai ne compense pas un critère faux ; avec ||, il peut suffire.",
  "Une salle exige un badge valide et une place libre. Construis les quatre combinaisons possibles."
 ],
 [
  "f13",
  [
   "f12"
  ],
  "Employer OU pour des alternatives.",
  "Comparer les résultats de ET et OU.",
  "Avec ||, deux critères vrais restent acceptés : ce n’est pas un OU exclusif.",
  "Autorise un visiteur qui possède un ticket papier ou numérique. Vérifie aussi le cas où il possède les deux."
 ],
 [
  "f14",
  [
   "f08",
   "f10"
  ],
  "Décomposer initialisation, condition et mise à jour.",
  "Prédire les valeurs affichées et le nombre de tours.",
  "La condition est vérifiée avant le corps ; une limite stricte exclut la valeur limite.",
  "Numérote les casiers 2 à 6. Choisis une limite et explique le premier compteur qui arrête la boucle."
 ],
 [
  "f15",
  [
   "f14"
  ],
  "Décrire la condition d’arrêt d’un while.",
  "Modifier le compteur dans le sens qui rend la condition fausse.",
  "Une condition initialement fausse donne zéro tour ; une mise à jour dans le mauvais sens peut ne jamais arrêter la boucle.",
  "Une machine dépense une unité d’énergie à chaque tour. Vérifie ce qu’il se passe avec trois unités puis zéro."
 ],
 [
  "f16",
  [
   "f05"
  ],
  "Identifier paramètre et valeur retournée.",
  "Écrire une fonction dont le résultat dépend de son entrée.",
  "Afficher une valeur ne la transmet pas à l’appelant ; retourner une constante ne généralise pas.",
  "Écris une fonction qui convertit des boîtes en objets à raison de quatre objets par boîte. Essaie zéro et plusieurs boîtes."
 ],
 [
  "f17",
  [
   "f09",
   "f16"
  ],
  "Utiliser le reste pour déterminer la parité.",
  "Retourner un résultat logique pour plusieurs entiers.",
  "Un reste non nul signifie impair ; zéro et les entiers négatifs pairs restent pairs.",
  "Prépare deux groupes de numéros pairs et impairs, puis explique le cas de -6."
 ],
 [
  "f18",
  [
   "f12",
   "f16"
  ],
  "Traduire une règle métier en critères.",
  "Vérifier plusieurs situations, notamment les limites.",
  "Un achat autorisé nécessite tous les critères ; un résultat vrai sur un seul exemple ne valide pas toute la règle.",
  "Imagine une réservation qui exige une place et un paiement suffisant. Dresse une table de cas avant de coder."
 ],
 [
  "f19",
  [
   "f05",
   "f16"
  ],
  "Recevoir deux quantités en paramètres.",
  "Retourner leur somme pour plusieurs entrées.",
  "Une constante fonctionne sur une seule entrée ; une expression utilisant les paramètres s’adapte.",
  "Calcule le total de places de deux wagons, dont un vide."
 ],
 [
  "f20",
  [
   "f09",
   "f16"
  ],
  "Retourner un reste avec un diviseur positif.",
  "Vérifier le cas d’une division exacte.",
  "Un reste nul signifie aucun objet non emballé, pas nécessairement aucun carton.",
  "Détermine les minutes restantes après des périodes complètes de 15 minutes."
 ],
 [
  "f21",
  [
   "f10",
   "f16"
  ],
  "Comparer une mesure à une limite inclusive.",
  "Tester juste avant, sur et après la limite.",
  "Une comparaison stricte oublie la valeur exactement égale au seuil.",
  "Une alarme se déclenche à partir de 60. Prédis les résultats pour 59, 60 et 61."
 ],
 [
  "f22",
  [
   "f12",
   "f16"
  ],
  "Exprimer deux conditions nécessaires.",
  "Contrôler les cas de refus indépendants.",
  "Le nombre de places positif n’implique pas que l’inscription soit valide.",
  "Une réservation de vélo exige un vélo disponible et un abonnement actif. Énumère les refus."
 ],
 [
  "f23",
  [
   "f14",
   "f16"
  ],
  "Initialiser et mettre à jour un accumulateur.",
  "Inclure correctement la dernière valeur.",
  "Le compteur indique le tour courant ; l’accumulateur contient la somme des tours précédents.",
  "Additionne les numéros de casiers de 1 à 5. Compare le total avec un intervalle vide."
 ],
 [
  "f24",
  [
   "f15",
   "f16"
  ],
  "Compter les répétitions d’une consommation.",
  "Arrêter avant de consommer une quantité insuffisante.",
  "Retirer jusqu’à obtenir zéro n’est pas équivalent à s’arrêter quand le prochain retrait serait impossible.",
  "Une machine consomme des lots de trois unités. Compte les lots possibles pour huit unités."
 ],
 [
  "f25",
  [
   "f14",
   "f16"
  ],
  "Parcourir les indices valides d’un tableau.",
  "Additionner les éléments sans dépasser sa taille.",
  "Le dernier indice d’un tableau non vide est sa taille moins un ; la taille n’est pas un indice lisible.",
  "Totalise les quantités de plusieurs rayons, puis traite un tableau vide sans lire sa première case."
 ],
 [
  "f26",
  [
   "f25"
  ],
  "Initialiser un maximum à une valeur existante.",
  "Comparer les éléments suivants, y compris les négatifs.",
  "Commencer à zéro invente un maximum pour un tableau entièrement négatif.",
  "Compare les températures -12, -5 et -9. Explique pourquoi zéro ne peut pas être le résultat."
 ],
 [
  "f27",
  [
   "f25",
   "f10"
  ],
  "Parcourir un tableau et filtrer ses valeurs.",
  "Compter seulement les éléments strictement inférieurs au seuil.",
  "Compter ajoute une unité par élément admissible ; sommer ajoute la valeur de cet élément.",
  "Compte les relevés inférieurs à un seuil de maintenance, en incluant un relevé exactement égal au seuil."
 ],
 [
  "f28",
  [
   "f25",
   "f15"
  ],
  "Reconnaître le terminateur nul d’une chaîne C.",
  "Respecter la capacité accessible du tampon.",
  "La longueur du texte n’inclut pas le zéro terminal ; la capacité limite les lectures même sans terminateur.",
  "Examine un tampon de trois octets sans zéro, puis un tampon contenant A, zéro, B. Compare les longueurs accessibles."
 ],
 [
  "f29",
  [
   "f28",
   "f27"
  ],
  "Comparer chaque octet à un caractère cible.",
  "Arrêter le parcours au zéro ou à la limite.",
  "Une occurrence après le premier zéro n’appartient pas à la chaîne logique.",
  "Compte les lettres e dans un mot ASCII et explique ce que devient le résultat si un zéro intervient au milieu."
 ],
 [
  "f30",
  [
   "f16",
   "f06"
  ],
  "Appeler une fonction depuis une autre.",
  "Combiner un résultat retourné avec un autre calcul.",
  "Le nom d’une fonction n’est pas son résultat ; l’appel fournit les arguments et renvoie une valeur.",
  "Compose un calcul de trajet et un supplément fixe pour obtenir un devis."
 ],
 [
  "f31",
  [
   "f25",
   "f03"
  ],
  "Distinguer adresse et contenu pointé.",
  "Lire un entier via un pointeur valide.",
  "p contient une adresse ; *p désigne l’entier à cette adresse. Une adresse n’est pas une quantité de stock.",
  "Dessine une case mémoire contenant 12 et une flèche qui y mène. Explique la différence entre la flèche et le contenu."
 ],
 [
  "f32",
  [
   "f31",
   "f08"
  ],
  "Modifier l’entier désigné par un pointeur.",
  "Distinguer la valeur renvoyée de l’effet sur la mémoire.",
  "Retourner une somme sans affecter la case ne modifie pas cette case.",
  "Imagine un compteur partagé : ajoute trois unités à sa case et vérifie séparément la case et la valeur retournée."
 ],
 [
  "f33",
  [
   "f32"
  ],
  "Conserver une valeur avant de l’écraser.",
  "Échanger deux valeurs pointées sans perte.",
  "Deux affectations successives sans variable temporaire peuvent écraser l’ancienne première valeur.",
  "Échange les contenus de deux casiers en utilisant un troisième emplacement temporaire. Examine aussi deux pointeurs identiques."
 ],
 [
  "f35",
  [
   "f25",
   "f32",
   "f12"
  ],
  "Valider indice et quantité avant modification.",
  "Garantir l’absence de changement lors d’un refus.",
  "Valider après avoir écrit est trop tard ; un indice invalide ne doit jamais servir à lire le tableau.",
  "Simule un distributeur qui refuse les demandes excessives et les identifiants invalides. Compare l’inventaire avant et après."
 ],
 [
  "f36",
  [
   "f35"
  ],
  "Contrôler une capacité restante.",
  "Ajouter uniquement les quantités admissibles.",
  "Une réception peut atteindre exactement la capacité, mais ne doit pas la dépasser.",
  "Un réservoir de capacité 50 contient 47 unités. Examine une réception de 3 puis une réception de 4 depuis le même état initial."
 ],
 [
  "f37",
  [
   "f35",
   "f36"
  ],
  "Valider les deux destinations avant d’écrire.",
  "Conserver le total lors d’un transfert accepté.",
  "Retirer avant de vérifier la capacité de destination peut créer un état partiellement modifié.",
  "Déplace des places entre deux salles à capacité limitée. Vérifie que le total reste identique et qu’un refus préserve les deux salles."
 ],
 [
  "f38",
  [
   "f35",
   "f36",
   "f30"
  ],
  "Choisir le composant correspondant au mouvement.",
  "Suivre l’état réel après plusieurs appels.",
  "Réinitialiser l’inventaire à chaque opération efface les effets des appels précédents.",
  "Simule un journal avec réception, vente et mouvement inconnu. Note chaque état successif."
 ],
 [
  "f39",
  [
   "f35",
   "f36",
   "f37",
   "f38"
  ],
  "Assembler ses trois composants effectivement validés.",
  "Contrôler les interactions entre composants sur le même inventaire.",
  "Des tests isolés ne vérifient pas les effets combinés ; modifier une source exige de la revalider.",
  "Prépare un scénario réception-transfert-retrait et une opération refusée ; compare les états et le total après chaque appel."
 ],
 [
  "c-hello",
  [
   "f01"
  ],
  "Identifier les instructions d’un programme C complet.",
  "Modifier un message et vérifier la sortie.",
  "Le code source décrit l’action ; la console affiche le résultat, pas le fichier source.",
  "Crée un message d’accueil pour un atelier puis modifie le texte sans changer la structure de main."
 ],
 [
  "c-functions",
  [
   "f16"
  ],
  "Définir une règle à partir d’un paramètre.",
  "Tester plusieurs entrées, dont zéro et une valeur négative.",
  "Une fonction qui retourne une constante ne répond pas à une règle générale.",
  "Écris une règle de conversion de mètres en centimètres et compare trois entrées."
 ],
 [
  "c-budget",
  [
   "f12",
   "f18"
  ],
  "Combiner budget et disponibilité.",
  "Tester les cas limites de la règle.",
  "Un prix abordable ne suffit pas lorsqu’aucun article n’est disponible.",
  "Construis les critères d’une location de matériel et vérifie indépendamment chaque cause de refus."
 ],
 [
  "c-arrays",
  [
   "f25"
  ],
  "Lire un élément avec un indice valide.",
  "Calculer une somme de tableau pour différentes entrées.",
  "Le compteur n’est pas la valeur située à cet indice ; lire après la fin est interdit.",
  "Additionne les variations de température positives et négatives, en prenant chaque élément du tableau."
 ],
 [
  "js-first",
  [],
  "Identifier un paramètre et return en JavaScript.",
  "Utiliser et tester le résultat d’une fonction.",
  "console.log affiche ; return permet au code appelant d’utiliser une valeur.",
  "Définis une fonction qui ajoute des frais fixes, puis appelle-la avec trois montants."
 ],
 [
  "js-two-fer",
  [
   "js-first"
  ],
  "Utiliser un paramètre avec valeur par défaut.",
  "Construire une phrase à partir de ce paramètre.",
  "Un argument fourni remplace la valeur par défaut ; le texte autour du nom reste identique.",
  "Personnalise un message de commande pour deux clients, puis vérifie l’appel sans nom."
 ],
 [
  "js-access",
  [
   "js-first"
  ],
  "Écrire une comparaison de seuil.",
  "Retourner un résultat adapté de chaque branche.",
  "Une limite stricte et une limite inclusive diffèrent pour la valeur exacte ; une chaîne n’est pas un booléen.",
  "Crée une règle d’accès à une activité à partir d’un âge minimum et examine les trois valeurs voisines."
 ],
 [
  "js-cart",
  [
   "js-first"
  ],
  "Parcourir une collection de prix.",
  "Accumuler les valeurs sans compter seulement les éléments.",
  "Ajouter 1 compte les articles ; ajouter le prix totalise leur valeur.",
  "Additionne les durées de plusieurs trajets, puis vérifie un tableau vide."
 ],
 [
  "js-scores",
  [
   "js-access"
  ],
  "Ordonner des conditions de seuil qui se recouvrent.",
  "Vérifier toutes les frontières de classement.",
  "Une branche large placée avant une branche plus précise peut empêcher celle-ci d’être atteinte.",
  "Classe des températures en trois niveaux et teste les valeurs exactes des deux seuils."
 ],
 [
  "js-reverse-string",
  [
   "js-cart"
  ],
  "Parcourir les caractères d’une chaîne.",
  "Construire une nouvelle chaîne dans l’ordre inverse.",
  "La chaîne vide doit rester vide ; inverser les caractères d’un texte n’est pas compter ses lettres.",
  "Affiche un identifiant à l’envers dans un aperçu, puis compare un mot à son inversion."
 ],
 [
  "python-hello",
  [],
  "Définir et appeler une fonction sans paramètre.",
  "Distinguer valeur retournée et affichage.",
  "print affiche un texte ; return transmet la valeur à l’appelant.",
  "Crée une fonction qui renvoie un message d’état, puis utilise cette valeur dans un autre affichage."
 ],
 [
  "python-total",
  [
   "python-hello"
  ],
  "Passer deux arguments à une fonction.",
  "Calculer un résultat pour plusieurs entrées.",
  "Concaténer du texte ou retourner un nombre fixe ne calcule pas le produit des paramètres numériques.",
  "Calcule le coût de plusieurs séances à partir du tarif unitaire et du nombre de séances."
 ],
 [
  "python-two-fer",
  [
   "python-hello"
  ],
  "Utiliser un paramètre par défaut.",
  "Construire une chaîne selon l’argument fourni.",
  "Une valeur par défaut s’applique si l’argument est omis, pas si une valeur explicite différente est fournie.",
  "Crée un message de bienvenue pour un visiteur anonyme puis pour deux prénoms."
 ],
 [
  "python-stock",
  [
   "python-total"
  ],
  "Parcourir une liste et appliquer une condition.",
  "Afficher uniquement les éléments admissibles dans leur ordre.",
  "L’indentation délimite le bloc ; une comparaison inclusive retient également la valeur limite.",
  "Filtre des relevés inférieurs à 12. Compare les sorties lorsque 12 est présent et lorsque la liste est vide."
 ],
 [
  "python-leap",
  [
   "python-total"
  ],
  "Combiner les règles de divisibilité et leurs exceptions.",
  "Retourner un booléen et vérifier les années de siècle.",
  "La divisibilité par quatre seule ne suffit pas : une exception concerne les multiples de cent, sauf ceux de quatre cents.",
  "Conçois une table de cas pour 2028, 2100 et 2400 ; justifie chaque résultat avant d’écrire la condition."
 ],
 [
  "python-raindrops",
  [
   "python-total"
  ],
  "Appliquer plusieurs règles de divisibilité dans un ordre fixe.",
  "Construire un texte par concaténation progressive.",
  "Chaque règle s’ajoute indépendamment : un nombre divisible par 3 et par 5 doit produire les deux sons, pas un seul.",
  "Adapte les règles à des sons de 3, 5 et 7, puis prévois un nombre qui n’en déclenche aucun."
 ],
 [
  "python-collatz",
  [
   "python-leap"
  ],
  "Répéter une transformation jusqu’à une condition d’arrêt.",
  "Compter les itérations sans jamais bloquer la boucle.",
  "Le cas 1 est déjà terminal : compter une étape de trop fausse tous les résultats.",
  "Simule des réductions successives d’un nombre jusqu’à un seuil et compte chaque transformation."
 ],
 [
  "python-isogram",
  [
   "python-raindrops"
  ],
  "Parcourir une chaîne caractère par caractère.",
  "Mémoriser les lettres déjà vues pour détecter une répétition.",
  "La casse et les traits d’union ne doivent pas créer de fausses répétitions.",
  "Vérifie qu’un code court ne réutilise aucune lettre, puis compare deux mots proches."
 ],
 [
  "python-pangram",
  [
   "python-isogram"
  ],
  "Comparer l’ensemble des lettres d’une phrase à un alphabet.",
  "Décider si toutes les lettres requises sont présentes.",
  "Une seule lettre absente suffit à rendre la phrase incomplète.",
  "Contrôle qu’un texte d’entraînement contient toutes les voyelles, puis retire une lettre."
 ],
 [
  "python-rna-transcription",
  [
   "python-isogram"
  ],
  "Associer chaque caractère à une valeur complémentaire.",
  "Construire une nouvelle chaîne à partir d’un parcours.",
  "Le sens de la correspondance compte : A devient U, mais U n’est pas une entrée du brin d’ADN.",
  "Convertis une séquence de chiffres en lettres selon une table, puis vérifie la chaîne vide."
 ],
 [
  "python-acronym",
  [
   "python-pangram"
  ],
  "Découper une phrase en mots selon plusieurs séparateurs.",
  "Extraire et assembler les initiales de chaque mot.",
  "Un trait d’union sépare deux mots, mais une apostrophe ne crée pas une nouvelle initiale.",
  "Transforme le nom d’un projet en sigle, puis vérifie un titre ponctué et un titre avec tiret."
 ],
 [
  "sql-stock",
  [],
  "Identifier les colonnes d’une table et sélectionner des lignes.",
  "Filtrer strictement et ordonner le résultat.",
  "WHERE choisit les lignes ; SELECT choisit les colonnes ; ORDER BY fixe l’ordre demandé.",
  "Dans une table de livres, récupère titre et exemplaires disponibles lorsque le nombre est inférieur à un seuil."
 ],
 [
  "sql-total",
  [
   "sql-stock"
  ],
  "Distinguer somme des valeurs et nombre de lignes.",
  "Produire une agrégation sur une table.",
  "COUNT(*) compte les lignes ; SUM additionne les valeurs non nulles et peut renvoyer NULL si aucune valeur non nulle n’existe.",
  "Dans une table de trois livraisons, compare le nombre de livraisons et le total des colis reçus."
 ],
 [
  "sql-top",
  [
   "sql-total"
  ],
  "Trier des lignes selon une colonne numérique.",
  "Limiter le nombre de lignes renvoyées.",
  "Sans ORDER BY, LIMIT ne sélectionne pas les plus grandes valeurs : l’ordre doit être explicite avant la limite.",
  "Dans une table de scores, extrais les deux meilleures notes avec leur nom, dans l’ordre décroissant."
 ],
 [
  "sql-max",
  [
   "sql-total"
  ],
  "Réduire une colonne à sa plus grande valeur.",
  "Distinguer un agrégat d’une sélection de ligne.",
  "MAX renvoie une valeur, pas la ligne complète ni le nom du produit associé.",
  "Dans une table de températures, trouve le relevé maximal, puis compare avec la ligne qui le contient."
 ],
 [
  "python-bob",
  [
   "python-raindrops"
  ],
  "Classifier une phrase selon le silence, la question et les majuscules.",
  "Ordonner les conditions pour distinguer une question calme d’une question hurlée.",
  "Une phrase sans lettre minuscule déclenche le hurlement ; une question hurlée doit être traitée avant la question simple.",
  "Écris les réponses d’un assistant pour un message vide, une question et un message en majuscules, puis vérifie l’ordre des règles."
 ],
 [
  "js-leap",
  [
   "js-access"
  ],
  "Traduire une règle de calendrier en comparaisons de restes.",
  "Vérifier les années de siècle avec une exception explicite.",
  "La divisibilité par 4 seule accepte 1900 à tort : l’exception des multiples de 100 doit être écrite.",
  "Teste 2028, 2100 et 2400 avant d’écrire la condition, puis explique chaque résultat."
 ],
 [
  "js-rain-drops",
  [
   "js-leap"
  ],
  "Appliquer plusieurs règles de divisibilité dans un ordre fixe.",
  "Construire une chaîne par concaténation progressive.",
  "Chaque règle s’ajoute indépendamment : un nombre divisible par 3 et par 5 produit deux sons, pas un seul.",
  "Compose les bips d’un appareil pour des multiples de 2, 5 et 7, puis vérifie un code qui ne déclenche aucun son."
 ],
 [
  "sql-range",
  [
   "sql-max"
  ],
  "Combiner deux agrégats dans une même expression.",
  "Distinguer un écart calculé d’une simple sélection de ligne.",
  "MAX - MIN produit une valeur calculée ; MAX(quantite - MIN(quantite)) ne calcule pas le même résultat.",
  "Dans une table de températures, mesure l’écart entre le relevé maximal et le relevé minimal, puis vérifie une série constante."
 ],
 [
  "sql-average",
  [
   "sql-total"
  ],
  "Distinguer une moyenne d’une somme et d’un nombre de lignes.",
  "Calculer une moyenne sur une colonne entière.",
  "AVG divise par le nombre de valeurs non NULL, ce qui n’est pas la même chose que la somme divisée par toutes les lignes.",
  "Dans une table de notes, calcule la moyenne de la classe, puis compare avec la somme et l’effectif."
 ],
 [
  "sql-count-low",
  [
   "sql-total"
  ],
  "Filtrer puis compter les lignes restantes.",
  "Placer la condition de filtre avant l’agrégat.",
  "COUNT(*) après WHERE compte les lignes filtrées ; COUNT(quantite) ignore les valeurs NULL.",
  "Dans une table de commandes, compte celles qui dépassent un seuil de montant."
 ],
 [
  "sql-like",
  [
   "sql-stock"
  ],
  "Exprimer un motif de texte avec % et _.",
  "Filtrer un catalogue selon une recherche partielle.",
  "Sans %, LIKE compare le texte entier ; % remplace seulement une suite de caractères.",
  "Dans un catalogue de films, retrouve les titres contenant un mot donné."
 ],
 [
  "sql-in",
  [
   "sql-stock"
  ],
  "Comparer une valeur à une liste de choix.",
  "Remplacer plusieurs comparaisons OR par une liste IN.",
  "IN demande des guillemets pour chaque texte et ne s’utilise pas avec une liste vide.",
  "Dans une table de villes, sélectionne celles de trois régions choisies."
 ],
 [
  "web-hero",
  [],
  "Identifier un titre principal et un paragraphe HTML.",
  "Modifier une présentation en contrôlant son aperçu.",
  "HTML donne la structure et le sens ; CSS règle l’apparence. Un texte agrandi n’est pas automatiquement un titre sémantique.",
  "Crée une page d’accueil pour une association, avec un titre principal clair et une courte description."
 ],
 [
  "web-cards",
  [
   "web-hero"
  ],
  "Associer cartes HTML et grille CSS.",
  "Adapter le nombre de colonnes à la largeur.",
  "Une grille fixe peut déborder sur petit écran ; une règle responsive change la disposition selon la largeur.",
  "Présente trois ateliers sur grand écran puis vérifie leur lecture en une colonne sur téléphone."
 ],
 [
  "web-profile",
  [
   "web-hero"
  ],
  "Associer les liens internes aux identifiants des sections.",
  "Structurer une présentation et vérifier les destinations.",
  "href=\"#contact\" cible un id=\"contact\" ; une classe seule ne crée pas cette destination.",
  "Crée deux sections distinctes et un menu qui permet de rejoindre chacune. Vérifie chaque lien."
 ],
 [
  "web-dashboard",
  [
   "web-cards",
   "web-profile"
  ],
  "Associer chaque mesure à un libellé et une unité.",
  "Construire un tableau de bord lisible sur différentes largeurs.",
  "La couleur seule ne suffit pas à identifier un indicateur ; une valeur sans unité est ambiguë.",
  "Présente trois mesures fictives clairement étiquetées, puis examine l’ordre de lecture et les espacements sur téléphone."
 ],
 [
  "js-high-scores",
  [
   "js-cart"
  ],
  "Trier une copie d’un tableau et retenir les meilleures valeurs.",
  "Lire le dernier élément et le maximum d’une collection.",
  "Trié comme du texte, 10 passe avant 9 ; trier le tableau d’origine change l’ordre des données du jeu.",
  "Classe les temps de trois coureurs et affiche le podium, puis vérifie un tableau réduit à une seule valeur."
 ],
 [
  "js-darts",
  [
   "js-access"
  ],
  "Comparer une grandeur calculée à plusieurs seuils ordonnés.",
  "Inclure ou exclure la valeur exacte d’une frontière.",
  "Un seuil écrit avec < exclut la frontière ; tester une zone large avant une zone précise masque la seconde.",
  "Classe la distance mesurée par un capteur en trois zones, puis teste les valeurs exactes des limites."
 ],
 [
  "js-hamming",
  [
   "js-reverse-string"
  ],
  "Parcourir deux chaînes avec le même indice.",
  "Compter les positions où deux caractères diffèrent.",
  "Comparer les ensembles de lettres ignore l’ordre ; deux chaînes vides ont une distance de zéro, pas une erreur.",
  "Compare deux codes de même longueur et affiche le nombre de caractères à corriger."
 ],
 [
  "js-diff-squares",
  [
   "js-first"
  ],
  "Réutiliser une fonction de calcul dans une seconde formule.",
  "Distinguer le carré d’une somme et la somme des carrés.",
  "Le carré de la somme et la somme des carrés donnent des résultats différents dès n = 2 ; n = 1 produit un écart nul.",
  "Calcule deux cumuls de dépenses puis affiche leur différence pour plusieurs nombres de jours."
 ],
 [
  "python-triangle",
  [
   "python-leap"
  ],
  "Traduire l’inégalité triangulaire en trois comparaisons strictes.",
  "Refuser les longueurs nulles ou négatives avant les sommes.",
  "Une somme égale au troisième côté ne forme pas un triangle : l’égalité est refusée.",
  "Vérifie trois longueurs de baguettes avant un assemblage, puis teste une baguette nulle."
 ],
 [
  "python-sum-of-multiples",
  [
   "python-collatz"
  ],
  "Parcourir les entiers sous une limite exclusive.",
  "Additionner sans compter deux fois un multiple commun.",
  "Additionner séparément les multiples de 3 puis de 5 compte 15 deux fois : un seul parcours évite le doublon.",
  "Calcule des échéances à deux pas différents sous un plafond, puis vérifie un plafond trop petit."
 ],
 [
  "python-matching-brackets",
  [
   "python-isogram"
  ],
  "Parcourir un texte caractère par caractère avec une pile.",
  "Vérifier que chaque fermeture correspond à la dernière ouverture.",
  "Compter les symboles sans tenir compte de l’ordre accepte à tort « (] » ; la pile impose l’imbrication.",
  "Valide des gabarits mêlant trois types de crochets, puis teste une fermeture orpheline."
 ],
 [
  "python-perfect-numbers",
  [
   "python-collatz"
  ],
  "Trouver les diviseurs propres d’un entier.",
  "Comparer leur somme au nombre pour le classer.",
  "Le nombre lui-même n’est pas un diviseur propre ; oublier 1 ou ajouter n fausse la classification.",
  "Classe une série d’entiers en parfait, abondant ou déficient, puis vérifie 1 et un nombre premier."
 ],
 [
  "sql-min",
  [
   "sql-max"
  ],
  "Résumer une colonne par sa plus petite valeur.",
  "Distinguer le minimum d’un filtre de lignes.",
  "MIN produit une seule valeur ; WHERE quantite = 0 renvoie la ligne concernée. Un agrégat seul ne conserve pas le nom associé.",
  "Dans une table de températures, trouve le relevé minimal, puis compare avec la ligne qui le porte."
 ],
 [
  "sql-out-of-stock",
  [
   "sql-stock"
  ],
  "Comparer une quantité à zéro pour repérer une rupture.",
  "Utiliser l’égalité exacte sans confondre zéro et une valeur absente.",
  "quantite < 0 ne renvoie rien pour un stock nul ; NULL demanderait IS NULL et n’est jamais égal à 0.",
  "Dans une table de commandes, isole les lignes dont le montant vaut exactement zéro."
 ],
 [
  "sql-between",
  [
   "sql-stock"
  ],
  "Filtrer une colonne sur un intervalle borné.",
  "Vérifier l’inclusion des deux bornes.",
  "quantite > 1 AND quantite < 5 exclut 1 et 5 ; BETWEEN 1 AND 5 les inclut. Des bornes inversées ne renvoient aucune ligne.",
  "Dans une table de notes, sélectionne celles comprises entre deux seuils, bornes incluses, puis teste les valeurs exactes."
 ],
 [
  "sql-case",
  [
   "sql-stock"
  ],
  "Créer une valeur calculée ligne par ligne avec CASE.",
  "Ordonner les branches conditionnelles et couvrir le reste avec ELSE.",
  "Sans ELSE, une ligne hors de toutes les branches reçoit NULL ; tester un seuil bas avant la rupture étiquette à tort une quantité nulle.",
  "Dans un back-office, affiche un badge de disponibilité calculé à partir de la quantité."
 ],
 [
  "js-resistor-color",
  [
   "js-first"
  ],
  "Retrouver la position d’une valeur dans une liste ordonnée.",
  "Distinguer l’indice zéro d’une valeur absente.",
  "indexOf renvoie 0 pour le premier élément et -1 pour l’absence ; confondre les deux casse le premier rang.",
  "Associe des étiquettes de statut à un rang de traitement, puis vérifie le premier et le dernier rang."
 ],
 [
  "js-resistor-color-duo",
  [
   "js-resistor-color"
  ],
  "Combiner deux indices en un nombre à deux chiffres.",
  "Réutiliser une correspondance dans un calcul composé.",
  "Inverser les deux anneaux change le nombre ; une couleur inconnue donne -1 et fausse le calcul.",
  "Compose un numéro à partir de deux mots d’une échelle, puis vérifie l’ordre inverse."
 ],
 [
  "js-pangram",
  [
   "js-reverse-string"
  ],
  "Vérifier la présence de chaque lettre d’un alphabet.",
  "Comparer la couverture plutôt que la longueur d’un texte.",
  "Une phrase longue peut répéter les mêmes lettres ; sans minuscules, les majuscules échappent au contrôle.",
  "Contrôle qu’un mot contient chaque voyelle demandée, puis teste un mot long mais incomplet."
 ],
 [
  "js-collatz",
  [
   "js-high-scores"
  ],
  "Répéter une transformation jusqu’à une condition d’arrêt.",
  "Compter les transformations sans compter l’état final.",
  "1 est déjà terminal et demande zéro étape ; oublier la branche impaire laisse la boucle sans fin.",
  "Compte les paliers d’une procédure de réduction, puis vérifie une valeur déjà stable."
 ],
 [
  "python-armstrong",
  [
   "python-collatz"
  ],
  "Parcourir les chiffres d’un entier jusqu’à zéro.",
  "Élever chaque chiffre à la puissance du nombre de chiffres.",
  "10 a deux chiffres : 1² + 0² = 1, pas 10 ; une puissance fixe au carré rate 153.",
  "Vérifie des codes à trois chiffres puis un nombre à quatre chiffres."
 ],
 [
  "python-hamming",
  [
   "python-isogram"
  ],
  "Comparer deux chaînes position par position.",
  "Compter les positions différentes sans confondre avec les lettres communes.",
  "Deux chaînes vides ont une distance de zéro ; comparer les ensembles ignore l’ordre.",
  "Compare deux numéros de série de même longueur et affiche les positions à corriger."
 ],
 [
  "python-difference-of-squares",
  [
   "python-perfect-numbers"
  ],
  "Construire une fonction à partir d’une somme déjà écrite.",
  "Distinguer le carré d’une somme de la somme des carrés.",
  "Pour n = 1 les deux formules donnent 1 ; dès n = 2, 9 et 5 diffèrent.",
  "Compare deux budgets cumulés sur plusieurs jours et affiche leur écart."
 ],
 [
  "python-anagram",
  [
   "python-pangram"
  ],
  "Normaliser un mot avant de comparer ses lettres.",
  "Filtrer une liste en conservant l’ordre des candidats.",
  "Comparer des ensembles perd les répétitions : aab et abb ne sont pas anagrammes.",
  "Regroupe des variantes d’un pseudonyme puis vérifie un mot sans variante."
 ]
];
const byId=new Map(rows.map(([id,prerequisites,first,second,contrast,transfer])=>[id,Object.freeze({prerequisites:Object.freeze(prerequisites),objectives:Object.freeze([first,second]),contrast,transfer})]));
export const objectiveIds=Object.freeze([...byId.keys()]);
export function objectiveFor(id){return byId.get(id)||null;}
