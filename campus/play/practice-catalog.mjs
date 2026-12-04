// Original complementary questions, one per previously uncovered activity. Not executable submissions.
export const complement=Object.freeze([
 [
  "f01",
  "new-context",
  "printf(\"Bonjour\");",
  "Quel texte apparaît dans la console ?",
  [
   "Bonjour",
   "printf",
   "Rien"
  ],
  0,
  "printf affiche le texte placé entre guillemets."
 ],
 [
  "f02",
  "new-context",
  "printf(\"A\\nB\");",
  "Combien de lignes de texte sont affichées ?",
  [
   "1",
   "2",
   "3"
  ],
  1,
  "\\n fait passer à la ligne suivante."
 ],
 [
  "f03",
  "new-context",
  "int places = 7;\nprintf(\"%d\", places);",
  "Quelle valeur est affichée ?",
  [
   "places",
   "0",
   "7"
  ],
  2,
  "La variable entière places contient 7."
 ],
 [
  "f04",
  "new-context",
  "/* premier message */\nprintf(\"B\");",
  "Quel texte est affiché ?",
  [
   "premier message",
   "B",
   "Les deux"
  ],
  1,
  "Le commentaire entre /* et */ est ignoré."
 ],
 [
  "f05",
  "new-context",
  "int a = 8, b = 6;\nprintf(\"%d\", a + b);",
  "Quel total apparaît ?",
  [
   "14",
   "86",
   "2"
  ],
  0,
  "8 + 6 = 14."
 ],
 [
  "f06",
  "new-context",
  "int prix = 7, quantite = 3;\nprintf(\"%d\", prix * quantite);",
  "Quel montant obtient-on ?",
  [
   "10",
   "73",
   "21"
  ],
  2,
  "La multiplication donne 7 × 3 = 21."
 ],
 [
  "f07",
  "new-context",
  "int a = 13, b = 4;\nprintf(\"%d\", a / b);",
  "Quel entier est affiché ?",
  [
   "3",
   "3.25",
   "4"
  ],
  0,
  "La division de deux entiers positifs tronque la partie fractionnaire."
 ],
 [
  "f09",
  "new-context",
  "printf(\"%d\", 17 % 5);",
  "Quel reste est affiché ?",
  [
   "3",
   "2",
   "5"
  ],
  1,
  "17 = 3 × 5 + 2."
 ],
 [
  "f10",
  "new-context",
  "int age = 18;\nif (age >= 18) printf(\"OK\");",
  "Que voit-on ?",
  [
   "Rien",
   "18",
   "OK"
  ],
  2,
  "La comparaison inclut exactement 18."
 ],
 [
  "f11",
  "new-context",
  "int stock = 0;\nif (stock > 0) printf(\"Disponible\");\nelse printf(\"Vide\");",
  "Quel message apparaît ?",
  [
   "Vide",
   "Disponible",
   "Les deux"
  ],
  0,
  "La condition est fausse, donc seul else s’exécute."
 ],
 [
  "f12",
  "new-context",
  "int budget = 20, prix = 20, stock = 0;\nprintf(\"%d\", budget >= prix && stock > 0);",
  "Quel entier représente le résultat ?",
  [
   "1",
   "0",
   "20"
  ],
  1,
  "Le budget suffit mais le stock est nul : le ET est faux."
 ],
 [
  "f13",
  "new-context",
  "int carte = 0, ticket = 1;\nprintf(\"%d\", carte || ticket);",
  "Quel résultat donne le OU logique ?",
  [
   "0",
   "2",
   "1"
  ],
  2,
  "Une seule condition vraie suffit."
 ],
 [
  "f15",
  "new-context",
  "int n = 3;\nwhile (n > 0) { printf(\"%d\", n); n--; }",
  "Quelle suite apparaît ?",
  [
   "321",
   "3210",
   "123"
  ],
  0,
  "Le compteur décroît et la boucle s’arrête à zéro."
 ],
 [
  "f16",
  "new-context",
  "int tripler(int n) { return n * 3; }",
  "Que renvoie tripler(-4) ?",
  [
   "4",
   "-12",
   "12"
  ],
  1,
  "La fonction applique la règle au paramètre -4."
 ],
 [
  "f17",
  "new-context",
  "int pair(int n) { return n % 2 == 0; }",
  "Que renvoie pair(9) ?",
  [
   "1",
   "9",
   "0"
  ],
  2,
  "9 a un reste de 1 lors de la division par 2."
 ],
 [
  "f18",
  "new-context",
  "budget = 30; prix = 30; stock = 2;",
  "Règle : accepter si budget >= prix ET stock > 0. La commande est-elle acceptée ?",
  [
   "Oui",
   "Non",
   "Impossible à savoir"
  ],
  0,
  "Le budget égal au prix suffit et le stock est positif."
 ],
 [
  "f19",
  "new-context",
  "int livraison = 11, stock = 8;",
  "Quel total donne livraison + stock ?",
  [
   "3",
   "19",
   "118"
  ],
  1,
  "11 + 8 = 19."
 ],
 [
  "f20",
  "new-context",
  "23 objets, cartons de 6 objets",
  "Combien d’objets restent après avoir rempli les cartons ?",
  [
   "6",
   "3",
   "5"
  ],
  2,
  "23 = 3 × 6 + 5."
 ],
 [
  "f21",
  "new-context",
  "int t = 25;\nprintf(\"%d\", t >= 25);",
  "Quel entier est affiché ?",
  [
   "1",
   "0",
   "25"
  ],
  0,
  "Le seuil inclusif accepte 25."
 ],
 [
  "f22",
  "new-context",
  "int inscrit = 1, place = 0;\nprintf(\"%d\", inscrit && place);",
  "La réservation est-elle autorisée ?",
  [
   "Oui",
   "Non",
   "Deux fois"
  ],
  1,
  "Les deux conditions doivent être vraies."
 ],
 [
  "f23",
  "new-context",
  "int i, total = 0;\nfor (i = 1; i <= 4; i++) total += i;",
  "Quelle valeur contient total à la fin ?",
  [
   "4",
   "6",
   "10"
  ],
  2,
  "1 + 2 + 3 + 4 = 10."
 ],
 [
  "f24",
  "new-context",
  "int n = 1;\nwhile (n < 1) { n++; }",
  "Combien de tours sont effectués ?",
  [
   "0",
   "1",
   "2"
  ],
  0,
  "La condition est fausse dès le départ."
 ],
 [
  "f25",
  "new-context",
  "int tab[4] = {2, 4, 6, 8};",
  "Quel est l’indice de la dernière case ?",
  [
   "4",
   "3",
   "8"
  ],
  1,
  "Un tableau de quatre cases commence à 0 et finit à 3."
 ],
 [
  "f26",
  "new-context",
  "int mesures[3] = {-12, -4, -9};",
  "Quelle est la plus grande mesure ?",
  [
   "-12",
   "0",
   "-4"
  ],
  2,
  "-4 est le plus grand des trois nombres négatifs."
 ],
 [
  "f27",
  "new-context",
  "int stock[4] = {1, 4, 5, 2};",
  "Combien de valeurs sont strictement inférieures à 4 ?",
  [
   "2",
   "3",
   "4"
  ],
  0,
  "Seules 1 et 2 satisfont la condition."
 ],
 [
  "f28",
  "new-context",
  "char mot[] = \"CHAT\";",
  "Combien de caractères contient la chaîne avant le caractère nul ?",
  [
   "5",
   "4",
   "3"
  ],
  1,
  "CHAT contient quatre caractères ASCII, suivis du caractère nul."
 ],
 [
  "f29",
  "new-context",
  "char mot[] = \"tomate\";",
  "Combien de fois le caractère t apparaît-il ?",
  [
   "1",
   "3",
   "2"
  ],
  2,
  "Le t apparaît au début et en avant-dernière position."
 ],
 [
  "f30",
  "new-context",
  "int base(int n) { return n * 2; }\nint total(int n) { return base(n) + 1; }",
  "Que renvoie total(5) ?",
  [
   "11",
   "10",
   "6"
  ],
  0,
  "base(5) renvoie 10, auquel on ajoute 1."
 ],
 [
  "f31",
  "new-context",
  "int x = 14;\nint *p = &x;",
  "Quelle valeur donne *p ?",
  [
   "L’adresse de x",
   "14",
   "0"
  ],
  1,
  "*p lit la donnée située à l’adresse conservée dans p."
 ],
 [
  "f32",
  "new-context",
  "int x = 6;\nint *p = &x;\n*p += 2;",
  "Quelle est maintenant la valeur de x ?",
  [
   "6",
   "2",
   "8"
  ],
  2,
  "L’affectation modifie directement la case pointée."
 ],
 [
  "f33",
  "new-context",
  "int a = 2, b = 7, temp = a;\na = b; b = temp;",
  "Quelles valeurs contiennent a puis b ?",
  [
   "7 et 2",
   "7 et 7",
   "2 et 7"
  ],
  0,
  "temp conserve l’ancienne valeur de a."
 ],
 [
  "f35",
  "new-context",
  "stock = 4; demande = 5;",
  "Un retrait impossible ne doit rien modifier. Quel stock reste-t-il ?",
  [
   "0",
   "4",
   "-1"
  ],
  1,
  "Le retrait est refusé sans modification."
 ],
 [
  "f36",
  "new-context",
  "stock = 97; capacite = 100; reception = 3;",
  "Si une réception est autorisée jusqu’à la capacité incluse, quel est le résultat ?",
  [
   "Refus, 97",
   "Acceptée, 103",
   "Acceptée, 100"
  ],
  2,
  "97 + 3 = 100, la capacité n’est pas dépassée."
 ],
 [
  "f37",
  "new-context",
  "source = 8; destination = 99; capacite = 100; transfert = 2;",
  "Si le transfert doit être atomique et respecter la capacité, quels stocks restent ?",
  [
   "8 et 99",
   "6 et 101",
   "6 et 99"
  ],
  0,
  "La destination dépasserait 100 : aucune case ne doit changer."
 ],
 [
  "f38",
  "new-context",
  "stock initial = 10; réception valide = 4; vente valide = 6;",
  "Quel stock reste après les deux mouvements ?",
  [
   "14",
   "8",
   "20"
  ],
  1,
  "10 + 4 - 6 = 8."
 ],
 [
  "f39",
  "new-context",
  "Retrait validé séparément + réception validée séparément",
  "Quel test faut-il ajouter pour vérifier leur assemblage ?",
  [
   "Relire uniquement les noms",
   "Tester seulement le premier composant",
   "Exécuter plusieurs mouvements sur le même inventaire"
  ],
  2,
  "Le test d’intégration vérifie l’effet combiné des composants."
 ],
 [
  "c-hello",
  "new-context",
  "printf(\"Campus\\n\");",
  "Que fait cette instruction ?",
  [
   "Affiche Campus puis un retour à la ligne",
   "Crée un fichier Campus",
   "Déclare une variable"
  ],
  0,
  "printf écrit dans la sortie standard."
 ],
 [
  "c-budget",
  "new-context",
  "budget = 25; prix = 30; stock = 7;",
  "Une commande exige un budget suffisant et du stock. Quel résultat ?",
  [
   "Acceptée",
   "Refusée",
   "Stock nul"
  ],
  1,
  "Le stock est positif, mais le budget ne suffit pas."
 ],
 [
  "c-arrays",
  "new-context",
  "int valeurs[3] = {4, 8, 12};",
  "Quelle expression lit la deuxième valeur ?",
  [
   "valeurs[2]",
   "valeurs[3]",
   "valeurs[1]"
  ],
  2,
  "Les indices commencent à zéro."
 ],
 [
  "js-access",
  "new-context",
  "function acces(age) { return age >= 16; }",
  "Que renvoie acces(16) ?",
  [
   "true",
   "false",
   "16"
  ],
  0,
  ">= inclut la valeur limite."
 ],
 [
  "js-cart",
  "new-context",
  "const prix = [2, 5, 3];\nlet total = 0;\nfor (const p of prix) total += p;",
  "Quelle valeur contient total ?",
  [
   "3",
   "10",
   "253"
  ],
  1,
  "L’accumulateur additionne 2, 5 et 3."
 ],
 [
  "js-scores",
  "new-context",
  "if (score >= 10) return \"réussi\";\nif (score >= 16) return \"excellent\";",
  "Pour score = 18, quel résultat serait retourné ?",
  [
   "excellent",
   "Les deux",
   "réussi"
  ],
  2,
  "La première condition vraie retourne avant le deuxième if."
 ],
 [
  "web-cards",
  "new-context",
  "@media (max-width: 600px) { .grid { grid-template-columns: 1fr; } }",
  "À 500 px de largeur, combien de colonnes la règle définit-elle ?",
  [
   "Une",
   "Deux",
   "Trois"
  ],
  0,
  "La règle s’applique à 600 px ou moins et 1fr crée une colonne."
 ],
 [
  "web-profile",
  "new-context",
  "<a href=\"#projets\">Mes projets</a>",
  "Quel attribut doit avoir la section ciblée ?",
  [
   "class=\"projets\"",
   "id=\"projets\"",
   "href=\"projets\""
  ],
  1,
  "Le fragment #projets cible l’identifiant projets."
 ],
 [
  "web-dashboard",
  "new-context",
  "<p>42</p>",
  "Quel ajout rend la mesure immédiatement compréhensible ?",
  [
   "Une deuxième valeur sans label",
   "Une couleur seule",
   "Un libellé et une unité adaptés"
  ],
  2,
  "Une valeur doit être identifiable sans dépendre seulement de la couleur."
 ],
 [
  "python-two-fer",
  "new-context",
  "def salut(nom=\"ami\"):\n    return nom\nprint(salut(\"Lina\"))",
  "Quel texte est affiché ?",
  [
   "Lina",
   "ami",
   "nom"
  ],
  0,
  "L’argument fourni remplace la valeur par défaut."
 ],
 [
  "python-hello",
  "new-context",
  "def nombre():\n    return 4\nprint(nombre() * 3)",
  "Quel entier est affiché ?",
  [
   "7",
   "12",
   "4"
  ],
  1,
  "return donne 4 au calcul, puis 4 × 3 = 12."
 ]
].map(row=>Object.freeze(row)));
