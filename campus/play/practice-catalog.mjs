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
 ],
 [
  "python-raindrops",
  "rules",
  "def convert(n):\n    return 'Pling' if n % 3 == 0 else str(n)\nprint(convert(15))",
  "Que va afficher ce programme ?",
  [
   "Pling",
   "15",
   "PlingPlang"
  ],
  0,
  "15 est divisible par 3 : le premier if renvoie Pling. Un second if indépendant ajouterait Plang pour les multiples de 5."
 ],
 [
  "sql-top",
  "limit",
  "SELECT nom, quantite\nFROM stock\nORDER BY quantite DESC\nLIMIT 2;",
  "Quelles lignes sont renvoyées ?",
  [
   "Clavier puis Souris",
   "Souris puis Clavier",
   "Les trois produits"
  ],
  0,
  "Le tri décroissant place Clavier (12) avant Souris (3), et LIMIT 2 écarte Ecran."
 ],
 [
  "js-two-fer",
  "new-context",
  "function salut(nom = \"ami\") {\n  return \"Bonjour \" + nom;\n}\nconsole.log(salut(\"Lina\"));",
  "Quel texte est affiché ?",
  [
   "Lina",
   "ami",
   "Bonjour Lina"
  ],
  2,
  "L’argument fourni remplace la valeur par défaut et le préfixe reste identique."
 ],
 [
  "js-reverse-string",
  "inverse",
  "function inverser(texte) {\n  return texte.split(\"\").reverse().join(\"\");\n}\nconsole.log(inverser(\"abc\"));",
  "Que va afficher ce programme ?",
  [
   "abc",
   "cba",
   "abcabc"
  ],
  1,
  "split sépare les caractères, reverse les inverse et join les recolle dans le nouvel ordre."
 ],
 [
  "python-isogram",
  "letters",
  "def est_isogramme(mot):\n    return len(set(mot.lower())) == len(mot)\nprint(est_isogramme('abc'))",
  "Que va afficher ce programme ?",
  [
   "True",
   "False",
   "abc"
  ],
  0,
  "Les trois lettres de abc sont distinctes : l’ensemble et le mot ont la même longueur."
 ],
 [
  "python-pangram",
  "alphabet",
  "print(set('abcdefghijklmnopqrstuvwxyz') <= set('abcdefghijklmnopqrstuvwxyz'))",
  "Quel booléen est affiché ?",
  [
   "False",
   "True",
   "26"
  ],
  1,
  "Un ensemble est toujours inclus dans lui-même : le test renvoie True."
 ],
 [
  "python-rna-transcription",
  "codon",
  "print(''.join({'A': 'U', 'C': 'G', 'G': 'C', 'T': 'A'}[base] for base in 'GAT'))",
  "Quel texte est affiché ?",
  [
   "CUA",
   "AUC",
   "GAT"
  ],
  0,
  "G devient C, A devient U et T devient A : le résultat est CUA."
 ],
 [
  "python-collatz",
  "steps",
  "n = 6\netapes = 0\nwhile n != 1:\n    n = n // 2 if n % 2 == 0 else 3 * n + 1\n    etapes += 1\nprint(etapes)",
  "Combien d’étapes sont affichées ?",
  [
   "6",
   "8",
   "3"
  ],
  1,
  "6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1 : huit transformations."
 ],
 [
  "sql-max",
  "maximum",
  "-- quantités présentes : 5, 9, 2\nSELECT MAX(quantite) FROM stock;",
  "Quelle valeur renvoie cette requête ?",
  [
   "2",
   "9",
   "16"
  ],
  1,
  "MAX sélectionne la plus grande valeur de la colonne, soit 9."
 ],
 [
  "python-acronym",
  "initials",
  "def abrege(phrase):\n    mots = phrase.replace('-', ' ').split()\n    return ''.join(mot[0].upper() for mot in mots)\nprint(abrege('First In, First Out'))",
  "Quel sigle est affiché ?",
  [
   "FIFO",
   "FIO",
   "FIFO,"
  ],
  0,
  "La virgule reste attachée au mot mais seule sa première lettre est retenue : FIFO."
 ],
 [
  "python-bob",
  "tone",
  "def repondre(phrase):\n    if phrase.isupper():\n        return 'fort'\n    return 'calme'\nprint(repondre('STOP'))",
  "Que va afficher ce programme ?",
  [
   "fort",
   "calme",
   "STOP"
  ],
  0,
  "STOP ne contient que des majuscules : isupper() est vrai et la fonction renvoie fort."
 ],
 [
  "js-leap",
  "century",
  "function leap(annee) {\n  return annee % 4 === 0;\n}\nconsole.log(leap(1900));",
  "Quel booléen affiche ce programme, et est-il correct ?",
  [
   "true, mais la règle est incomplète",
   "false, la règle est correcte",
   "true, la règle est correcte"
  ],
  0,
  "1900 est divisible par 4, donc la fonction renvoie true. Pourtant 1900 n’est pas bissextile : l’exception des siècles manque."
 ],
 [
  "js-rain-drops",
  "cumul",
  "function convert(n) {\n  let texte = \"\";\n  if (n % 3 === 0) texte += \"Pling\";\n  if (n % 5 === 0) texte += \"Plang\";\n  return texte || String(n);\n}\nconsole.log(convert(15));",
  "Quel texte est affiché ?",
  [
   "Pling",
   "PlingPlang",
   "15"
  ],
  1,
  "15 est divisible par 3 et par 5 : les deux sons s’ajoutent dans l’ordre, donnant PlingPlang."
 ],
 [
  "sql-range",
  "amplitude",
  "-- quantités présentes : 2, 7, 11\nSELECT MAX(quantite) - MIN(quantite) FROM stock;",
  "Quel résultat renvoie cette requête ?",
  [
   "7",
   "9",
   "11"
  ],
  1,
  "Le maximum vaut 11 et le minimum vaut 2 : l’écart est 11 - 2 = 9."
 ],
 [
  "sql-average",
  "average",
  "-- quantités présentes : 2, 4, 9\nSELECT AVG(quantite) FROM stock;",
  "Quelle valeur renvoie cette requête ?",
  [
   "5",
   "4",
   "15"
  ],
  0,
  "La somme vaut 2 + 4 + 9 = 15 pour trois lignes : AVG renvoie 15 / 3 = 5."
 ],
 [
  "sql-count-low",
  "counted",
  "SELECT COUNT(*) FROM stock\nWHERE quantite < 5;\n-- quantités présentes : 0, 3, 12",
  "Combien de lignes sont comptées ?",
  [
   "1",
   "2",
   "3"
  ],
  1,
  "0 et 3 sont inférieures à 5 alors que 12 ne l’est pas : le comptage renvoie 2."
 ],
 [
  "sql-like",
  "pattern",
  "-- noms présents : Clavier, Souris, Ecran\nSELECT nom FROM stock\nWHERE nom LIKE '%a%';",
  "Quels noms sont renvoyés ?",
  [
   "Clavier et Ecran",
   "Souris et Ecran",
   "Aucun"
  ],
  0,
  "Le motif %a% accepte des caractères avant et après la lettre a : Clavier et Ecran correspondent."
 ],
 [
  "sql-in",
  "listed",
  "SELECT nom FROM stock\nWHERE nom IN ('Souris', 'Ecran')\nORDER BY nom;",
  "Quel nom est renvoyé en premier ?",
  [
   "Ecran",
   "Souris",
   "Clavier"
  ],
  0,
  "La liste exclut Clavier et le tri par nom place Ecran avant Souris."
 ],
 [
  "js-high-scores",
  "podium",
  "function highest(scores) {\n  return Math.max(...scores);\n}\nconsole.log(highest([3, 8, 5]));",
  "Quelle valeur est affichée ?",
  [
   "3",
   "8",
   "5"
  ],
  1,
  "Math.max renvoie la plus grande valeur, soit 8."
 ],
 [
  "js-darts",
  "ring",
  "function ring(d) {\n  if (d <= 1) return 'centre';\n  if (d <= 5) return 'moyen';\n  return 'extérieur';\n}\nconsole.log(ring(5));",
  "Que renvoie ring(5) ?",
  [
   "centre",
   "moyen",
   "extérieur"
  ],
  1,
  "Le seuil 5 est inclus : ring(5) renvoie moyen."
 ],
 [
  "js-hamming",
  "one-difference",
  "function hamming(a, b) {\n  let d = 0;\n  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;\n  return d;\n}\nconsole.log(hamming('GAT', 'GCT'));",
  "Quel nombre est affiché ?",
  [
   "0",
   "1",
   "3"
  ],
  1,
  "Seul le deuxième caractère diffère : la distance vaut 1."
 ],
 [
  "js-diff-squares",
  "difference",
  "function carre(n) {\n  return n * n;\n}\nconsole.log(carre(4) - carre(3));",
  "Quel résultat est affiché ?",
  [
   "1",
   "7",
   "25"
  ],
  1,
  "16 moins 9 donne 7 ; ce n’est pas le carré de la différence."
 ],
 [
  "python-triangle",
  "inequality",
  "a, b, c = 4, 5, 9\nprint(a + b > c and a + c > b and b + c > a)",
  "Que renvoie ce code ?",
  [
   "False",
   "True",
   "None"
  ],
  0,
  "4 + 5 égale 9 : l’inégalité stricte échoue, le triangle aplati est refusé."
 ],
 [
  "python-sum-of-multiples",
  "doublon",
  "total = 0\nfor n in range(1, 20):\n    if n % 3 == 0:\n        total += n\n    if n % 5 == 0:\n        total += n\nprint(total)",
  "Quel total est affiché ?",
  [
   "78",
   "93",
   "108"
  ],
  1,
  "Les deux ifs comptent 15 deux fois : 93 au lieu de 78."
 ],
 [
  "python-matching-brackets",
  "pile",
  "def valide(texte):\n    pile = []\n    for c in texte:\n        if c in \"([{\":\n            pile.append(c)\n        elif c in \")]}\":\n            if not pile or pile.pop() != {\")\": \"(\", \"]\": \"[\", \"}\": \"{\"}[c]:\n                return False\n    return not pile\nprint(valide(\"([{}])\"))",
  "Quel booléen est affiché ?",
  [
   "True",
   "False",
   "None"
  ],
  0,
  "Chaque fermeture correspond au sommet de la pile et la pile finit vide : le texte est valide."
 ],
 [
  "python-perfect-numbers",
  "diviseurs",
  "n = 8\ntotal = sum(d for d in range(1, n) if n % d == 0)\nprint(total)",
  "Quelle somme de diviseurs propres est affichée ?",
  [
   "7",
   "8",
   "15"
  ],
  0,
  "1 + 2 + 4 = 7 : 8 est déficient, car la somme reste inférieure au nombre."
 ],
 [
  "sql-min",
  "minimum",
  "-- quantités présentes : 4, 0, 7\nSELECT MIN(quantite) FROM stock;",
  "Quelle valeur renvoie cette requête ?",
  [
   "0",
   "4",
   "7"
  ],
  0,
  "MIN retient la plus petite valeur de la colonne : 0 est bien une quantité réelle."
 ],
 [
  "sql-out-of-stock",
  "rupture",
  "-- noms et quantités : Clavier 12, Souris 3, Ecran 0\nSELECT nom FROM stock\nWHERE quantite = 0;",
  "Quel produit est renvoyé ?",
  [
   "Ecran",
   "Souris",
   "Clavier"
  ],
  0,
  "L’égalité exacte ne retient que la ligne dont la quantité vaut 0 : Ecran."
 ],
 [
  "sql-between",
  "plage",
  "-- quantités présentes : 0, 3, 12\nSELECT nom FROM stock\nWHERE quantite BETWEEN 1 AND 5;",
  "Quel produit est renvoyé ?",
  [
   "Souris",
   "Ecran",
   "Clavier"
  ],
  0,
  "La plage 1 à 5 inclut ses bornes : seule la quantité 3 est retenue."
 ],
 [
  "sql-case",
  "etiquette",
  "-- quantité du produit : 3\nSELECT CASE WHEN quantite = 0 THEN 'rupture'\n            WHEN quantite < 5 THEN 'bas'\n            ELSE 'ok' END AS etat\nFROM stock;",
  "Quelle étiquette est calculée ?",
  [
   "bas",
   "rupture",
   "ok"
  ],
  0,
  "La quantité 3 n’est pas nulle mais reste sous 5 : la deuxième branche renvoie bas."
 ],
 [
  "js-resistor-color",
  "indices",
  "const COULEURS = [\"noir\", \"marron\", \"rouge\", \"orange\", \"jaune\", \"vert\", \"bleu\", \"violet\", \"gris\", \"blanc\"];\nconsole.log(COULEURS.indexOf(\"bleu\"));",
  "Quel indice est affiché ?",
  [
   "5",
   "6",
   "8"
  ],
  1,
  "Le comptage part de noir en 0 : bleu occupe la sixième position, l’indice 6."
 ],
 [
  "js-resistor-color-duo",
  "dizaines",
  "const COULEURS = [\"noir\", \"marron\", \"rouge\", \"orange\", \"jaune\", \"vert\", \"bleu\", \"violet\", \"gris\", \"blanc\"];\nfunction valeur(a, b) {\n  return COULEURS.indexOf(a) * 10 + COULEURS.indexOf(b);\n}\nconsole.log(valeur(\"jaune\", \"violet\"));",
  "Quel nombre est affiché ?",
  [
   "47",
   "74",
   "11"
  ],
  0,
  "Jaune vaut 4 et violet 7 : 10 × 4 + 7 = 47."
 ],
 [
  "js-pangram",
  "lettre-manquante",
  "const texte = \"abcdefghijklmnopqrstuvwxy\";\nconsole.log([...\"abcdefghijklmnopqrstuvwxyz\"].every(c => texte.includes(c)));",
  "Quel booléen est affiché ?",
  [
   "true",
   "false",
   "26"
  ],
  1,
  "La lettre z manque à la fin de l’alphabet : la couverture échoue."
 ],
 [
  "js-collatz",
  "reduction",
  "function etapes(n) {\n  let tours = 0;\n  while (n !== 1) {\n    n = n % 2 === 0 ? n / 2 : 3 * n + 1;\n    tours++;\n  }\n  return tours;\n}\nconsole.log(etapes(16));",
  "Combien d’étapes sont comptées ?",
  [
   "3",
   "4",
   "16"
  ],
  1,
  "16 → 8 → 4 → 2 → 1 : quatre transformations avant d’atteindre 1."
 ],
 [
  "python-armstrong",
  "puissance",
  "n = 370\ntotal = sum(int(c) ** 3 for c in str(n))\nprint(total == n)",
  "Quel booléen est affiché ?",
  [
   "True",
   "False",
   "370"
  ],
  0,
  "27 + 343 + 0 = 370 : la somme des cubes égale le nombre."
 ],
 [
  "python-hamming",
  "positions",
  "a, b = \"GAT\", \"GCT\"\nprint(sum(1 for x, y in zip(a, b) if x != y))",
  "Quel nombre est affiché ?",
  [
   "1",
   "3",
   "0"
  ],
  0,
  "Seule la deuxième position diffère : la distance vaut 1."
 ],
 [
  "python-difference-of-squares",
  "ecart",
  "n = 3\nsomme = n * (n + 1) // 2\nprint(somme ** 2 - n * (n + 1) * (2 * n + 1) // 6)",
  "Quel écart est affiché ?",
  [
   "22",
   "36",
   "14"
  ],
  0,
  "Le carré de 1 + 2 + 3 vaut 36 et la somme des carrés vaut 14 : l’écart est 22."
 ],
 [
  "python-anagram",
  "lettres",
  "mot, candidat = \"listen\", \"silent\"\nprint(sorted(mot) == sorted(candidat))",
  "Quel booléen est affiché ?",
  [
   "True",
   "False",
   "None"
  ],
  0,
  "Les deux mots partagent exactement les mêmes lettres triées."
 ]
].map(row=>Object.freeze(row)));
