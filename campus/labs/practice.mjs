const records=[
{
  "id": "python-leap",
  "language": "python",
  "title": "Année bissextile",
  "concept": "Conditions et modulo",
  "mission": "Renvoie un booléen : une année divisible par 4 est bissextile, sauf les multiples de 100 qui ne sont pas divisibles par 400. Les neuf cas testés, dans l’ordre : 2015, 1970, 1996, 1960, 2100, 1900, 2000, 2400, 1800.",
  "starter": "def leap_year(year):\n    pass\n",
  "hints": [
    "Le modulo % donne le reste d'une division. Compare le reste à zéro.",
    "Traite d’abord les multiples de 400, puis ceux de 100, et enfin ceux de 4."
  ],
  "check": {
    "kind": "python-output",
    "suffix": "\nfor year in [2015, 1970, 1996, 1960, 2100, 1900, 2000, 2400, 1800]:\n    print(repr(leap_year(year)))\n",
    "expected": "False\nFalse\nTrue\nTrue\nFalse\nFalse\nTrue\nTrue\nFalse\n"
  },
  "source": {
    "repository": "https://github.com/exercism/python",
    "commit": "479f11b44b02337b0413e805b948491c2179615a",
    "path": "exercises/practice/leap",
    "license": "MIT",
    "notice": "exercise-notices/exercism-MIT.txt",
    "adaptation": "Consignes françaises originales ; cas du unittest amont, vérification des représentations Python dans le navigateur."
  }
},
{
  "id": "python-two-fer",
  "language": "python",
  "title": "Un message personnalisé",
  "concept": "Paramètre par défaut et chaînes",
  "mission": "Renvoie exactement « One for you, one for me. » sans argument, ou remplace you par le prénom fourni. Les cas sont : aucun argument, Alice, Bob.",
  "starter": "def two_fer(name=\"you\"):\n    pass\n",
  "hints": [
    "Un paramètre par défaut est utilisé quand l’appel ne fournit pas d’argument.",
    "Construis la chaîne avec name, sans oublier la virgule, les espaces et le point."
  ],
  "check": {
    "kind": "python-output",
    "suffix": "\nprint(repr(two_fer()))\nprint(repr(two_fer('Alice')))\nprint(repr(two_fer('Bob')))\n",
    "expected": "'One for you, one for me.'\n'One for Alice, one for me.'\n'One for Bob, one for me.'\n"
  },
  "source": {
    "repository": "https://github.com/exercism/python",
    "commit": "479f11b44b02337b0413e805b948491c2179615a",
    "path": "exercises/practice/two-fer",
    "license": "MIT",
    "notice": "exercise-notices/exercism-MIT.txt",
    "adaptation": "Paramètre par défaut ajouté au squelette pour une première exécution sans erreur d’argument ; consignes françaises et trois cas du unittest amont."
  }
},

  {
    "id": "python-hello",
    "language": "python",
    "title": "Ta première fonction",
    "concept": "Retourner une valeur",
    "mission": "Modifie hello() pour qu’elle renvoie exactement Hello, World! Ne confonds pas return et print.",
    "starter": "def hello():\n    return 'Goodbye, Mars!'\n",
    "hints": [
      "Une fonction peut produire une valeur sans l’afficher. Ici, utilise return.",
      "Remplace uniquement le texte placé après return."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nprint(hello())\n",
      "expected": "Hello, World!\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/hello-world",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises et test d’affichage adapté ; test unittest original conservé séparément."
    }
  },
  {
    "id": "python-stock",
    "language": "python",
    "title": "Alerte de stock",
    "concept": "Boucles et conditions",
    "mission": "Parcours les quantités et affiche uniquement celles strictement inférieures à 5, chacune sur une ligne.",
    "starter": "stock = [12, 3, 0, 5, 8]\nfor quantite in stock:\n    # Ajoute une condition ici\n    print(quantite)\n",
    "hints": [
      "La boucle visite chaque quantité. Une condition décide si on l’affiche.",
      "Teste quantite < 5. La valeur 5 ne doit pas être affichée."
    ],
    "check": {
      "kind": "python-output",
      "expected": "3\n0\n"
    }
  },
  {
    "id": "python-total",
    "language": "python",
    "title": "Calculer un panier",
    "concept": "Fonctions et paramètres",
    "mission": "Complète total(prix, quantite) pour renvoyer le montant d’un panier. Le test utilise trois paniers différents.",
    "starter": "def total(prix, quantite):\n    return 0\n",
    "hints": [
      "prix et quantite sont les deux paramètres. Ils changent à chaque appel.",
      "Le résultat est le produit des deux paramètres."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nfor p, q in [(4, 3), (9, 0), (7, 2)]:\n    print(total(p, q))\n",
      "expected": "12\n0\n14\n"
    }
  },
  {
    "id": "sql-stock",
    "language": "sql",
    "title": "Produits à réapprovisionner",
    "concept": "Filtrer avec WHERE",
    "mission": "Dans la table stock (nom, quantite), sélectionne nom puis quantite pour les produits dont la quantité est inférieure à 5, par quantité croissante.",
    "starter": "SELECT nom, quantite FROM stock;\n",
    "hints": [
      "WHERE filtre les lignes selon une condition.",
      "ORDER BY quantite trie les résultats du plus petit au plus grand."
    ],
    "check": {
      "kind": "sql-rows",
      "expected": [
        [
          "Ecran",
          0
        ],
        [
          "Souris",
          3
        ]
      ]
    }
  },
  {
    "id": "sql-total",
    "language": "sql",
    "title": "Combien d’articles en stock ?",
    "concept": "Agrégation SUM",
    "mission": "Renvoie une seule ligne et une seule colonne : la somme des quantités de tous les produits.",
    "starter": "SELECT quantite FROM stock;\n",
    "hints": [
      "Une agrégation transforme plusieurs lignes en un résultat.",
      "Utilise SUM sur la colonne quantite."
    ],
    "check": {
      "kind": "sql-rows",
      "expected": [
        [
          15
        ]
      ]
    }
  }
];
const copy=x=>JSON.parse(JSON.stringify(x));
export function practiceList(language){return records.filter(x=>!language||x.language===language).map(copy);}
export function practiceById(id){const x=records.find(x=>x.id===id);return x?copy(x):null;}
export function submission(exercise,code){if(typeof code!=="string")throw Error("Code invalide");const value=code+(exercise?.check?.suffix||"");if(value.length>16000)throw Error("Code trop long pour le test.");return value;}
export function evaluatePractice(exercise,result){
 if(!exercise||!result?.ok||result.truncated)return {status:"inconclusive",message:"Le test n’est pas terminé. Consulte le résultat d’exécution."};
 const check=exercise.check;let actual,expected=check.expected;
 if(check.kind==="python-output")actual=String(result.output??"").replaceAll("\r\n","\n");
 else if(check.kind==="sql-rows"){actual=result.tables?.length===1?result.tables[0].values:null;}
 else return {status:"inconclusive",message:"Type de test indisponible."};
 const passed=JSON.stringify(actual)===JSON.stringify(expected);
 return {status:passed?"passed":"failed",message:passed?"Résultat attendu obtenu pour ce test.":"Le résultat diffère de celui demandé. Compare les deux et réessaie.",expected,actual};
}
