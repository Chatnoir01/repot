// Original independent C89 practice challenges; no required ordering.
export const trainingModule={"id":"practice","title":"Entraînement facultatif","subtitle":"Défis supplémentaires","icon":"+"};
export const trainingLessons=[
  {
    "id": "f19",
    "parent": "f05",
    "title": "Total d’une livraison",
    "goal": "Additionner deux quantités variables.",
    "concept": "Une fonction reçoit des valeurs à chaque appel. L’opérateur + additionne les deux nombres ; return transmet la somme.",
    "mission": "Complète livraison(a,b) pour retourner le total de deux colis.",
    "starter": "int livraison(int a, int b) {\n    return 0;\n}\n",
    "solution": "int livraison(int a, int b) {\n    return a + b;\n}\n",
    "analogy": "Deux caisses contiennent chacune des objets ; le total compte les deux ensembles.",
    "tip": "Utilise les deux paramètres dans une addition.",
    "mistake": "Retourner une constante ignore les entrées.",
    "recap": "Une somme doit dépendre des deux paramètres.",
    "trace": [
      {
        "caption": "Les paramètres reçoivent les quantités.",
        "vars": {
          "a": 4,
          "b": 7
        },
        "focus": "a"
      },
      {
        "caption": "La somme est 11.",
        "vars": {
          "total": 11
        },
        "focus": "return"
      }
    ],
    "prediction": {
      "question": "Si a vaut 2 et b vaut 5, quelle somme faut-il renvoyer ?",
      "options": [
        "2",
        "7",
        "10"
      ],
      "correct": 1,
      "explanation": "2 + 5 = 7."
    },
    "application": {
      "topic": "calcul",
      "title": "Compter des places",
      "description": "Additionner les places de deux salles.",
      "source": "#include <stdio.h>\nint main(void) {\n    int salle_a = 20;\n    int salle_b = 15;\n    printf(\"%d\\n\", salle_a + salle_b);\n    return 0;\n}\n",
      "expected": "35\n"
    },
    "module": "practice",
    "steps": [
      {
        "title": "Comprends",
        "instruction": "Une fonction reçoit des valeurs à chaque appel. L’opérateur + additionne les deux nombres ; return transmet la somme."
      },
      {
        "title": "Essaie",
        "instruction": "Utilise les deux paramètres dans une addition."
      },
      {
        "title": "Vérifie",
        "instruction": "Exécute le code puis teste les trois cas, dont la valeur limite."
      }
    ],
    "tests": [
      {
        "label": "Deux colis",
        "expression": "livraison(4,7)",
        "expected": "11"
      },
      {
        "label": "Colis vide",
        "expression": "livraison(0,8)",
        "expected": "8"
      },
      {
        "label": "Deux colis vides",
        "expression": "livraison(0,0)",
        "expected": "0"
      }
    ]
  },
  {
    "id": "f20",
    "parent": "f09",
    "title": "Cartons incomplets",
    "goal": "Calculer un reste de division.",
    "concept": "Avec des entiers positifs, a % b donne le reste de la division de a par b. Le diviseur doit être non nul.",
    "mission": "Complète reste_colis(n,taille) pour retourner le nombre d’objets hors des cartons complets. taille est strictement positive.",
    "starter": "int reste_colis(int n, int taille) {\n    return 0;\n}\n",
    "solution": "int reste_colis(int n, int taille) {\n    return n % taille;\n}\n",
    "analogy": "Si tu mets 17 objets par groupes de cinq, trois groupes sont pleins et deux objets restent.",
    "tip": "Le symbole % calcule le reste.",
    "mistake": "La division entière / donne le quotient, pas le reste.",
    "recap": "Le modulo sert notamment aux cycles, à la parité et aux groupes incomplets.",
    "trace": [
      {
        "caption": "17 objets et des cartons de 5.",
        "vars": {
          "n": 17,
          "taille": 5
        },
        "focus": "n"
      },
      {
        "caption": "Trois cartons complets ; deux objets restent.",
        "vars": {
          "quotient": 3,
          "reste": 2
        },
        "focus": "%"
      }
    ],
    "prediction": {
      "question": "Quel est le reste de 14 divisé par 4 ?",
      "options": [
        "3",
        "2",
        "4"
      ],
      "correct": 1,
      "explanation": "14 = 3 × 4 + 2."
    },
    "application": {
      "topic": "calcul",
      "title": "Minutes restantes",
      "description": "Séparer des minutes en heures et reste.",
      "source": "#include <stdio.h>\nint main(void) {\n    printf(\"%d\\n\", 135 % 60);\n    return 0;\n}\n",
      "expected": "15\n"
    },
    "module": "practice",
    "steps": [
      {
        "title": "Comprends",
        "instruction": "Avec des entiers positifs, a % b donne le reste de la division de a par b. Le diviseur doit être non nul."
      },
      {
        "title": "Essaie",
        "instruction": "Le symbole % calcule le reste."
      },
      {
        "title": "Vérifie",
        "instruction": "Exécute le code puis teste les trois cas, dont la valeur limite."
      }
    ],
    "tests": [
      {
        "label": "Carton incomplet",
        "expression": "reste_colis(17,5)",
        "expected": "2"
      },
      {
        "label": "Cartons complets",
        "expression": "reste_colis(20,5)",
        "expected": "0"
      },
      {
        "label": "Petit lot",
        "expression": "reste_colis(3,8)",
        "expected": "3"
      }
    ]
  },
  {
    "id": "f21",
    "parent": "f10",
    "title": "Seuil de température",
    "goal": "Comparer une mesure à un seuil inclusif.",
    "concept": "Une condition >= est vraie si la première valeur est supérieure ou égale à la seconde. Une comparaison en C produit 1 ou 0.",
    "mission": "Complète alerte(t) : retourne 1 à partir de 30 degrés inclus, sinon 0.",
    "starter": "int alerte(int t) {\n    return 0;\n}\n",
    "solution": "int alerte(int t) {\n    if (t >= 30) {\n        return 1;\n    }\n    return 0;\n}\n",
    "analogy": "Un panneau indique que l’alerte commence dès 30, pas seulement après 30.",
    "tip": "Compare t à 30 en incluant l’égalité.",
    "mistake": "Le symbole > exclut exactement 30.",
    "recap": "Tester les valeurs juste avant, au niveau et après le seuil révèle les erreurs de frontière.",
    "trace": [
      {
        "caption": "La mesure est exactement au seuil.",
        "vars": {
          "t": 30,
          "seuil": 30
        },
        "focus": ">="
      },
      {
        "caption": "La comparaison est vraie.",
        "vars": {
          "alerte": 1
        },
        "focus": "return"
      }
    ],
    "prediction": {
      "question": "Avec t >= 30, que vaut la comparaison pour t = 30 ?",
      "options": [
        "0",
        "30",
        "1"
      ],
      "correct": 2,
      "explanation": "L’égalité est incluse, donc le résultat vaut 1."
    },
    "application": {
      "topic": "decision",
      "title": "Contrôle de capacité",
      "description": "Détecter une salle remplie.",
      "source": "#include <stdio.h>\nint main(void) {\n    int personnes = 50;\n    printf(\"%d\\n\", personnes >= 50);\n    return 0;\n}\n",
      "expected": "1\n"
    },
    "module": "practice",
    "steps": [
      {
        "title": "Comprends",
        "instruction": "Une condition >= est vraie si la première valeur est supérieure ou égale à la seconde. Une comparaison en C produit 1 ou 0."
      },
      {
        "title": "Essaie",
        "instruction": "Compare t à 30 en incluant l’égalité."
      },
      {
        "title": "Vérifie",
        "instruction": "Exécute le code puis teste les trois cas, dont la valeur limite."
      }
    ],
    "tests": [
      {
        "label": "Sous le seuil",
        "expression": "alerte(29)",
        "expected": "0"
      },
      {
        "label": "Seuil exact",
        "expression": "alerte(30)",
        "expected": "1"
      },
      {
        "label": "Au-dessus",
        "expression": "alerte(35)",
        "expected": "1"
      }
    ]
  },
  {
    "id": "f22",
    "parent": "f12",
    "title": "Réserver un atelier",
    "goal": "Combiner deux conditions indépendantes.",
    "concept": "L’opérateur && exige que les deux conditions soient vraies. Si l’une est fausse, le résultat vaut 0.",
    "mission": "Complète reservation(places,inscrit) : retourne 1 uniquement si places > 0 et inscrit vaut 1, sinon 0.",
    "starter": "int reservation(int places, int inscrit) {\n    if (places > 0) {\n        return 1;\n    }\n    return 0;\n}\n",
    "solution": "int reservation(int places, int inscrit) {\n    if (places > 0 && inscrit == 1) {\n        return 1;\n    }\n    return 0;\n}\n",
    "analogy": "Un billet valide et une place disponible sont nécessaires ensemble.",
    "tip": "Relie les deux comparaisons par &&.",
    "mistake": "Avec ||, une seule condition suffirait.",
    "recap": "Un test par condition fausse permet de vérifier que chacune est nécessaire.",
    "trace": [
      {
        "caption": "Une place existe, mais l’inscription est absente.",
        "vars": {
          "places": 3,
          "inscrit": 0
        },
        "focus": "&&"
      },
      {
        "caption": "Les deux critères ne sont pas satisfaits.",
        "vars": {
          "reservation": 0
        },
        "focus": "return"
      }
    ],
    "prediction": {
      "question": "Vrai && faux donne quoi ?",
      "options": [
        "Vrai",
        "Faux",
        "Deux"
      ],
      "correct": 1,
      "explanation": "&& exige que les deux conditions soient vraies."
    },
    "application": {
      "topic": "decision",
      "title": "Autoriser une livraison",
      "description": "Combiner disponibilité et paiement fictifs.",
      "source": "#include <stdio.h>\nint main(void) {\n    int disponible = 1;\n    int paye = 0;\n    printf(\"%d\\n\", disponible && paye);\n    return 0;\n}\n",
      "expected": "0\n"
    },
    "module": "practice",
    "steps": [
      {
        "title": "Comprends",
        "instruction": "L’opérateur && exige que les deux conditions soient vraies. Si l’une est fausse, le résultat vaut 0."
      },
      {
        "title": "Essaie",
        "instruction": "Relie les deux comparaisons par &&."
      },
      {
        "title": "Vérifie",
        "instruction": "Exécute le code puis teste les trois cas, dont la valeur limite."
      }
    ],
    "tests": [
      {
        "label": "Place et inscription",
        "expression": "reservation(3,1)",
        "expected": "1"
      },
      {
        "label": "Sans inscription",
        "expression": "reservation(3,0)",
        "expected": "0"
      },
      {
        "label": "Complet",
        "expression": "reservation(0,1)",
        "expected": "0"
      }
    ]
  },
  {
    "id": "f23",
    "parent": "f14",
    "title": "Additionner de 1 à n",
    "goal": "Accumuler des valeurs avec une boucle for.",
    "concept": "Un accumulateur commence à zéro. À chaque tour, on ajoute la valeur du compteur. La condition détermine si la dernière valeur est incluse.",
    "mission": "Complète somme(n) pour retourner 1 + 2 + … + n, avec 0 <= n <= 100. Utilise une boucle for.",
    "starter": "int somme(int n) {\n    int i;\n    int total = 0;\n    for (i = 1; i < n; i++) {\n        total = total + i;\n    }\n    return total;\n}\n",
    "solution": "int somme(int n) {\n    int i;\n    int total = 0;\n    for (i = 1; i <= n; i++) {\n        total = total + i;\n    }\n    return total;\n}\n",
    "analogy": "On dépose successivement 1, 2, 3 puis 4 objets dans une même boîte.",
    "tip": "La valeur n doit aussi passer dans la boucle.",
    "mistake": "i < n omet le dernier nombre.",
    "recap": "L’initialisation, la condition et l’accumulateur jouent des rôles différents.",
    "trace": [
      {
        "caption": "Initialisation.",
        "vars": {
          "i": 1,
          "total": 0
        },
        "focus": "for"
      },
      {
        "caption": "Après le premier ajout.",
        "vars": {
          "i": 1,
          "total": 1
        },
        "focus": "total"
      },
      {
        "caption": "Après le deuxième ajout.",
        "vars": {
          "i": 2,
          "total": 3
        },
        "focus": "total"
      }
    ],
    "prediction": {
      "question": "Quel est le total après avoir ajouté 1, 2 et 3 ?",
      "options": [
        "3",
        "6",
        "9"
      ],
      "correct": 1,
      "explanation": "1 + 2 + 3 = 6."
    },
    "application": {
      "topic": "calcul",
      "title": "Total des relevés",
      "description": "Additionner trois mesures stockées dans un tableau.",
      "source": "#include <stdio.h>\nint main(void) {\n    int mesures[3];\n    int i;\n    int total = 0;\n    mesures[0] = 2;\n    mesures[1] = 4;\n    mesures[2] = 6;\n    for (i = 0; i < 3; i++) total = total + mesures[i];\n    printf(\"%d\\n\", total);\n    return 0;\n}\n",
      "expected": "12\n"
    },
    "module": "practice",
    "steps": [
      {
        "title": "Comprends",
        "instruction": "Un accumulateur commence à zéro. À chaque tour, on ajoute la valeur du compteur. La condition détermine si la dernière valeur est incluse."
      },
      {
        "title": "Essaie",
        "instruction": "La valeur n doit aussi passer dans la boucle."
      },
      {
        "title": "Vérifie",
        "instruction": "Exécute le code puis teste les trois cas, dont la valeur limite."
      }
    ],
    "tests": [
      {
        "label": "Somme jusqu’à quatre",
        "expression": "somme(4)",
        "expected": "10"
      },
      {
        "label": "Une valeur",
        "expression": "somme(1)",
        "expected": "1"
      },
      {
        "label": "Aucune valeur",
        "expression": "somme(0)",
        "expected": "0"
      }
    ]
  },
  {
    "id": "f24",
    "parent": "f15",
    "title": "Nombre de recharges",
    "goal": "Utiliser une boucle while avec une condition d’arrêt.",
    "concept": "while vérifie sa condition avant chaque tour. Une variable évolue à chaque tour pour atteindre une condition fausse.",
    "mission": "Complète recharges(n) : retire 2 unités tant que n >= 2 et retourne le nombre de retraits. 0 <= n <= 100. Utilise while.",
    "starter": "int recharges(int n) {\n    int tours = 0;\n    while (n > 2) {\n        n = n - 2;\n        tours++;\n    }\n    return tours;\n}\n",
    "solution": "int recharges(int n) {\n    int tours = 0;\n    while (n >= 2) {\n        n = n - 2;\n        tours++;\n    }\n    return tours;\n}\n",
    "analogy": "Tu prends deux objets à chaque passage, jusqu’à ne plus pouvoir former de paire.",
    "tip": "Deux unités restantes permettent encore un retrait.",
    "mistake": "Ne pas modifier n peut empêcher la boucle de s’arrêter.",
    "recap": "Une boucle while peut s’arrêter avant le premier tour ou après plusieurs répétitions.",
    "trace": [
      {
        "caption": "Départ avec cinq unités.",
        "vars": {
          "n": 5,
          "tours": 0
        },
        "focus": "while"
      },
      {
        "caption": "Après un retrait.",
        "vars": {
          "n": 3,
          "tours": 1
        },
        "focus": "n"
      },
      {
        "caption": "Après deux retraits, il reste une unité : arrêt.",
        "vars": {
          "n": 1,
          "tours": 2
        },
        "focus": "while"
      }
    ],
    "prediction": {
      "question": "Avec n = 1, combien de tours la boucle doit-elle faire ?",
      "options": [
        "0",
        "1",
        "2"
      ],
      "correct": 0,
      "explanation": "La condition est fausse dès le départ."
    },
    "application": {
      "topic": "stock",
      "title": "Consommer des lots",
      "description": "Retirer des lots de trois unités d’un stock.",
      "source": "#include <stdio.h>\nint main(void) {\n    int stock = 10;\n    int lots = 0;\n    while (stock >= 3) { stock = stock - 3; lots++; }\n    printf(\"%d\\n\", lots);\n    return 0;\n}\n",
      "expected": "3\n"
    },
    "module": "practice",
    "steps": [
      {
        "title": "Comprends",
        "instruction": "while vérifie sa condition avant chaque tour. Une variable évolue à chaque tour pour atteindre une condition fausse."
      },
      {
        "title": "Essaie",
        "instruction": "Deux unités restantes permettent encore un retrait."
      },
      {
        "title": "Vérifie",
        "instruction": "Exécute le code puis teste les trois cas, dont la valeur limite."
      }
    ],
    "tests": [
      {
        "label": "Six unités",
        "expression": "recharges(6)",
        "expected": "3"
      },
      {
        "label": "Cinq unités",
        "expression": "recharges(5)",
        "expected": "2"
      },
      {
        "label": "Une unité",
        "expression": "recharges(1)",
        "expected": "0"
      }
    ]
  },
  {
    "id": "f25",
    "parent": "f14",
    "learningConcept": "array-traversal",
    "readings": [
      "c-arrays",
      "c-loops",
      "c-functions"
    ],
    "title": "Total d'un tableau de stock",
    "goal": "Parcourir un tableau et additionner ses valeurs.",
    "concept": "Un tableau regroupe plusieurs valeurs du même type. Ses indices commencent à zéro. Un paramètre de taille indique combien de cases la fonction peut lire. Dans le paramètre de cette fonction, le pointeur valeurs désigne le premier élément du tableau ; l'indice [i] permet de lire les éléments suivants. La notation de paramètre avec * est celle utilisée par notre compilateur.",
    "mission": "Complète total_stock(int *valeurs, int n). Retourne la somme des n premières cases. Pour n = 0, retourne 0. Les tableaux contiennent au plus 100 entiers entre -100 et 100.",
    "starter": "int total_stock(int *valeurs, int n) {\n    int i;\n    int total = 0;\n    for (i = 0; i < n; i++) {\n        total = valeurs[i];\n    }\n    return total;\n}\n",
    "solution": "int total_stock(int *valeurs, int n) {\n    int i;\n    int total = 0;\n    for (i = 0; i < n; i++) {\n        total = total + valeurs[i];\n    }\n    return total;\n}\n",
    "analogy": "Chaque case est un tiroir numéroté ; tu ajoutes son contenu au total déjà calculé.",
    "tip": "Ajoute la valeur actuelle à total au lieu d'écraser total.",
    "mistake": "i <= n lit une case hors du tableau. La dernière case valide est n - 1.",
    "recap": "On transmet le tableau et son nombre d'éléments séparément.",
    "trace": [
      {
        "caption": "Départ : tableau [4, 2, 7].",
        "vars": {
          "i": 0,
          "total": 0
        },
        "focus": "for"
      },
      {
        "caption": "Après la première valeur.",
        "vars": {
          "i": 0,
          "total": 4
        },
        "focus": "total"
      },
      {
        "caption": "Après les trois valeurs.",
        "vars": {
          "i": 2,
          "total": 13
        },
        "focus": "return"
      }
    ],
    "prediction": {
      "question": "Pour trois cases, quels indices peut-on lire ?",
      "options": [
        "1, 2, 3",
        "0, 1, 2",
        "0, 1, 2, 3"
      ],
      "correct": 1,
      "explanation": "Le premier indice est zéro et le dernier vaut n - 1."
    },
    "tests": [
      {
        "label": "Trois produits",
        "setup": "    int valeurs[3] = {4, 2, 7};\n",
        "expression": "total_stock(valeurs,3)",
        "expected": "13"
      },
      {
        "label": "Stock vide",
        "setup": "    int valeurs[1] = {0};\n",
        "expression": "total_stock(valeurs,0)",
        "expected": "0"
      },
      {
        "label": "Corrections de stock",
        "setup": "    int valeurs[3] = {-2, 5, -1};\n",
        "expression": "total_stock(valeurs,3)",
        "expected": "2"
      }
    ],
    "application": {
      "topic": "stock",
      "title": "Inventaire de deux rayons",
      "description": "Additionner les quantités stockées dans deux cases.",
      "source": "#include <stdio.h>\nint main(void) {\n    int stock[2];\n    stock[0] = 8;\n    stock[1] = 6;\n    printf(\"%d\\n\", stock[0] + stock[1]);\n    return 0;\n}\n",
      "expected": "14\n"
    },
    "module": "practice",
    "steps": [
      {
        "title": "Comprends",
        "instruction": "Un tableau regroupe plusieurs valeurs du même type. Ses indices commencent à zéro. Un paramètre de taille indique combien de cases la fonction peut lire. Dans le paramètre de cette fonction, le pointeur valeurs désigne le premier élément du tableau ; l'indice [i] permet de lire les éléments suivants. La notation de paramètre avec * est celle utilisée par notre compilateur."
      },
      {
        "title": "Essaie",
        "instruction": "Ajoute la valeur actuelle à total au lieu d'écraser total."
      },
      {
        "title": "Vérifie",
        "instruction": "Exécute le programme et observe les trois cas de test."
      }
    ]
  },
  {
    "id": "f26",
    "parent": "f14",
    "learningConcept": "array-traversal",
    "readings": [
      "c-arrays",
      "c-tests"
    ],
    "title": "Trouver la plus grande mesure",
    "goal": "Comparer les valeurs d'un tableau sans supposer qu'elles sont positives.",
    "concept": "Pour rechercher le maximum d'un tableau non vide, commence avec sa première valeur. Compare les suivantes à ce maximum provisoire. Dans le paramètre de cette fonction, le pointeur valeurs désigne le premier élément du tableau ; l'indice [i] permet de lire les éléments suivants. La notation de paramètre avec * est celle utilisée par notre compilateur.",
    "mission": "Complète maximum(int *valeurs, int n). n est compris entre 1 et 100 ; chaque valeur est comprise entre -100 et 100. Retourne la plus grande valeur.",
    "starter": "int maximum(int *valeurs, int n) {\n    int i;\n    int meilleur = 0;\n    for (i = 0; i < n; i++) {\n        if (valeurs[i] > meilleur) {\n            meilleur = valeurs[i];\n        }\n    }\n    return meilleur;\n}\n",
    "solution": "int maximum(int *valeurs, int n) {\n    int i;\n    int meilleur = valeurs[0];\n    for (i = 1; i < n; i++) {\n        if (valeurs[i] > meilleur) {\n            meilleur = valeurs[i];\n        }\n    }\n    return meilleur;\n}\n",
    "analogy": "Pour trouver la mesure la plus élevée, garde la première mesure en mémoire et remplace-la uniquement si tu en rencontres une plus grande.",
    "tip": "Initialise meilleur avec valeurs[0], pas avec zéro.",
    "mistake": "Partir de zéro donne un résultat absent du tableau si toutes les valeurs sont négatives.",
    "recap": "Le choix de la valeur initiale dépend du domaine des données.",
    "trace": [
      {
        "caption": "Le maximum provisoire est la première mesure.",
        "vars": {
          "i": 0,
          "meilleur": -8
        },
        "focus": "meilleur"
      },
      {
        "caption": "La deuxième mesure est plus grande.",
        "vars": {
          "i": 1,
          "meilleur": -3
        },
        "focus": "if"
      },
      {
        "caption": "La dernière mesure ne change rien.",
        "vars": {
          "i": 2,
          "meilleur": -3
        },
        "focus": "return"
      }
    ],
    "prediction": {
      "question": "Quel est le maximum de [-8, -3, -6] ?",
      "options": [
        "0",
        "-8",
        "-3"
      ],
      "correct": 2,
      "explanation": "-3 est supérieur aux deux autres valeurs."
    },
    "tests": [
      {
        "label": "Mesures positives",
        "setup": "    int valeurs[3] = {2, 8, 4};\n",
        "expression": "maximum(valeurs,3)",
        "expected": "8"
      },
      {
        "label": "Mesures négatives",
        "setup": "    int valeurs[3] = {-8, -3, -6};\n",
        "expression": "maximum(valeurs,3)",
        "expected": "-3"
      },
      {
        "label": "Une seule mesure",
        "setup": "    int valeurs[1] = {-7};\n",
        "expression": "maximum(valeurs,1)",
        "expected": "-7"
      }
    ],
    "application": {
      "topic": "stock",
      "title": "Mesure maximale quotidienne",
      "description": "Comparer deux températures même négatives.",
      "source": "#include <stdio.h>\nint main(void) {\n    int matin = -5;\n    int soir = -2;\n    if (soir > matin) {\n        matin = soir;\n    }\n    printf(\"%d\\n\", matin);\n    return 0;\n}\n",
      "expected": "-2\n"
    },
    "module": "practice",
    "steps": [
      {
        "title": "Comprends",
        "instruction": "Pour rechercher le maximum d'un tableau non vide, commence avec sa première valeur. Compare les suivantes à ce maximum provisoire. Dans le paramètre de cette fonction, le pointeur valeurs désigne le premier élément du tableau ; l'indice [i] permet de lire les éléments suivants. La notation de paramètre avec * est celle utilisée par notre compilateur."
      },
      {
        "title": "Essaie",
        "instruction": "Initialise meilleur avec valeurs[0], pas avec zéro."
      },
      {
        "title": "Vérifie",
        "instruction": "Exécute le programme et observe les trois cas de test."
      }
    ]
  },
  {
    "id": "f27",
    "parent": "f10",
    "learningConcept": "array-traversal",
    "readings": [
      "c-arrays",
      "c-tests",
      "c-loops"
    ],
    "title": "Compter les produits à commander",
    "goal": "Associer parcours, comparaison et compteur.",
    "concept": "Le compteur augmente seulement si la condition est vraie pour la case en cours. Le seuil est un paramètre, et non une valeur fixée dans le programme. Dans le paramètre de cette fonction, le pointeur stock désigne le premier élément du tableau ; l'indice [i] permet de lire les éléments suivants. La notation de paramètre avec * est celle utilisée par notre compilateur.",
    "mission": "Complète a_commander(int *stock, int n, int seuil). Compte les valeurs strictement inférieures à seuil. n est compris entre 0 et 100.",
    "starter": "int a_commander(int *stock, int n, int seuil) {\n    int i;\n    int compte = 0;\n    for (i = 0; i < n; i++) {\n        if (stock[i] <= seuil) {\n            compte++;\n        }\n    }\n    return compte;\n}\n",
    "solution": "int a_commander(int *stock, int n, int seuil) {\n    int i;\n    int compte = 0;\n    for (i = 0; i < n; i++) {\n        if (stock[i] < seuil) {\n            compte++;\n        }\n    }\n    return compte;\n}\n",
    "analogy": "Coche une ligne de la liste de courses uniquement quand le stock est inférieur au seuil.",
    "tip": "L'égalité au seuil ne doit pas compter.",
    "mistake": "<= et < ne donnent pas le même résultat à la frontière.",
    "recap": "La boucle parcourt toutes les cases, la condition sélectionne certaines cases.",
    "trace": [
      {
        "caption": "Stock [2, 5, 1], seuil 5.",
        "vars": {
          "i": 0,
          "compte": 0,
          "seuil": 5
        },
        "focus": "for"
      },
      {
        "caption": "2 est inférieur à 5.",
        "vars": {
          "i": 0,
          "compte": 1
        },
        "focus": "if"
      },
      {
        "caption": "5 n'est pas inférieur à 5 ; puis 1 est compté.",
        "vars": {
          "i": 2,
          "compte": 2
        },
        "focus": "return"
      }
    ],
    "prediction": {
      "question": "Combien de valeurs dans [2, 5, 1] sont strictement inférieures à 5 ?",
      "options": [
        "1",
        "2",
        "3"
      ],
      "correct": 1,
      "explanation": "2 et 1 sont retenues, mais pas 5."
    },
    "tests": [
      {
        "label": "Seuil exact",
        "setup": "    int valeurs[3] = {2, 5, 1};\n",
        "expression": "a_commander(valeurs,3,5)",
        "expected": "2"
      },
      {
        "label": "Aucun produit",
        "setup": "    int valeurs[3] = {4, 6, 9};\n",
        "expression": "a_commander(valeurs,3,4)",
        "expected": "0"
      },
      {
        "label": "Liste vide",
        "setup": "    int valeurs[1] = {0};\n",
        "expression": "a_commander(valeurs,0,7)",
        "expected": "0"
      }
    ],
    "application": {
      "topic": "stock",
      "title": "Alertes de maintenance",
      "description": "Compter les mesures qui dépassent un seuil.",
      "source": "#include <stdio.h>\nint main(void) {\n    int mesures[2];\n    int i;\n    int compte = 0;\n    mesures[0] = 12;\n    mesures[1] = 5;\n    for (i = 0; i < 2; i++) {\n        if (mesures[i] > 10) {\n            compte++;\n        }\n    }\n    printf(\"%d\\n\", compte);\n    return 0;\n}\n",
      "expected": "1\n"
    },
    "module": "practice",
    "steps": [
      {
        "title": "Comprends",
        "instruction": "Le compteur augmente seulement si la condition est vraie pour la case en cours. Le seuil est un paramètre, et non une valeur fixée dans le programme. Dans le paramètre de cette fonction, le pointeur stock désigne le premier élément du tableau ; l'indice [i] permet de lire les éléments suivants. La notation de paramètre avec * est celle utilisée par notre compilateur."
      },
      {
        "title": "Essaie",
        "instruction": "L'égalité au seuil ne doit pas compter."
      },
      {
        "title": "Vérifie",
        "instruction": "Exécute le programme et observe les trois cas de test."
      }
    ]
  },
  {
    "id": "f28",
    "parent": "f15",
    "learningConcept": "string-traversal",
    "readings": [
      "c-strings",
      "c-arrays",
      "c-loops"
    ],
    "title": "Mesurer une chaîne de caractères",
    "goal": "Lire les octets d'une chaîne jusqu'au caractère nul sans dépasser sa capacité.",
    "concept": "En C, une chaîne valide se termine par un octet nul (valeur 0). La capacité indique le nombre de cases accessibles. La longueur ne compte pas le terminateur ; en UTF-8 elle mesure ici les octets, pas forcément les lettres visibles. Dans le paramètre de cette fonction, le pointeur texte désigne le premier élément du tableau ; l'indice [i] permet de lire les éléments suivants. La notation de paramètre avec * est celle utilisée par notre compilateur.",
    "mission": "Complète longueur(char *texte, int capacite). Compte les octets avant le premier 0, sans lire au-delà de capacite. Si aucun 0 n'apparaît dans les cases accessibles, retourne capacite. Les tests utilisent du texte ASCII et un tampon non terminé.",
    "starter": "int longueur(char *texte, int capacite) {\n    return capacite;\n}\n",
    "solution": "int longueur(char *texte, int capacite) {\n    int i;\n    for (i = 0; i < capacite; i++) {\n        if (texte[i] == 0) {\n            return i;\n        }\n    }\n    return capacite;\n}\n",
    "analogy": "Lis des cases une à une jusqu'au panneau STOP, sans sortir du rayon autorisé.",
    "tip": "Si texte[i] vaut 0, retourne l'indice i.",
    "mistake": "Compter le terminateur ajoute un octet ; lire sans limite peut dépasser la mémoire allouée.",
    "recap": "La taille du tampon et la longueur du texte sont différentes.",
    "trace": [
      {
        "caption": "Tampon [A, B, 0].",
        "vars": {
          "i": 0,
          "capacite": 3
        },
        "focus": "for"
      },
      {
        "caption": "B n'est pas le terminateur.",
        "vars": {
          "i": 1
        },
        "focus": "if"
      },
      {
        "caption": "Le zéro est à l'indice 2.",
        "vars": {
          "i": 2,
          "longueur": 2
        },
        "focus": "return"
      }
    ],
    "prediction": {
      "question": "Combien d'octets de texte contient [A, B, 0] ?",
      "options": [
        "2",
        "3",
        "0"
      ],
      "correct": 0,
      "explanation": "Le terminateur nul n'appartient pas au contenu."
    },
    "tests": [
      {
        "label": "Texte ASCII",
        "setup": "    char texte[4] = {'L', 'A', 'B', 0};\n",
        "expression": "longueur(texte,4)",
        "expected": "3"
      },
      {
        "label": "Chaîne vide",
        "setup": "    char texte[1] = {0};\n",
        "expression": "longueur(texte,1)",
        "expected": "0"
      },
      {
        "label": "Tampon sans zéro",
        "setup": "    char texte[2] = {'A', 'B'};\n",
        "expression": "longueur(texte,2)",
        "expected": "2"
      }
    ],
    "application": {
      "topic": "diagnostics",
      "title": "Vérifier la longueur d'un identifiant",
      "description": "Compter les octets d'un petit identifiant en respectant sa capacité.",
      "source": "#include <stdio.h>\nint main(void) {\n    char identifiant[3];\n    int i;\n    identifiant[0] = 'A';\n    identifiant[1] = '7';\n    identifiant[2] = 0;\n    for (i = 0; i < 3; i++) {\n        if (identifiant[i] == 0) {\n            printf(\"%d\\n\", i);\n            return 0;\n        }\n    }\n    return 0;\n}\n",
      "expected": "2\n"
    },
    "module": "practice",
    "steps": [
      {
        "title": "Comprends",
        "instruction": "En C, une chaîne valide se termine par un octet nul (valeur 0). La capacité indique le nombre de cases accessibles. La longueur ne compte pas le terminateur ; en UTF-8 elle mesure ici les octets, pas forcément les lettres visibles. Dans le paramètre de cette fonction, le pointeur texte désigne le premier élément du tableau ; l'indice [i] permet de lire les éléments suivants. La notation de paramètre avec * est celle utilisée par notre compilateur."
      },
      {
        "title": "Essaie",
        "instruction": "Si texte[i] vaut 0, retourne l'indice i."
      },
      {
        "title": "Vérifie",
        "instruction": "Exécute le programme et observe les trois cas de test."
      }
    ]
  },
  {
    "id": "f29",
    "parent": "f15",
    "learningConcept": "string-traversal",
    "readings": [
      "c-strings",
      "c-arrays",
      "c-tests"
    ],
    "title": "Rechercher un caractère",
    "goal": "Compter les occurrences dans une chaîne bornée.",
    "concept": "Un caractère s'écrit entre apostrophes, par exemple 'a'. On compare chaque octet au caractère cherché, mais le terminateur nul marque la fin du texte. Dans le paramètre de cette fonction, le pointeur texte désigne le premier élément du tableau ; l'indice [i] permet de lire les éléments suivants. La notation de paramètre avec * est celle utilisée par notre compilateur.",
    "mission": "Complète occurrences(char *texte, int capacite, int cible). Compte les occurrences de cible avant le premier zéro ou la limite capacite. cible est un caractère ASCII non nul.",
    "starter": "int occurrences(char *texte, int capacite, int cible) {\n    int i;\n    int compte = 0;\n    for (i = 0; i < capacite; i++) {\n        if (texte[i] == 0) {\n            return compte;\n        }\n        compte++;\n    }\n    return compte;\n}\n",
    "solution": "int occurrences(char *texte, int capacite, int cible) {\n    int i;\n    int compte = 0;\n    for (i = 0; i < capacite; i++) {\n        if (texte[i] == 0) {\n            return compte;\n        }\n        if (texte[i] == cible) {\n            compte++;\n        }\n    }\n    return compte;\n}\n",
    "analogy": "Compte uniquement les lettres A d'un mot, et arrête-toi quand tu vois le panneau de fin.",
    "tip": "Ajoute une condition avant compte++.",
    "mistake": "Incrémenter à chaque passage revient à mesurer la longueur, pas les occurrences.",
    "recap": "La condition de fin est distincte de la condition de sélection.",
    "trace": [
      {
        "caption": "Texte ABA ; cible A.",
        "vars": {
          "i": 0,
          "compte": 0
        },
        "focus": "for"
      },
      {
        "caption": "La première lettre correspond.",
        "vars": {
          "i": 0,
          "compte": 1
        },
        "focus": "if"
      },
      {
        "caption": "La troisième lettre correspond aussi.",
        "vars": {
          "i": 2,
          "compte": 2
        },
        "focus": "return"
      }
    ],
    "prediction": {
      "question": "Combien de fois 'a' apparaît-il dans 'banane' ?",
      "options": [
        "1",
        "2",
        "3"
      ],
      "correct": 1,
      "explanation": "Le mot contient deux octets 'a'."
    },
    "tests": [
      {
        "label": "Deux occurrences",
        "setup": "    char texte[4] = {'A', 'B', 'A', 0};\n",
        "expression": "occurrences(texte,4,'A')",
        "expected": "2"
      },
      {
        "label": "Aucune occurrence",
        "setup": "    char texte[4] = {'D', 'E', 'V', 0};\n",
        "expression": "occurrences(texte,4,'X')",
        "expected": "0"
      },
      {
        "label": "Après le terminateur",
        "setup": "    char texte[4] = {'A', 0, 'A', 0};\n",
        "expression": "occurrences(texte,4,'A')",
        "expected": "1"
      }
    ],
    "application": {
      "topic": "diagnostics",
      "title": "Analyser un petit code",
      "description": "Repérer un caractère séparateur dans un identifiant.",
      "source": "#include <stdio.h>\nint main(void) {\n    char code[4];\n    int i;\n    int compte = 0;\n    code[0] = 'A';\n    code[1] = '-';\n    code[2] = '7';\n    code[3] = 0;\n    for (i = 0; i < 4; i++) {\n        if (code[i] == 0) {\n            break;\n        }\n        if (code[i] == '-') {\n            compte++;\n        }\n    }\n    printf(\"%d\\n\", compte);\n    return 0;\n}\n",
      "expected": "1\n"
    },
    "module": "practice",
    "steps": [
      {
        "title": "Comprends",
        "instruction": "Un caractère s'écrit entre apostrophes, par exemple 'a'. On compare chaque octet au caractère cherché, mais le terminateur nul marque la fin du texte. Dans le paramètre de cette fonction, le pointeur texte désigne le premier élément du tableau ; l'indice [i] permet de lire les éléments suivants. La notation de paramètre avec * est celle utilisée par notre compilateur."
      },
      {
        "title": "Essaie",
        "instruction": "Ajoute une condition avant compte++."
      },
      {
        "title": "Vérifie",
        "instruction": "Exécute le programme et observe les trois cas de test."
      }
    ]
  },
  {
    "id": "f30",
    "parent": "f16",
    "learningConcept": "function-call",
    "readings": [
      "c-functions",
      "c-ops"
    ],
    "title": "Composer deux fonctions",
    "goal": "Réutiliser le résultat d'une fonction dans une autre.",
    "concept": "Une fonction peut appeler une autre fonction. Sa valeur retournée peut être utilisée comme une variable ou dans une expression.",
    "mission": "La fonction montant(prix, quantite) est déjà fournie. Complète facture(prix, quantite, livraison) pour ajouter les frais de livraison au montant. Tous les nombres sont compris entre 0 et 100. Réutilise montant.",
    "starter": "int montant(int prix, int quantite) {\n    return prix * quantite;\n}\n\nint facture(int prix, int quantite, int livraison) {\n    return montant(prix, quantite);\n}\n",
    "solution": "int montant(int prix, int quantite) {\n    return prix * quantite;\n}\n\nint facture(int prix, int quantite, int livraison) {\n    return montant(prix, quantite) + livraison;\n}\n",
    "analogy": "Une caisse calcule le prix des articles, puis une deuxième étape ajoute le transport.",
    "tip": "Ajoute livraison au résultat de montant(prix, quantite).",
    "mistake": "Ne confonds pas le prix unitaire avec le total de la commande.",
    "recap": "Décomposer un calcul en fonctions rend le programme plus réutilisable.",
    "trace": [
      {
        "caption": "Les paramètres sont transmis à montant.",
        "vars": {
          "prix": 4,
          "quantite": 3,
          "livraison": 2
        },
        "focus": "montant"
      },
      {
        "caption": "montant renvoie 12.",
        "vars": {
          "montant": 12
        },
        "focus": "return"
      },
      {
        "caption": "facture ajoute les frais.",
        "vars": {
          "facture": 14
        },
        "focus": "return"
      }
    ],
    "prediction": {
      "question": "Si montant renvoie 12 et la livraison vaut 2, quel est le total ?",
      "options": [
        "12",
        "10",
        "14"
      ],
      "correct": 2,
      "explanation": "12 + 2 = 14."
    },
    "tests": [
      {
        "label": "Commande normale",
        "expression": "facture(4,3,2)",
        "expected": "14"
      },
      {
        "label": "Sans livraison",
        "expression": "facture(7,2,0)",
        "expected": "14"
      },
      {
        "label": "Quantité nulle",
        "expression": "facture(9,0,3)",
        "expected": "3"
      }
    ],
    "application": {
      "topic": "calcul",
      "title": "Calculer un devis",
      "description": "Réutiliser une fonction de coût dans un devis.",
      "source": "#include <stdio.h>\nint cout_travail(int heures, int tarif) {\n    return heures * tarif;\n}\nint main(void) {\n    int materiel = 15;\n    printf(\"%d\\n\", cout_travail(3,20) + materiel);\n    return 0;\n}\n",
      "expected": "75\n"
    },
    "module": "practice",
    "steps": [
      {
        "title": "Comprends",
        "instruction": "Une fonction peut appeler une autre fonction. Sa valeur retournée peut être utilisée comme une variable ou dans une expression."
      },
      {
        "title": "Essaie",
        "instruction": "Ajoute livraison au résultat de montant(prix, quantite)."
      },
      {
        "title": "Vérifie",
        "instruction": "Exécute le programme et observe les trois cas de test."
      }
    ]
  }
];
