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
 ]
];
const byId=new Map(rows.map(([id,prerequisites,first,second,contrast,transfer])=>[id,Object.freeze({prerequisites:Object.freeze(prerequisites),objectives:Object.freeze([first,second]),contrast,transfer})]));
export const objectiveIds=Object.freeze([...byId.keys()]);
export function objectiveFor(id){return byId.get(id)||null;}
