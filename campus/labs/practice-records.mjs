// Reviewed local exercise records. Each entry supplies execution, provenance and pedagogy.
import {buildPracticeCatalog} from "./practice-schema.mjs";
export const records=buildPracticeCatalog([
  {
    "version": 1,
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
    },
    "learning": {
      "concept": "condition",
      "explanations": {
        "trace": "Pour chaque année, note les restes des divisions par 4, 100 et 400, puis la décision.",
        "boundary": "Compare 1900 et 2000 : elles sont toutes deux divisibles par 100 mais une seule par 400.",
        "application": "Un calendrier doit savoir si février a 28 ou 29 jours."
      },
      "application": {
        "topic": "decision",
        "title": "Calendrier de réservation",
        "description": "Déterminer combien de jours comporte février pour une année donnée.",
        "source": "def jours_fevrier(annee):\n    bissextile = annee % 400 == 0 or (annee % 4 == 0 and annee % 100 != 0)\n    return 29 if bissextile else 28\n\nprint(jours_fevrier(2000))\nprint(jours_fevrier(1900))\n",
        "expected": "29\n28\n"
      }
    }
  },
  {
    "version": 1,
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
    },
    "learning": {
      "concept": "function-call",
      "explanations": {
        "trace": "Observe le paramètre name lors des trois appels, dont celui sans argument.",
        "boundary": "Compare un appel sans argument à un appel avec Alice. Le texte autour du prénom reste identique.",
        "application": "Une application peut personnaliser un message de bienvenue selon le nom fourni."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Message de bienvenue",
        "description": "Personnaliser un message, y compris lorsque le prénom est inconnu.",
        "source": "def bienvenue(nom='visiteur'):\n    return f'Bonjour {nom} !'\n\nprint(bienvenue())\nprint(bienvenue('Alice'))\n",
        "expected": "Bonjour visiteur !\nBonjour Alice !\n"
      }
    }
  },
  {
    "version": 1,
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
    },
    "learning": {
      "concept": "function-call",
      "explanations": {
        "trace": "Suis la valeur renvoyée par hello() jusqu’à l’appel qui l’affiche.",
        "boundary": "Compare une chaîne vide et une chaîne non vide. La casse et la ponctuation comptent.",
        "application": "Une application peut retourner un message de bienvenue pour le réutiliser dans plusieurs écrans."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Message réutilisable",
        "description": "Produire un message à réutiliser dans un journal ou une interface.",
        "source": "def etat_service():\n    return 'Service pret'\n\nprint(etat_service())\n",
        "expected": "Service pret\n"
      }
    }
  },
  {
    "version": 1,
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
    },
    "learning": {
      "concept": "condition",
      "explanations": {
        "trace": "Pour chaque quantité, note si elle est strictement inférieure à 5 et si elle doit être affichée.",
        "boundary": "Compare 4, 5 et 6 : quelles valeurs doivent passer ?",
        "application": "Un magasin utilise cette condition pour identifier les articles à commander."
      },
      "application": {
        "topic": "stock",
        "title": "Alerte de réapprovisionnement",
        "description": "Filtrer les petites quantités dans une liste de stock.",
        "source": "for quantite in [12, 3, 0]:\n    if quantite < 5:\n        print(quantite)\n",
        "expected": "3\n0\n"
      }
    }
  },
  {
    "version": 1,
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
    },
    "learning": {
      "concept": "function-call",
      "explanations": {
        "trace": "Pour chaque appel, note les deux paramètres puis le résultat renvoyé. Ne confonds pas les valeurs des différents appels.",
        "boundary": "Compare un panier vide et un panier contenant plusieurs articles. Que doit produire chaque appel ?",
        "application": "Le calcul du prix d’une ligne de commande utilise ces deux paramètres."
      },
      "application": {
        "topic": "calcul",
        "title": "Montant d’une ligne de facture",
        "description": "Calculer une ligne en centimes sans utiliser de nombres décimaux.",
        "source": "def montant(prix_centimes, quantite):\n    return prix_centimes * quantite\n\nprint(montant(250, 3))\n",
        "expected": "750\n"
      }
    }
  },
  {
    "version": 1,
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
    },
    "learning": {
      "concept": "query-filter",
      "explanations": {
        "trace": "Parcours les lignes de stock, applique le filtre, puis vérifie l’ordre des lignes retenues.",
        "boundary": "Compare une quantité de 4 avec une quantité de 5. Vérifie aussi l’ordre croissant.",
        "application": "Une liste de réapprovisionnement permet au commerçant de prioriser les stocks faibles."
      },
      "application": {
        "topic": "stock",
        "title": "Liste des articles à commander",
        "description": "Extraire des lignes de la table stock du laboratoire.",
        "source": "SELECT nom, quantite FROM stock WHERE quantite < 5 ORDER BY quantite;\n",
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
    }
  },
  {
    "version": 1,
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
    },
    "learning": {
      "concept": "query-aggregate",
      "explanations": {
        "trace": "Note les quantités de chaque ligne, puis vérifie que le résultat contient une seule valeur agrégée.",
        "boundary": "Imagine une ligne de quantité zéro : la somme doit rester identique.",
        "application": "Un tableau de bord additionne les quantités pour connaître le nombre total d’articles."
      },
      "application": {
        "topic": "stock",
        "title": "Indicateur d’inventaire",
        "description": "Calculer un total pour alimenter un tableau de bord.",
        "source": "SELECT SUM(quantite) AS total FROM stock;\n",
        "expected": [
          [
            15
          ]
        ]
      }
    }
  }
]);
