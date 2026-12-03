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
  }
];
