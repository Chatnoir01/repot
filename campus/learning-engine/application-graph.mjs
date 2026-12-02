// Original, standalone C demonstrations, not production implementations.
const examples = [
  {
    "id": "f01",
    "concept": "printf",
    "title": "Journal de diagnostic",
    "description": "Afficher le résultat d'une opération ou l'état d'un service.",
    "source": "#include <stdio.h>\nint main(void) {\n    printf(\"Service disponible\\n\");\n    return 0;\n}\n"
  },
  {
    "id": "f02",
    "concept": "printf",
    "title": "Rapport de contrôle",
    "description": "Séparer les informations d'un rapport de diagnostic.",
    "source": "#include <stdio.h>\nint main(void) {\n    printf(\"CPU : OK\\nRAM : OK\\n\");\n    return 0;\n}\n"
  },
  {
    "id": "f03",
    "concept": "variable",
    "title": "Inventaire",
    "description": "Conserver une quantité pour effectuer des calculs.",
    "source": "#include <stdio.h>\nint main(void) {\n    int stock = 12;\n    printf(\"Stock : %d\\n\", stock);\n    return 0;\n}\n"
  },
  {
    "id": "f04",
    "concept": "comment",
    "title": "Maintenance",
    "description": "Documenter une décision technique sans changer le comportement.",
    "source": "#include <stdio.h>\nint main(void) {\n    /* Seuil choisi pour prévenir une rupture. */\n    int seuil = 5;\n    return 0;\n}\n"
  },
  {
    "id": "f05",
    "concept": "addition",
    "title": "Panier",
    "description": "Additionner les prix de deux produits en centimes.",
    "source": "#include <stdio.h>\nint main(void) {\n    int total = 250 + 175;\n    printf(\"%d\\n\", total);\n    return 0;\n}\n"
  },
  {
    "id": "f06",
    "concept": "multiplication",
    "title": "Facturation",
    "description": "Calculer le coût d'une quantité de produits.",
    "source": "#include <stdio.h>\nint main(void) {\n    int total = 3 * 250;\n    printf(\"%d\\n\", total);\n    return 0;\n}\n"
  },
  {
    "id": "f07",
    "concept": "division",
    "title": "Distribution",
    "description": "Calculer le nombre de cartons complets.",
    "source": "#include <stdio.h>\nint main(void) {\n    printf(\"Cartons : %d\\n\", 23 / 5);\n    return 0;\n}\n"
  },
  {
    "id": "f08",
    "concept": "assignment",
    "title": "Inventaire",
    "description": "Déduire une vente de la quantité disponible.",
    "source": "#include <stdio.h>\nint main(void) {\n    int stock = 12;\n    stock -= 3;\n    printf(\"%d\\n\", stock);\n    return 0;\n}\n"
  },
  {
    "id": "f09",
    "concept": "modulo",
    "title": "Pagination",
    "description": "Calculer les éléments restant après les pages complètes.",
    "source": "#include <stdio.h>\nint main(void) {\n    printf(\"Reste : %d\\n\", 23 % 5);\n    return 0;\n}\n"
  },
  {
    "id": "f10",
    "concept": "condition",
    "title": "Alerte de stock",
    "description": "Signaler une quantité sous un seuil.",
    "source": "#include <stdio.h>\nint main(void) {\n    int stock = 3;\n    if (stock < 5) printf(\"Alerte\\n\");\n    return 0;\n}\n"
  },
  {
    "id": "f11",
    "concept": "condition",
    "title": "Disponibilité",
    "description": "Distinguer produit disponible et rupture.",
    "source": "#include <stdio.h>\nint main(void) {\n    int stock = 0;\n    if (stock > 0) printf(\"Disponible\\n\");\n    else printf(\"Rupture\\n\");\n    return 0;\n}\n"
  },
  {
    "id": "f12",
    "concept": "and",
    "title": "Contrôle d'accès",
    "description": "Illustrer deux conditions nécessaires avec des données fictives.",
    "source": "#include <stdio.h>\nint main(void) {\n    int compte = 1, autorise = 0;\n    if (compte && autorise) printf(\"Acces\\n\");\n    return 0;\n}\n"
  },
  {
    "id": "f13",
    "concept": "or",
    "title": "Supervision",
    "description": "Signaler une anomalie parmi deux capteurs simulés.",
    "source": "#include <stdio.h>\nint main(void) {\n    int chaud = 0, fuite = 1;\n    if (chaud || fuite) printf(\"Alerte\\n\");\n    return 0;\n}\n"
  },
  {
    "id": "f14",
    "concept": "for",
    "title": "Gestionnaire de stock",
    "description": "Parcourir des quantités et signaler les ruptures proches.",
    "source": "#include <stdio.h>\nint main(void) {\n    int stock[] = {12, 0, 3, 25, 1};\n    int i;\n    for (i = 0; i < 5; i++) {\n        if (stock[i] < 5) printf(\"Alerte produit %d\\n\", i + 1);\n    }\n    return 0;\n}\n"
  },
  {
    "id": "f15",
    "concept": "while",
    "title": "File de traitement",
    "description": "Traiter une quantité finie de tâches simulées.",
    "source": "#include <stdio.h>\nint main(void) {\n    int taches = 3;\n    while (taches > 0) {\n        printf(\"Traitement %d\\n\", taches);\n        taches--;\n    }\n    return 0;\n}\n"
  },
  {
    "id": "f16",
    "concept": "function",
    "title": "Facturation",
    "description": "Réutiliser une formule dans plusieurs calculs.",
    "source": "#include <stdio.h>\nint total(int n, int prix) { return n * prix; }\nint main(void) {\n    printf(\"%d\\n\", total(3, 250));\n    return 0;\n}\n"
  },
  {
    "id": "f17",
    "concept": "modulo",
    "title": "Répartition de tâches",
    "description": "Distribuer des identifiants sur deux groupes.",
    "source": "#include <stdio.h>\nint main(void) {\n    int id = 7;\n    printf(\"Groupe : %d\\n\", id % 2);\n    return 0;\n}\n"
  },
  {
    "id": "f18",
    "concept": "project",
    "title": "Panier",
    "description": "Combiner quantités, contrôles et calculs de prix.",
    "source": "#include <stdio.h>\nint main(void) {\n    int prix = 250, quantite = 3;\n    if (quantite > 0) printf(\"Total : %d\\n\", prix * quantite);\n    return 0;\n}\n"
  }
];
export function applicationFor(id){const e=examples.find(x=>x.id===id);return e?{...e}:null;}
export function applicationsForConcept(concept){return examples.filter(x=>x.concept===concept).map(x=>({...x}));}
