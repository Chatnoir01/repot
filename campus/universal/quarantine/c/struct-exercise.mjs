// Native-only research exercise. Excluded from the public package and activity registry until the pinned browser compiler passes all cases.
export const structChallenge={
  "id": "f34",
  "parent": "f32",
  "learningConcept": "struct-fields",
  "readings": [
    "c-structs",
    "c-pointers",
    "c-functions"
  ],
  "title": "Calculer la valeur d'un produit",
  "goal": "Regrouper des données avec struct et lire leurs champs.",
  "concept": "Une structure regroupe des champs nommés, par exemple prix et quantite. Avec un objet produit, on accède à produit.prix ; avec un pointeur p vers cet objet, p->prix accède au même champ. Le pointeur doit désigner une structure valide.",
  "mission": "Complète valeur(struct Produit *p) pour retourner prix multiplié par quantite. Les deux champs sont compris entre 0 et 100. Le type struct Produit est déjà défini.",
  "starter": "struct Produit {\n    int prix;\n    int quantite;\n};\n\nint valeur(struct Produit *p) {\n    return p->prix;\n}\n",
  "solution": "struct Produit {\n    int prix;\n    int quantite;\n};\n\nint valeur(struct Produit *p) {\n    return p->prix * p->quantite;\n}\n",
  "analogy": "Une fiche produit rassemble plusieurs informations sur le même article : son prix et sa quantité.",
  "tip": "Lis les deux champs avec -> et multiplie-les.",
  "mistake": "Ne confonds pas le prix unitaire avec la valeur du stock de ce produit.",
  "recap": "Une structure associe des données ; un pointeur permet de les lire ou de les modifier sans copier toute la structure.",
  "trace": [
    {
      "caption": "La fiche contient prix = 5, quantite = 3.",
      "vars": {
        "prix": 5,
        "quantite": 3
      },
      "focus": "struct"
    },
    {
      "caption": "La fonction accède aux deux champs.",
      "vars": {
        "p": "adresse de la fiche",
        "prix": 5,
        "quantite": 3
      },
      "focus": "->"
    },
    {
      "caption": "La valeur du stock est 15.",
      "vars": {
        "retour": 15
      },
      "focus": "return"
    }
  ],
  "prediction": {
    "question": "Un produit coûte 5 et il en reste 3. Quelle valeur renvoyer ?",
    "options": [
      "5",
      "3",
      "15"
    ],
    "correct": 2,
    "explanation": "La valeur est prix × quantite."
  },
  "tests": [
    {
      "label": "Produit en stock",
      "setup": "    article.prix = 5;\n    article.quantite = 3;\n",
      "expression": "valeur(&article)",
      "expected": "15",
      "globals": "struct Produit article;\n"
    },
    {
      "label": "Rupture",
      "setup": "    article.prix = 8;\n    article.quantite = 0;\n",
      "expression": "valeur(&article)",
      "expected": "0",
      "globals": "struct Produit article;\n"
    },
    {
      "label": "Un seul article",
      "setup": "    article.prix = 6;\n    article.quantite = 1;\n",
      "expression": "valeur(&article)",
      "expected": "6",
      "globals": "struct Produit article;\n"
    }
  ],
  "application": {
    "topic": "stock",
    "title": "Fiche d'inventaire",
    "description": "Regrouper prix et quantité dans une même fiche.",
    "source": "#include <stdio.h>\nstruct Produit {\n    int prix;\n    int quantite;\n};\nstruct Produit article;\nint main(void) {\n    article.prix = 4;\n    article.quantite = 6;\n    printf(\"%d\\n\", article.prix * article.quantite);\n    return 0;\n}",
    "expected": "24\n"
  },
  "module": "practice",
  "steps": [
    {
      "title": "Comprends",
      "instruction": "Une structure regroupe des champs nommés, par exemple prix et quantite. Avec un objet produit, on accède à produit.prix ; avec un pointeur p vers cet objet, p->prix accède au même champ. Le pointeur doit désigner une structure valide."
    },
    {
      "title": "Essaie",
      "instruction": "Lis les deux champs avec -> et multiplie-les."
    },
    {
      "title": "Vérifie",
      "instruction": "Exécute le code puis vérifie les trois scénarios."
    }
  ]
};
