// Reviewed local exercise records. Each entry supplies execution, provenance and pedagogy.
import {buildPracticeCatalog} from "./practice-schema.mjs";
import {lineTotalCheck} from "./python-order-line.mjs";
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
      },
      "lesson": {
        "summary": "Le modulo % donne le reste d'une division entière. Une comparaison comme reste == 0 produit True ou False.",
        "steps": [
          "Calcule le reste avec %.",
          "Compare ce reste à zéro avec ==.",
          "Combine les conditions avec and, or et not."
        ],
        "code": "nombre = 18\nprint(nombre % 5)\nprint(nombre % 3 == 0)\n",
        "expected": "3\nTrue\n",
        "pitfall": "Ne confonds pas % (reste) et / (division). Les exceptions doivent être prises en compte avant la règle générale."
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
      },
      "lesson": {
        "summary": "Un paramètre reçoit une valeur lors de l'appel. Une valeur par défaut est utilisée si aucun argument n'est fourni.",
        "steps": [
          "Déclare un paramètre avec une valeur par défaut.",
          "Utilise le paramètre dans une chaîne formatée f-string.",
          "Retourne la chaîne avec return."
        ],
        "code": "def etiquette(couleur='bleu'):\n    return f'Couleur : {couleur}'\n\nprint(etiquette())\nprint(etiquette('vert'))\n",
        "expected": "Couleur : bleu\nCouleur : vert\n",
        "pitfall": "Mettre le nom entre guillemets sans interpolation affiche le mot littéral. Les espaces et la ponctuation font partie du résultat."
      }
    }
  },
  {
    "version": 1,
    "id": "python-hello",
    "language": "python",
    "title": "Ta première fonction",
    "concept": "Retourner une valeur",
    "mission": "Change le texte entre guillemets pour que hello() renvoie exactement « Hello, World! ». Garde def et return. Le test appelle ta fonction, puis affiche ce qu’elle lui renvoie.",
    "starter": "def hello():\n    return 'Goodbye, Mars!'\n",
    "hints": [
      "Lis la deuxième ligne. Le mot return remet le texte à la personne ou au programme qui appelle hello().",
      "Remplace uniquement Goodbye, Mars! par Hello, World! à l’intérieur des guillemets. Garde la majuscule, la virgule, l’espace et le point d’exclamation."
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
        "trace": "Fais le trajet à la main : hello() démarre la fonction, return remet le texte à l’appelant et le test utilise print pour l’afficher. Le même trajet servira quand une fonction renverra un prix.",
        "boundary": "Compare Hello, World! et hello, World!. À l’écran, on comprend les deux. Pour le test, le H majuscule fait partie du texte attendu.",
        "application": "Imagine une application qui souhaite la bienvenue. Si la fonction renvoie le message, l’application peut l’afficher sur la page, l’insérer dans un courriel ou le mettre de côté pour plus tard."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Message réutilisable",
        "description": "Produire un message à réutiliser dans un journal ou une interface.",
        "source": "def etat_service():\n    return 'Service pret'\n\nprint(etat_service())\n",
        "expected": "Service pret\n"
      },
      "lesson": {
        "summary": "def définit une fonction. return transmet une valeur à celui qui appelle la fonction, tandis que print affiche du texte.",
        "steps": [
          "Déclare la fonction avec def et des parenthèses.",
          "Indente les instructions de son corps.",
          "Appelle la fonction pour récupérer sa valeur."
        ],
        "code": "def nombre():\n    return 7\n\nvaleur = nombre()\nprint(valeur + 2)\n",
        "expected": "9\n",
        "pitfall": "Une fonction qui affiche 7 avec print mais ne retourne rien renvoie None. On ne peut pas additionner None et 2."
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
      },
      "lesson": {
        "summary": "Une boucle for visite les éléments d'une liste. if décide si une instruction doit être exécutée pour l'élément actuel.",
        "steps": [
          "La variable de boucle prend une valeur de la liste à chaque passage.",
          "Teste la valeur courante avec une condition.",
          "Indente l'instruction qui dépend de la condition."
        ],
        "code": "for note in [7, 12, 10, 15]:\n    if note >= 10:\n        print(note)\n",
        "expected": "12\n10\n15\n",
        "pitfall": "Avec <, la valeur égale au seuil est exclue. Avec <=, elle est incluse. Une mauvaise indentation peut afficher toutes les valeurs."
      }
    }
  },
  {
    "version": 1,
    "id": "python-total",
    "language": "python",
    "title": "Calculer un panier",
    "concept": "Fonctions et paramètres",
    "mission": "Construis le calcul d’une ligne de commande. Pour 3 articles à 4 € chacun, total(4, 3) doit renvoyer 12. Remplace la valeur après return par un calcul qui marche aussi avec d’autres prix et quantités.",
    "starter": "def total(prix, quantite):\n    return 0\n",
    "hints": [
      "Dans total(4, 3), prix vaut 4 et quantite vaut 3. Écris l’opération avec les deux noms pour que Python utilise les valeurs de chaque appel.",
      "En Python, * sert à multiplier : prix * quantite donne le prix de tous les exemplaires."
    ],
    "check": lineTotalCheck,
    "learning": {
      "concept": "function-call",
      "explanations": {
        "trace": "Suis les paramètres avec total(7, 2) : Python donne la valeur 7 à prix et la valeur 2 à quantite. Il calcule ensuite l’expression après return et remet 14 au test.",
        "boundary": "Compare total(9, 0) et total(9, 1). Avec zéro article, tu paies 0 €. Avec un article, tu paies son prix, 9 €. Le même calcul doit gérer ces deux cas.",
        "application": "Sur un ticket, imagine un carnet à 4 € répété trois fois. Additionne 4 + 4 + 4, puis transforme cette addition en une multiplication réutilisable."
      },
      "application": {
        "topic": "calcul",
        "title": "Montant d’une ligne de facture",
        "description": "Une fois ton exercice réussi, reprends la même règle en centimes : trois articles à 250 centimes donnent 750 centimes, soit 7,50 €. Essaie ensuite avec quatre articles.",
        "source": "def montant(prix_centimes, quantite):\n    return prix_centimes * quantite\n\nprint(montant(250, 3))\n",
        "expected": "750\n"
      },
      "lesson": {
        "summary": "Les paramètres sont les valeurs reçues par une fonction lors de chaque appel. return renvoie le résultat calculé.",
        "steps": [
          "Définis les paramètres entre parenthèses.",
          "Effectue un calcul à partir des paramètres.",
          "Retourne le résultat sans le remplacer par une constante."
        ],
        "code": "def distance(vitesse, duree):\n    return vitesse * duree\n\nprint(distance(6, 2))\nprint(distance(6, 0))\n",
        "expected": "12\n0\n",
        "pitfall": "Un résultat écrit en dur ne fonctionne que pour certaines entrées. Une quantité nulle doit produire un total nul."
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
      },
      "lesson": {
        "summary": "SELECT choisit les colonnes, WHERE filtre les lignes et ORDER BY détermine leur ordre.",
        "steps": [
          "Identifie les colonnes demandées après SELECT.",
          "Écris la condition après WHERE.",
          "Utilise ORDER BY pour obtenir un ordre explicite."
        ],
        "code": "SELECT nom, quantite\nFROM stock\nWHERE quantite >= 3\nORDER BY quantite DESC;\n",
        "expected": [
          [
            "Clavier",
            12
          ],
          [
            "Souris",
            3
          ]
        ],
        "pitfall": "Sans ORDER BY, l'ordre n'est pas garanti. Le filtre >= inclut la valeur 3 ; > l'exclurait."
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
      },
      "lesson": {
        "summary": "Une fonction d'agrégation résume plusieurs lignes en une valeur. SUM additionne les valeurs numériques non NULL.",
        "steps": [
          "Repère la colonne numérique à résumer.",
          "Applique la fonction d'agrégation dans SELECT.",
          "Vérifie que la requête renvoie une seule ligne et une seule colonne."
        ],
        "code": "SELECT COUNT(*) AS produits\nFROM stock;\n",
        "expected": [
          [
            3
          ]
        ],
        "pitfall": "COUNT(*) compte les lignes, pas les quantités. SUM(quantite) additionne les quantités. Sur une table vide, SUM renvoie NULL, COUNT renvoie 0."
      }
    }
  },
  {
    "version": 1,
    "id": "sql-top",
    "language": "sql",
    "title": "Les deux plus gros stocks",
    "concept": "Trier et limiter",
    "mission": "Dans la table stock (nom, quantite), affiche nom et quantite des deux produits aux quantités les plus élevées, du plus grand au plus petit.",
    "starter": "SELECT nom, quantite FROM stock;\n",
    "hints": [
      "ORDER BY quantite DESC trie les lignes du plus grand au plus petit.",
      "LIMIT 2 garde seulement les deux premières lignes de ce tri."
    ],
    "check": {
      "kind": "sql-rows",
      "expected": [
        [
          "Clavier",
          12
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
        "trace": "Trie les quantités 0, 3 et 12 de la plus grande à la plus petite, puis gardes les deux premières lignes.",
        "boundary": "Compare le résultat avec et sans LIMIT : le tri seul renvoie les trois produits.",
        "application": "Un tableau de bord met en avant les articles les plus stockés."
      },
      "application": {
        "topic": "stock",
        "title": "Palmarès des stocks",
        "description": "Mettre en avant les deux quantités les plus fortes du catalogue.",
        "source": "SELECT nom, quantite\nFROM stock\nORDER BY quantite DESC\nLIMIT 2;\n",
        "expected": [
          [
            "Clavier",
            12
          ],
          [
            "Souris",
            3
          ]
        ]
      },
      "lesson": {
        "summary": "ORDER BY trie les lignes selon une colonne et DESC inverse l’ordre. LIMIT réduit le nombre de lignes renvoyées.",
        "steps": [
          "Choisis les colonnes avec SELECT.",
          "Trie avec ORDER BY quantite DESC.",
          "Ajoute LIMIT 2 après le tri."
        ],
        "code": "SELECT nom, quantite\nFROM stock\nORDER BY quantite ASC\nLIMIT 1;\n",
        "expected": [
          [
            "Ecran",
            0
          ]
        ],
        "pitfall": "Sans ORDER BY, LIMIT renvoie des lignes arbitraires, pas les plus grandes valeurs. La clause LIMIT vient après ORDER BY."
      }
    }
  },
  {
    "version": 1,
    "id": "python-raindrops",
    "language": "python",
    "title": "Pluie de sons",
    "concept": "Règles multiples et concaténation",
    "mission": "Écris convert(nombre) : renvoie « Pling » si le nombre est divisible par 3, « Plang » par 5 et « Plong » par 7, concaténés dans cet ordre. Si aucune règle ne s’applique, renvoie le nombre sous forme de texte. Les six cas testés sont 1, 3, 5, 7, 15 et 105.",
    "starter": "def convert(nombre):\n    pass\n",
    "hints": [
      "Le modulo % vaut 0 quand la division est exacte.",
      "Ajoute chaque son à une chaîne, puis remplace-la par str(nombre) si elle est vide."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nfor nombre in [1, 3, 5, 7, 15, 105]:\n    print(repr(convert(nombre)))\n",
      "expected": "'1'\n'Pling'\n'Plang'\n'Plong'\n'PlingPlang'\n'PlingPlangPlong'\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/raindrops",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; six cas du unittest amont, vérification des représentations Python dans le navigateur."
    },
    "learning": {
      "concept": "condition",
      "explanations": {
        "trace": "Pour 105, les trois restes valent 0 : les trois sons s’ajoutent dans l’ordre Pling, Plang, Plong.",
        "boundary": "Compare 3 et 15 : 15 déclenche deux règles, pas seulement la première.",
        "application": "Un appareil combine plusieurs signaux sonores pour un même événement."
      },
      "application": {
        "topic": "interface",
        "title": "Signaux sonores d’un appareil",
        "description": "Composer un signal à partir de plusieurs règles indépendantes.",
        "source": "def signal(code):\n    sons = ''\n    if code % 2 == 0:\n        sons += 'bip'\n    if code % 5 == 0:\n        sons += 'bop'\n    return sons or str(code)\n\nprint(signal(10))\nprint(signal(3))\n",
        "expected": "bipbop\n3\n"
      },
      "lesson": {
        "summary": "Plusieurs conditions indépendantes peuvent être vraies en même temps. On ajoute leur texte à une chaîne, puis on utilise str pour convertir un nombre.",
        "steps": [
          "Teste chaque diviseur avec % et == 0.",
          "Ajoute le son correspondant à une chaîne.",
          "Renvoie la chaîne, ou str(nombre) si elle est vide."
        ],
        "code": "def fizz(n):\n    texte = ''\n    if n % 3 == 0:\n        texte += 'Fizz'\n    if n % 5 == 0:\n        texte += 'Buzz'\n    return texte or str(n)\n\nprint(fizz(15))\nprint(fizz(4))\n",
        "expected": "FizzBuzz\n4\n",
        "pitfall": "Utiliser elif après la première règle vraie oublie les suivantes. Une seule comparaison avec and ne permet pas de cumuler deux sons."
      }
    }
  },
  {
    "version": 1,
    "id": "js-two-fer",
    "language": "js",
    "title": "Un message pour chacun",
    "concept": "Paramètre par défaut et gabarit",
    "mission": "Écris twoFer(nom) qui renvoie « One for X, one for me. » en remplaçant X par nom, et « One for you, one for me. » quand aucun nom n’est fourni. Trois appels sont testés : sans argument, Alice, Bob.",
    "starter": "function twoFer(nom = \"you\") {\n  \n}\n",
    "hints": [
      "Un paramètre peut recevoir une valeur par défaut, utilisée quand l’appel ne fournit aucun argument.",
      "Construis la chaîne avec nom sans oublier la virgule, les espaces et le point final."
    ],
    "check": {
      "kind": "js-output",
      "suffix": "\nconsole.log(twoFer());\nconsole.log(twoFer(\"Alice\"));\nconsole.log(twoFer(\"Bob\"));\n",
      "expected": "One for you, one for me.\nOne for Alice, one for me.\nOne for Bob, one for me.\n"
    },
    "source": {
      "repository": "https://github.com/exercism/javascript",
      "commit": "e9f371a689e9393d0903b944da8a2d3deb4a7841",
      "path": "exercises/practice/two-fer",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Paramètre par défaut ajouté au squelette ; consignes françaises et trois cas du test amont, vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "function-call",
      "explanations": {
        "trace": "Observe le paramètre nom lors des trois appels, dont celui sans argument.",
        "boundary": "Compare un appel sans argument à un appel avec Alice : le texte autour du prénom reste identique.",
        "application": "Une application peut personnaliser un message de bienvenue selon le nom fourni."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Message de bienvenue JavaScript",
        "description": "Personnaliser un message, y compris lorsque le prénom est inconnu.",
        "source": "function bienvenue(nom = \"visiteur\") {\n  return \"Bonjour \" + nom + \" !\";\n}\nconsole.log(bienvenue());\nconsole.log(bienvenue(\"Alice\"));\n",
        "expected": "Bonjour visiteur !\nBonjour Alice !\n"
      },
      "lesson": {
        "summary": "Un paramètre reçoit une valeur lors de l’appel. Une valeur par défaut est utilisée si aucun argument n’est fourni.",
        "steps": [
          "Déclare un paramètre avec une valeur par défaut.",
          "Concatène ce paramètre avec le reste du message.",
          "Retourne la chaîne avec return."
        ],
        "code": "function etiquette(couleur = \"bleu\") {\n  return \"Couleur : \" + couleur;\n}\nconsole.log(etiquette());\nconsole.log(etiquette(\"vert\"));\n",
        "expected": "Couleur : bleu\nCouleur : vert\n",
        "pitfall": "Mettre le nom entre guillemets sans concaténation affiche le mot littéral. Les espaces et la ponctuation font partie du résultat."
      }
    }
  },
  {
    "version": 1,
    "id": "js-reverse-string",
    "language": "js",
    "title": "Texte à l’envers",
    "concept": "Parcours de chaîne",
    "mission": "Écris reverse(texte) qui renvoie les caractères dans l’ordre inverse. Trois cas sont testés, dans l’ordre : chaîne vide, « robot », « Élan ».",
    "starter": "function reverse(texte) {\n  \n}\n",
    "hints": [
      "Parcours le texte avec i, de 0 à texte.length : texte[i] lit un caractère.",
      "Pars d’un texte vide, et place chaque caractère devant la réponse construite jusqu’ici."
    ],
    "check": {
      "kind": "js-output",
      "suffix": "\nconsole.log(reverse(\"\"));\nconsole.log(reverse(\"robot\"));\nconsole.log(reverse(\"Élan\"));\n",
      "expected": "\ntobor\nnalÉ\n"
    },
    "source": {
      "repository": "https://github.com/exercism/javascript",
      "commit": "e9f371a689e9393d0903b944da8a2d3deb4a7841",
      "path": "exercises/practice/reverse-string",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises et trois cas du test amont, y compris la chaîne vide ; vérification par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "string-traversal",
      "explanations": {
        "trace": "Suis la réponse construite : chaque nouveau caractère est ajouté devant les précédents.",
        "boundary": "La chaîne vide doit renvoyer une chaîne vide, pas undefined ni null.",
        "application": "Un formulaire peut comparer un mot à son inversion pour détecter un palindrome."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Détecter un palindrome",
        "description": "Comparer un texte à sa version inversée.",
        "source": "function estPalindrome(texte) {\n  const propre = texte.toLowerCase();\n  return [...propre].reverse().join(\"\") === propre;\n}\nconsole.log(estPalindrome(\"radar\"));\nconsole.log(estPalindrome(\"robot\"));\n",
        "expected": "true\nfalse\n"
      },
      "lesson": {
        "summary": "Une chaîne est une suite de caractères. On peut la parcourir et construire une nouvelle chaîne dans l’ordre inverse.",
        "steps": [
          "Pars d’une chaîne résultat vide.",
          "Parcours chaque caractère du texte.",
          "Place le caractère courant devant le résultat, puis retourne le résultat."
        ],
        "code": "function inverser(texte) {\n  let resultat = \"\";\n  for (const lettre of texte) {\n    resultat = lettre + resultat;\n  }\n  return resultat;\n}\nconsole.log(inverser(\"abc\"));\nconsole.log(inverser(\"midi\"));\n",
        "expected": "cba\nidim\n",
        "pitfall": "Commencer par le premier caractère au lieu d’une chaîne vide fausse le résultat. Les paires de substitution (comme certains émojis) demandent un parcours par points de code."
      }
    }
  },
  {
    "version": 1,
    "id": "python-isogram",
    "language": "python",
    "title": "Lettre unique",
    "concept": "Parcourir et mémoriser des lettres",
    "mission": "Écris is_isogram(mot) : renvoie True si aucune lettre alphabétique ne se répète, sans tenir compte de la casse. Les traits d’union et les espaces sont ignorés. Les cinq cas testés sont « lumberjacks », « six-year-old », « isograms », « eleven » et la chaîne vide.",
    "starter": "def is_isogram(mot):\n    pass\n",
    "hints": [
      "Garde dans un texte les lettres déjà rencontrées. Si la suivante y est déjà, elle se répète.",
      "Ignore la casse avec lower et les caractères non alphabétiques avec isalpha."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nfor mot in ['lumberjacks', 'six-year-old', 'isograms', 'eleven', '']:\n    print(repr(is_isogram(mot)))\n",
      "expected": "True\nTrue\nFalse\nFalse\nTrue\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/isogram",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; cinq cas représentatifs du unittest amont, dont un mot avec traits d’union et la chaîne vide."
    },
    "learning": {
      "concept": "string-traversal",
      "explanations": {
        "trace": "Parcours « six-year-old » : chaque lettre alphabétique est ajoutée à l’ensemble, les traits d’union sont ignorés. Aucune lettre ne revient.",
        "boundary": "Compare « isograms » et « lumberjacks » : une seule lettre répétée suffit pour renvoyer False.",
        "application": "Un identifiant peut interdire les lettres répétées pour rester facile à dicter."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Identifiant sans répétition",
        "description": "Vérifier un code court sans lettre répétée, en ignorant casse et ponctuation.",
        "source": "def identifiant_valide(code):\n    vues = set()\n    for lettre in code.lower():\n        if lettre.isalpha():\n            if lettre in vues:\n                return False\n            vues.add(lettre)\n    return True\n\nprint(identifiant_valide('Lundi'))\nprint(identifiant_valide('Lettre'))\n",
        "expected": "True\nFalse\n"
      },
      "lesson": {
        "summary": "Un ensemble set retient chaque valeur une seule fois. On parcourt la chaîne, on normalise la casse et on teste l’appartenance avant d’ajouter.",
        "steps": [
          "Transforme le texte avec lower.",
          "Ajoute chaque lettre utile à un ensemble.",
          "Renvoie False dès qu’une lettre est déjà présente."
        ],
        "code": "mot = 'Lundi'\nvues = set()\nfor lettre in mot.lower():\n    vues.add(lettre)\nprint(len(vues) == len(mot))\n",
        "expected": "True\n",
        "pitfall": "Comparer sans lower fait distinguer L et l. Compter aussi les traits d’union peut faire échouer un mot valide."
      }
    }
  },
  {
    "version": 1,
    "id": "python-pangram",
    "language": "python",
    "title": "Toutes les lettres",
    "concept": "Ensembles de caractères",
    "mission": "Écris is_pangram(phrase) : renvoie True si la phrase contient les vingt-six lettres de a à z, sans tenir compte de la casse ni de la ponctuation. Les quatre cas testés sont deux pangrammes anglais, « Hello » et la chaîne vide.",
    "starter": "def is_pangram(phrase):\n    pass\n",
    "hints": [
      "Écris les vingt-six lettres dans un texte, puis cherche-les une par une dans la phrase en minuscules.",
      "Compte les lettres trouvées : la phrase est un pangramme quand il y en a vingt-six."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nfor phrase in ['the quick brown fox jumps over the lazy dog', 'Pack my box with five dozen liquor jugs', 'Hello', '']:\n    print(repr(is_pangram(phrase)))\n",
      "expected": "True\nTrue\nFalse\nFalse\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/pangram",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; quatre cas du unittest amont, dont deux pangrammes et deux phrases incomplètes."
    },
    "learning": {
      "concept": "string-traversal",
      "explanations": {
        "trace": "Pour un pangramme, chaque lettre de a à z apparaît au moins une fois ; les espaces et la ponctuation ne comptent pas.",
        "boundary": "Une phrase de vingt-cinq lettres distinctes reste incomplète : il suffit qu’une seule lettre manque pour renvoyer False.",
        "application": "Un jeu de mots peut vérifier qu’une phrase d’entraînement contient tout l’alphabet."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Toutes les voyelles",
        "description": "Vérifier la présence de chaque voyelle dans un texte.",
        "source": "def contient_toutes_voyelles(texte):\n    return set('aeiouy') <= set(texte.lower())\n\nprint(contient_toutes_voyelles('tu as oublié les voyelles'))\nprint(contient_toutes_voyelles('Salut'))\n",
        "expected": "True\nFalse\n"
      },
      "lesson": {
        "summary": "Un ensemble peut être comparé à un autre avec <= : l’ensemble de gauche est inclus dans celui de droite lorsqu’il ne contient aucune valeur absente.",
        "steps": [
          "Construis l’ensemble des lettres de la phrase en minuscules.",
          "Construis l’ensemble de l’alphabet attendu.",
          "Teste l’inclusion avec <= et retourne le booléen."
        ],
        "code": "def toutes_les_lettres(phrase):\n    return set('abcdefghijklmnopqrstuvwxyz') <= set(phrase.lower())\n\nprint(toutes_les_lettres('the quick brown fox jumps over the lazy dog'))\nprint(toutes_les_lettres('bonjour'))\n",
        "expected": "True\nFalse\n",
        "pitfall": "Compter les caractères ne prouve pas leur diversité : une phrase peut être longue et répéter les mêmes lettres. La casse doit être normalisée."
      }
    }
  },
  {
    "version": 1,
    "id": "python-rna-transcription",
    "language": "python",
    "title": "Transcrire un brin",
    "concept": "Dictionnaire et parcours",
    "mission": "Écris to_rna(brin) : chaque G devient C, chaque C devient G, chaque T devient A et chaque A devient U. Les six cas testés sont G, C, T, A, ACGTGGTCTTAA et la chaîne vide.",
    "starter": "def to_rna(brin):\n    pass\n",
    "hints": [
      "Un dictionnaire associe chaque base du brin d’ADN à sa base complémentaire.",
      "Parcours le brin lettre par lettre, récupère la valeur dans le dictionnaire et colle-la à la fin du résultat."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nfor brin in ['G', 'C', 'T', 'A', 'ACGTGGTCTTAA', '']:\n    print(repr(to_rna(brin)))\n",
      "expected": "'C'\n'G'\n'A'\n'U'\n'UGCACCAGAAUU'\n''\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/rna-transcription",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; six cas du unittest amont, dont les quatre bases isolées et un brin complet."
    },
    "learning": {
      "concept": "string-traversal",
      "explanations": {
        "trace": "Pour ACGTGGTCTTAA, chaque lettre est remplacée dans l’ordre : A→U, C→G, G→C, T→A, et ainsi de suite.",
        "boundary": "La chaîne vide doit rester vide ; une base inconnue ne doit pas être ignorée silencieusement.",
        "application": "Un outil de biologie convertit un brin d’ADN en ARN complémentaire."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Base complémentaire",
        "description": "Retrouver la base ARN associée à une base d’ADN.",
        "source": "def base_complementaire(base):\n    return {'A': 'U', 'U': 'A', 'C': 'G', 'G': 'C'}[base]\n\nprint(base_complementaire('A'))\nprint(base_complementaire('G'))\n",
        "expected": "U\nC\n"
      },
      "lesson": {
        "summary": "Un dictionnaire associe une clé à une valeur. On peut parcourir une chaîne et remplacer chaque caractère en consultant ce dictionnaire.",
        "steps": [
          "Déclare les quatre correspondances dans un dictionnaire.",
          "Parcours chaque base du brin.",
          "Concatène les valeurs obtenues ou utilise join."
        ],
        "code": "complements = {'G': 'C', 'C': 'G', 'T': 'A', 'A': 'U'}\nbrin = 'GCTA'\narn = ''.join(complements[base] for base in brin)\nprint(arn)\n",
        "expected": "CGAU\n",
        "pitfall": "Inverser le sens des correspondances produit un brin faux ; oublier une base déclenche une erreur de clé. La chaîne vide ne doit pas produire de caractère."
      }
    }
  },
  {
    "version": 1,
    "id": "python-acronym",
    "language": "python",
    "title": "Sigle en majuscules",
    "concept": "Découper et initiales",
    "mission": "Écris abbreviate(phrase) : renvoie un sigle en majuscules formé de la première lettre de chaque mot. Les mots sont séparés par des espaces ou des traits d’union. Six expressions sont testées, dont une ponctuée et une avec trait d’union.",
    "starter": "def abbreviate(phrase):\n    pass\n",
    "hints": [
      "Remplace les traits d’union par des espaces, puis découpe la phrase avec split.",
      "Prends le premier caractère de chaque mot et mets-le en majuscule avant de le coller au sigle."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nfor phrase in ['Portable Network Graphics', 'Ruby on Rails', 'First In, First Out', 'PHP: Hypertext Preprocessor', 'Complementary metal-oxide semiconductor', \"Halley's Comet\"]:\n    print(repr(abbreviate(phrase)))\n",
      "expected": "'PNG'\n'ROR'\n'FIFO'\n'PHP'\n'CMOS'\n'HC'\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/acronym",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; six cas du unittest amont, dont un trait d’union, une ponctuation et une apostrophe."
    },
    "learning": {
      "concept": "string-traversal",
      "explanations": {
        "trace": "Pour « First In, First Out », trois espaces et une virgule ne changent pas les mots : F, I, F et O donnent FIFO.",
        "boundary": "« metal-oxide » compte deux mots malgré le trait d’union ; une apostrophe ne crée pas un nouveau mot.",
        "application": "Un générateur de sigles abrege les noms d’équipes ou de protocoles."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Initiales d’un nom",
        "description": "Former les initiales d’un nom complet.",
        "source": "def initiales(nom):\n    mots = nom.split()\n    return ''.join(mot[0].upper() for mot in mots)\n\nprint(initiales('Ada Lovelace'))\nprint(initiales('Grace Hopper'))\n",
        "expected": "AL\nGH\n"
      },
      "lesson": {
        "summary": "split découpe une chaîne en mots. On peut sélectionner le premier caractère de chaque mot avec [0], le mettre en majuscule puis joindre les lettres.",
        "steps": [
          "Normalise les séparateurs avec replace.",
          "Découpe la phrase en mots.",
          "Extrais la première lettre de chaque mot et joins le résultat."
        ],
        "code": "phrase = 'Portable Network Graphics'\nmots = phrase.split()\nsigle = ''.join(mot[0].upper() for mot in mots)\nprint(sigle)\n",
        "expected": "PNG\n",
        "pitfall": "Un split sur le seul espace oublie les mots séparés par un trait d’union. Mettre tout le mot en majuscules produit le mot entier, pas un sigle."
      }
    }
  },
  {
    "version": 1,
    "id": "python-collatz",
    "language": "python",
    "title": "La suite de Collatz",
    "concept": "Boucle conditionnelle",
    "mission": "Écris steps(nombre) : compte les étapes nécessaires pour atteindre 1. Un nombre pair est divisé par 2 ; un nombre impair devient 3 × nombre + 1. Les quatre cas testés sont 1, 16, 12 et 1 000 000.",
    "starter": "def steps(nombre):\n    pass\n",
    "hints": [
      "La boucle continue tant que le nombre est différent de 1.",
      "Vérifie la parité avec nombre % 2 avant de modifier la valeur, puis incrémente un compteur."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nfor nombre in [1, 16, 12, 1000000]:\n    print(steps(nombre))\n",
      "expected": "0\n4\n9\n152\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/collatz-conjecture",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; quatre cas du unittest amont, dont le grand nombre et le cas déjà terminé."
    },
    "learning": {
      "concept": "loop-boundary",
      "explanations": {
        "trace": "Pour 16 : 16→8→4→2→1 en quatre divisions. Le compteur vaut 4.",
        "boundary": "Le nombre 1 est déjà terminal : la boucle ne doit pas s’exécuter et le résultat vaut 0.",
        "application": "Une simulation itérative répète une transformation jusqu’à une condition d’arrêt."
      },
      "application": {
        "topic": "calcul",
        "title": "Compter les transformations",
        "description": "Mesurer la longueur d’une suite de transformations avant d’atteindre l’arrêt.",
        "source": "def etapes(n):\n    compte = 0\n    while n != 1:\n        n = n // 2 if n % 2 == 0 else 3 * n + 1\n        compte += 1\n    return compte\n\nprint(etapes(6))\n",
        "expected": "8\n"
      },
      "lesson": {
        "summary": "Une boucle while répète un bloc tant que sa condition est vraie. Il faut modifier la valeur testée pour éviter une boucle infinie.",
        "steps": [
          "Initialise un compteur à zéro.",
          "Tant que le nombre n’est pas 1, applique la règle paire ou impaire.",
          "Incrémente le compteur à chaque transformation, puis retourne-le."
        ],
        "code": "n = 6\netapes = 0\nwhile n != 1:\n    n = n // 2 if n % 2 == 0 else 3 * n + 1\n    etapes += 1\nprint(n, etapes)\n",
        "expected": "1 8\n",
        "pitfall": "Oublier de modifier le nombre provoque une boucle infinie. Une division / produit un flottant : utilise // pour rester sur des entiers."
      }
    }
  },
  {
    "version": 1,
    "id": "sql-max",
    "language": "sql",
    "title": "Le plus grand stock",
    "concept": "Agrégat MAX",
    "mission": "Dans la table stock (nom, quantite), écris une requête qui renvoie la plus grande quantité sous une seule colonne.",
    "starter": "SELECT quantite FROM stock;\n",
    "hints": [
      "MAX est une fonction d’agrégat qui renvoie la plus grande valeur d’une colonne.",
      "La requête renvoie une seule valeur : SELECT MAX(quantite) FROM stock;"
    ],
    "check": {
      "kind": "sql-rows",
      "expected": [
        [
          12
        ]
      ]
    },
    "learning": {
      "concept": "query-aggregate",
      "explanations": {
        "trace": "Les quantités sont 0, 3 et 12. MAX compare ces valeurs et renvoie 12.",
        "boundary": "MAX ignore les valeurs NULL. Sur une table vide, l’agrégat renvoie NULL.",
        "application": "Un tableau de bord affiche la quantité maximale disponible pour anticiper les ruptures."
      },
      "application": {
        "topic": "stock",
        "title": "La quantité la plus faible",
        "description": "Repérer le stock minimal avec un agrégat.",
        "source": "SELECT MIN(quantite) FROM stock;\n",
        "expected": [
          [
            0
          ]
        ]
      },
      "lesson": {
        "summary": "MAX(quantite) renvoie la plus grande valeur de la colonne. L’agrégat réduit plusieurs lignes à une seule valeur.",
        "steps": [
          "Choisis la fonction d’agrégat adaptée : MAX pour le plus grand.",
          "Applique-la à la colonne quantite.",
          "Lis le résultat : une seule cellule."
        ],
        "code": "SELECT MAX(quantite) FROM stock;\n",
        "expected": [
          [
            12
          ]
        ],
        "pitfall": "MAX(quantite) ne renvoie pas le nom du produit. Pour afficher la ligne complète, utilise ORDER BY quantite DESC avec LIMIT 1."
      }
    }
  },
  {
    "version": 1,
    "id": "python-bob",
    "language": "python",
    "title": "Le répondeur de Bob",
    "concept": "Classifier une phrase",
    "mission": "Écris hey(phrase) : une phrase vide ou composée d’espaces renvoie « Fine. Be that way! » ; une question hurlée renvoie « Calm down, I know what I’m doing! » ; une question renvoie « Sure. » ; une phrase entièrement en majuscules renvoie « Whoa, chill out! » ; sinon renvoie « Whatever. » Les six cas testés sont « WATCH OUT! », une question calme, une question hurlée, une chaîne vide, une phrase affirmative et « 1, 2, 3 GO! ».",
    "starter": "def hey(phrase):\n    pass\n",
    "hints": [
      "Traite d’abord le silence avec strip(), puis le hurlement avec isupper() et la question avec endswith('?').",
      "Une question hurlée doit être détectée avant la question simple : l’ordre des conditions change la réponse."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nfor phrase in ['WATCH OUT!', 'Does this cryogenic chamber make me look fat?', 'WHAT THE HELL WERE YOU THINKING?', '', 'Tom-ay-to, tom-aaaah-to.', '1, 2, 3 GO!']:\n    print(repr(hey(phrase)))\n",
      "expected": "'Whoa, chill out!'\n'Sure.'\n\"Calm down, I know what I'm doing!\"\n'Fine. Be that way!'\n'Whatever.'\n'Whoa, chill out!'\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/bob",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; six cas représentatifs du unittest amont, dont le silence, la question hurlée et la phrase sans lettre minuscule."
    },
    "learning": {
      "concept": "condition",
      "explanations": {
        "trace": "Pour « WHAT THE HELL WERE YOU THINKING? », le texte n’est pas vide, isupper vaut True et la fin est un point d’interrogation : la question hurlée gagne.",
        "boundary": "Compare « Pourquoi ? » et « POURQUOI ? » : la première est une question calme, la seconde déclenche la question hurlée.",
        "application": "Un service de messagerie classe les messages avant de choisir une réponse automatique."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Classer un message",
        "description": "Choisir une étiquette selon le ton et la ponctuation d’un message.",
        "source": "def ton(message):\n    if not message.strip():\n        return 'neutre'\n    if message.isupper():\n        return 'fort'\n    if message.strip().endswith('?'):\n        return 'question'\n    return 'normal'\n\nprint(ton('Salut.'))\nprint(ton('QUOI ?'))\nprint(ton('   '))\n",
        "expected": "normal\nfort\nneutre\n"
      },
      "lesson": {
        "summary": "strip() retire les espaces autour d’un texte, isupper() indique si toutes les lettres sont en majuscules et endswith('?') teste la ponctuation finale.",
        "steps": [
          "Vérifie d’abord si le texte ne contient que des espaces.",
          "Teste les majuscules avec isupper().",
          "Teste la question avec endswith('?') après avoir retiré les espaces."
        ],
        "code": "for phrase in ['Salut.', 'STOP', 'Pourquoi ?', '   ']:\n    print(bool(phrase.strip()), phrase.isupper(), phrase.strip().endswith('?'))\n",
        "expected": "True False False\nTrue True False\nTrue False True\nFalse False False\n",
        "pitfall": "isupper() est faux pour un texte sans lettre, comme des chiffres ou une chaîne vide. Le silence doit donc être traité avant le hurlement."
      }
    }
  },
  {
    "version": 1,
    "id": "js-leap",
    "language": "js",
    "title": "Année bissextile JavaScript",
    "concept": "Conditions et modulo",
    "mission": "Écris leap(annee) qui renvoie true si l’année est bissextile : divisible par 4, sauf les multiples de 100 qui ne sont pas divisibles par 400. Les quatre cas testés sont 2015, 1996, 1900 et 2000.",
    "starter": "function leap(annee) {\n  \n}\n",
    "hints": [
      "Le reste se calcule avec %. Un reste nul signifie une division exacte.",
      "Traite les multiples de 400, puis exclus les multiples de 100, puis accepte les multiples de 4."
    ],
    "check": {
      "kind": "js-output",
      "suffix": "\nconsole.log(leap(2015));\nconsole.log(leap(1996));\nconsole.log(leap(1900));\nconsole.log(leap(2000));\n",
      "expected": "false\ntrue\nfalse\ntrue\n"
    },
    "source": {
      "repository": "https://github.com/exercism/javascript",
      "commit": "e9f371a689e9393d0903b944da8a2d3deb4a7841",
      "path": "exercises/practice/leap",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; quatre cas du test amont, dont 1900 et 2000, vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "condition",
      "explanations": {
        "trace": "Pour 2000, les restes de la division par 400 et par 100 valent 0 : l’exception de 400 l’emporte et l’année est bissextile.",
        "boundary": "Compare 1900 et 2000 : les deux sont divisibles par 100, mais seule 2000 est divisible par 400.",
        "application": "Un calendrier doit savoir si février compte 28 ou 29 jours."
      },
      "application": {
        "topic": "decision",
        "title": "Jours de février",
        "description": "Déterminer le nombre de jours de février pour une année.",
        "source": "function joursFevrier(annee) {\n  const bissextile = annee % 400 === 0 || (annee % 4 === 0 && annee % 100 !== 0);\n  return bissextile ? 29 : 28;\n}\nconsole.log(joursFevrier(2000));\nconsole.log(joursFevrier(1900));\n",
        "expected": "29\n28\n"
      },
      "lesson": {
        "summary": "L’opérateur % renvoie le reste d’une division. Une comparaison avec === 0 vérifie la divisibilité exacte.",
        "steps": [
          "Calcule le reste avec %.",
          "Compare ce reste à zéro avec ===.",
          "Combine les règles avec || et && en respectant les priorités ou les parenthèses."
        ],
        "code": "const annee = 2024;\nconsole.log(annee % 4 === 0);\nconsole.log(annee % 100 === 0);\n",
        "expected": "true\nfalse\n",
        "pitfall": "La divisibilité par 4 seule déclare bissextiles des années comme 1900. L’exception des siècles doit être écrite explicitement."
      }
    }
  },
  {
    "version": 1,
    "id": "js-rain-drops",
    "language": "js",
    "title": "Pluie de sons JavaScript",
    "concept": "Règles multiples et concaténation",
    "mission": "Écris convert(nombre) : ajoute « Pling » si le nombre est divisible par 3, « Plang » par 5 et « Plong » par 7, dans cet ordre. Si aucun son ne s’applique, renvoie le nombre sous forme de texte. Les six cas testés sont 1, 3, 5, 7, 15 et 105.",
    "starter": "function convert(nombre) {\n  \n}\n",
    "hints": [
      "Utilise % pour tester chaque diviseur, et colle les sons à la suite dans un texte.",
      "Si la chaîne obtenue est vide, renvoie String(nombre)."
    ],
    "check": {
      "kind": "js-output",
      "suffix": "\nconsole.log(convert(1));\nconsole.log(convert(3));\nconsole.log(convert(5));\nconsole.log(convert(7));\nconsole.log(convert(15));\nconsole.log(convert(105));\n",
      "expected": "1\nPling\nPlang\nPlong\nPlingPlang\nPlingPlangPlong\n"
    },
    "source": {
      "repository": "https://github.com/exercism/javascript",
      "commit": "e9f371a689e9393d0903b944da8a2d3deb4a7841",
      "path": "exercises/practice/raindrops",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; six cas du test amont, dont les trois sons cumulés et le nombre sans règle, vérifiés par la sortie console."
    },
    "learning": {
      "concept": "condition",
      "explanations": {
        "trace": "Pour 105, les trois restes valent 0 : le résultat contient Pling, puis Plang, puis Plong dans cet ordre.",
        "boundary": "Compare 3 et 15 : 15 déclenche deux règles et ne doit pas s’arrêter à la première.",
        "application": "Un appareil compose plusieurs signaux sonores pour un même événement."
      },
      "application": {
        "topic": "interface",
        "title": "Signaux cumulés",
        "description": "Composer un signal à partir de plusieurs règles indépendantes.",
        "source": "function signal(code) {\n  let sons = \"\";\n  if (code % 2 === 0) sons += \"bip\";\n  if (code % 5 === 0) sons += \"bop\";\n  return sons || String(code);\n}\nconsole.log(signal(10));\nconsole.log(signal(3));\n",
        "expected": "bipbop\n3\n"
      },
      "lesson": {
        "summary": "Plusieurs conditions indépendantes peuvent être vraies en même temps. On concatène chaque fragment, puis on utilise String pour convertir un nombre quand aucun fragment n’existe.",
        "steps": [
          "Pars d’une chaîne vide.",
          "Teste chaque diviseur et ajoute le son correspondant.",
          "Renvoie la chaîne, ou String(nombre) si elle est vide."
        ],
        "code": "function fizz(n) {\n  let texte = \"\";\n  if (n % 3 === 0) texte += \"Fizz\";\n  if (n % 5 === 0) texte += \"Buzz\";\n  return texte || String(n);\n}\nconsole.log(fizz(15));\nconsole.log(fizz(4));\n",
        "expected": "FizzBuzz\n4\n",
        "pitfall": "Utiliser else if après la première règle vraie oublie les sons suivants. Une seule condition combinée avec && ne permet pas non plus de cumuler deux sons."
      }
    }
  },
  {
    "version": 1,
    "id": "sql-range",
    "language": "sql",
    "title": "Écart de stock",
    "concept": "Combiner deux agrégats",
    "mission": "Dans la table stock (nom, quantite), écris une requête qui renvoie une seule ligne et une seule colonne : l’écart entre la plus grande et la plus petite quantité, c’est-à-dire le maximum moins le minimum.",
    "starter": "SELECT quantite FROM stock;\n",
    "hints": [
      "MAX(quantite) donne la plus grande valeur et MIN(quantite) la plus petite.",
      "Tu peux soustraire les deux agrégats dans la même expression SELECT."
    ],
    "check": {
      "kind": "sql-rows",
      "expected": [
        [
          12
        ]
      ]
    },
    "learning": {
      "concept": "query-aggregate",
      "explanations": {
        "trace": "Les quantités sont 0, 3 et 12. Le maximum vaut 12, le minimum vaut 0, donc l’écart vaut 12.",
        "boundary": "Une table où toutes les quantités sont égales donne un écart nul, pas NULL.",
        "application": "Un tableau de bord mesure l’amplitude du stock pour repérer les déséquilibres."
      },
      "application": {
        "topic": "stock",
        "title": "Amplitude des stocks",
        "description": "Mesurer l’écart entre le stock le plus haut et le plus bas.",
        "source": "SELECT MAX(quantite) - MIN(quantite) AS ecart\nFROM stock;\n",
        "expected": [
          [
            12
          ]
        ]
      },
      "lesson": {
        "summary": "Les agrégats MAX et MIN réduisent chacun une colonne à une valeur. On peut combiner ces valeurs dans une expression pour produire un nouvel indicateur.",
        "steps": [
          "Repère les deux valeurs extrêmes demandées.",
          "Applique MAX et MIN à la même colonne.",
          "Soustrais le minimum du maximum dans SELECT."
        ],
        "code": "SELECT MAX(quantite) - MIN(quantite)\nFROM stock;\n",
        "expected": [
          [
            12
          ]
        ],
        "pitfall": "MAX - MIN n’est pas MAX(quantite - MIN(quantite)) : chaque agrégat s’applique à la colonne complète. Un écart nul reste une valeur, il n’est pas NULL."
      }
    }
  },
  {
    "version": 1,
    "id": "sql-average",
    "language": "sql",
    "title": "Quantité moyenne en stock",
    "concept": "Agrégation AVG",
    "mission": "Renvoie une seule ligne et une seule colonne : la moyenne des quantités de tous les produits.",
    "starter": "SELECT quantite FROM stock;\n",
    "hints": [
      "AVG(quantite) calcule la moyenne des valeurs de la colonne.",
      "Les quantités sont 12, 3 et 0 : la somme vaut 15 pour trois produits."
    ],
    "check": {
      "kind": "sql-rows",
      "expected": [
        [
          5
        ]
      ]
    },
    "learning": {
      "concept": "query-aggregate",
      "explanations": {
        "trace": "Additionne 12, 3 et 0 : le total vaut 15. Divise par les trois lignes : la moyenne vaut 5.",
        "boundary": "Une ligne à quantité nulle compte dans le nombre de lignes : elle abaisse la moyenne au lieu d’être ignorée.",
        "application": "Un tableau de bord affiche la quantité moyenne par produit pour dimensionner le réassort."
      },
      "application": {
        "topic": "stock",
        "title": "Stock moyen par produit",
        "description": "Résumer la colonne quantite en une moyenne.",
        "source": "SELECT AVG(quantite) AS moyenne\nFROM stock;\n",
        "expected": [
          [
            5
          ]
        ]
      },
      "lesson": {
        "summary": "AVG calcule la moyenne des valeurs non NULL d’une colonne. Elle résume plusieurs lignes en une seule valeur.",
        "steps": [
          "Repère la colonne numérique à moyenner.",
          "Applique AVG dans SELECT.",
          "Vérifie que la requête renvoie une seule ligne et une seule colonne."
        ],
        "code": "SELECT SUM(quantite) / COUNT(*) AS moyenne\nFROM stock;\n",
        "expected": [
          [
            5
          ]
        ],
        "pitfall": "AVG ignore les valeurs NULL alors que COUNT(*) compte toutes les lignes. Avec des entiers, SUM divisé par COUNT peut tronquer le résultat alors que AVG garde la partie décimale."
      }
    }
  },
  {
    "version": 1,
    "id": "sql-count-low",
    "language": "sql",
    "title": "Compter les stocks faibles",
    "concept": "Compter après un filtre",
    "mission": "Renvoie une seule valeur : le nombre de produits dont la quantité est strictement inférieure à 5.",
    "starter": "SELECT nom FROM stock;\n",
    "hints": [
      "WHERE filtre les lignes avant l’agrégat.",
      "COUNT(*) compte les lignes qui restent après le filtre."
    ],
    "check": {
      "kind": "sql-rows",
      "expected": [
        [
          2
        ]
      ]
    },
    "learning": {
      "concept": "query-filter",
      "explanations": {
        "trace": "Les quantités sont 12, 3 et 0 : seules 3 et 0 sont inférieures à 5, soit deux lignes conservées.",
        "boundary": "Un produit à quantité exactement 5 ne serait pas compté avec < ; il faudrait <= pour l’inclure.",
        "application": "Le commerçant compte les références à réapprovisionner avant de passer commande."
      },
      "application": {
        "topic": "stock",
        "title": "Nombre de ruptures",
        "description": "Compter les références sous le seuil de réassort.",
        "source": "SELECT COUNT(*) AS faibles\nFROM stock\nWHERE quantite < 5;\n",
        "expected": [
          [
            2
          ]
        ]
      },
      "lesson": {
        "summary": "WHERE s’applique avant l’agrégat : COUNT(*) ne compte que les lignes filtrées.",
        "steps": [
          "Écris la condition de filtre après WHERE.",
          "Applique COUNT(*) dans SELECT.",
          "Vérifie que la requête renvoie une seule valeur."
        ],
        "code": "SELECT COUNT(*) AS disponibles\nFROM stock\nWHERE quantite >= 5;\n",
        "expected": [
          [
            1
          ]
        ],
        "pitfall": "COUNT(quantite) ignore les valeurs NULL, alors que COUNT(*) compte toutes les lignes retenues. Sans WHERE, le comptage porte sur toute la table."
      }
    }
  },
  {
    "version": 1,
    "id": "sql-like",
    "language": "sql",
    "title": "Produits dont le nom contient un a",
    "concept": "Motifs avec LIKE",
    "mission": "Dans la table stock (nom, quantite), affiche nom et quantite des produits dont le nom contient la lettre « a », par nom croissant.",
    "starter": "SELECT nom, quantite FROM stock;\n",
    "hints": [
      "LIKE compare un texte à un motif.",
      "Le caractère % remplace n’importe quelle suite de caractères : '%a%' cherche la lettre a n’importe où dans le nom."
    ],
    "check": {
      "kind": "sql-rows",
      "expected": [
        [
          "Clavier",
          12
        ],
        [
          "Ecran",
          0
        ]
      ]
    },
    "learning": {
      "concept": "query-pattern",
      "explanations": {
        "trace": "Clavier et Ecran contiennent la lettre a ; Souris ne la contient pas. Le tri par nom place Clavier avant Ecran.",
        "boundary": "LIKE est insensible à la casse pour les lettres ASCII dans SQLite : 'C%' et 'c%' sélectionnent les mêmes noms ici.",
        "application": "Un moteur de recherche de catalogue filtre les produits par motif de nom."
      },
      "application": {
        "topic": "stock",
        "title": "Recherche par nom",
        "description": "Filtrer un catalogue selon un motif de texte.",
        "source": "SELECT nom\nFROM stock\nWHERE nom LIKE 'S%';\n",
        "expected": [
          [
            "Souris"
          ]
        ]
      },
      "lesson": {
        "summary": "LIKE filtre un texte selon un motif : % remplace une suite de caractères et _ remplace un seul caractère.",
        "steps": [
          "Écris le motif après LIKE entre guillemets.",
          "Utilise % pour autoriser des caractères avant ou après.",
          "Ajoute ORDER BY si l’ordre des lignes compte."
        ],
        "code": "SELECT nom\nFROM stock\nWHERE nom LIKE 'C%';\n",
        "expected": [
          [
            "Clavier"
          ]
        ],
        "pitfall": "Sans %, LIKE compare le texte complet. Le motif '%a%' cherche un a n’importe où, alors que 'a%' impose que le nom commence par a."
      }
    }
  },
  {
    "version": 1,
    "id": "sql-in",
    "language": "sql",
    "title": "Comparer une liste de produits",
    "concept": "Appartenance avec IN",
    "mission": "Dans la table stock (nom, quantite), affiche nom et quantite des produits dont le nom est Souris ou Ecran, par nom croissant.",
    "starter": "SELECT nom, quantite FROM stock;\n",
    "hints": [
      "IN teste si une valeur appartient à une liste.",
      "ORDER BY nom trie les lignes retenues."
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
        "trace": "La liste contient Souris et Ecran ; Clavier est exclu. Le tri par nom place Ecran avant Souris.",
        "boundary": "IN ('Souris') accepte une liste d’un seul élément ; une valeur absente renvoie zéro ligne, pas une erreur.",
        "application": "Un filtre de catalogue restreint l’affichage à une sélection de références."
      },
      "application": {
        "topic": "stock",
        "title": "Sélection de références",
        "description": "Afficher uniquement des produits choisis dans une liste.",
        "source": "SELECT nom, quantite\nFROM stock\nWHERE nom IN ('Clavier', 'Ecran')\nORDER BY nom;\n",
        "expected": [
          [
            "Clavier",
            12
          ],
          [
            "Ecran",
            0
          ]
        ]
      },
      "lesson": {
        "summary": "IN remplace plusieurs comparaisons reliées par OR : la valeur testée doit figurer dans la liste.",
        "steps": [
          "Place la liste de valeurs entre parenthèses après IN.",
          "Entoure chaque texte de guillemets.",
          "Combine avec ORDER BY pour fixer l’ordre des lignes."
        ],
        "code": "SELECT nom\nFROM stock\nWHERE nom IN ('Clavier', 'Souris')\nORDER BY nom;\n",
        "expected": [
          [
            "Clavier"
          ],
          [
            "Souris"
          ]
        ],
        "pitfall": "Chaque texte de la liste demande ses propres guillemets ; une virgule finale dans la liste provoque une erreur de syntaxe."
      }
    }
  },
  {
    "version": 1,
    "id": "sql-min",
    "language": "sql",
    "title": "Le stock le plus faible",
    "concept": "Agrégat minimal",
    "mission": "Dans la table stock (nom, quantite), affiche la plus petite quantité disponible dans une seule colonne.",
    "starter": "SELECT nom, quantite FROM stock;\n",
    "hints": [
      "MIN renvoie la plus petite valeur d’une colonne.",
      "Un agrégat produit une seule ligne de résultat, pas le produit associé."
    ],
    "check": {
      "kind": "sql-rows",
      "expected": [
        [
          0
        ]
      ]
    },
    "learning": {
      "concept": "query-aggregate",
      "explanations": {
        "trace": "Les quantités sont 12, 3 et 0 : MIN retient 0.",
        "boundary": "MIN ne confond pas 0 avec une absence de valeur : 0 reste une quantité réelle et devient le minimum.",
        "application": "Un tableau de bord surveille le stock le plus faible d’un catalogue."
      },
      "application": {
        "topic": "stock",
        "title": "Repérer le produit critique",
        "description": "Retrouver le nom du produit qui possède la plus petite quantité.",
        "source": "SELECT nom\nFROM stock\nWHERE quantite = (SELECT MIN(quantite) FROM stock);\n",
        "expected": [
          [
            "Ecran"
          ]
        ]
      },
      "lesson": {
        "summary": "MIN résume toute une colonne en une seule valeur. Pour retrouver la ligne correspondante, il faut comparer les quantités au résultat d’une sous-requête.",
        "steps": [
          "Choisis la colonne avec SELECT MIN(quantite).",
          "Lis la table stock avec FROM stock.",
          "Pour la ligne associée, compare quantite au MIN calculé dans une sous-requête."
        ],
        "code": "SELECT MIN(quantite) AS minimum\nFROM stock;\n",
        "expected": [
          [
            0
          ]
        ],
        "pitfall": "Ajouter nom à côté de MIN sans GROUP BY produit une ligne dont le nom n’est pas garanti : un agrégat seul ne conserve pas la ligne d’origine."
      }
    }
  },
  {
    "version": 1,
    "id": "sql-out-of-stock",
    "language": "sql",
    "title": "Produits en rupture",
    "concept": "Filtrer une valeur exacte",
    "mission": "Dans la table stock (nom, quantite), affiche nom et quantite des produits dont la quantité vaut exactement 0, par nom croissant.",
    "starter": "SELECT nom, quantite FROM stock;\n",
    "hints": [
      "= compare une valeur exacte ; n’utilise pas < 0, qui ne sélectionne rien pour un stock nul.",
      "La quantité 0 reste une ligne réelle : elle n’est pas NULL."
    ],
    "check": {
      "kind": "sql-rows",
      "expected": [
        [
          "Ecran",
          0
        ]
      ]
    },
    "learning": {
      "concept": "query-filter",
      "explanations": {
        "trace": "Seule la ligne Ecran possède la quantité 0 : WHERE quantite = 0 la retient.",
        "boundary": "quantite < 1 renvoie la même ligne ici, mais quantite < 0 ne renvoie rien : zéro n’est pas strictement négatif.",
        "application": "Une alerte de réassort liste les références épuisées."
      },
      "application": {
        "topic": "stock",
        "title": "Liste de réassort",
        "description": "Extraire les références dont le stock est exactement épuisé.",
        "source": "SELECT nom\nFROM stock\nWHERE quantite = 0\nORDER BY nom;\n",
        "expected": [
          [
            "Ecran"
          ]
        ]
      },
      "lesson": {
        "summary": "Un filtre d’égalité garde les lignes dont la valeur correspond exactement. La rupture se distingue d’une quantité négative et d’une valeur NULL.",
        "steps": [
          "Écris WHERE quantite = 0.",
          "Choisis les colonnes visibles avec SELECT.",
          "Trie le résultat avec ORDER BY nom si l’ordre compte."
        ],
        "code": "SELECT nom, quantite\nFROM stock\nWHERE quantite <= 0\nORDER BY nom;\n",
        "expected": [
          [
            "Ecran",
            0
          ]
        ],
        "pitfall": "Confondre NULL et 0 : NULL n’est jamais égal à 0 et demanderait IS NULL. Écrire < 0 au lieu de = 0 exclut la rupture réelle."
      }
    }
  },
  {
    "version": 1,
    "id": "sql-between",
    "language": "sql",
    "title": "Stocks intermédiaires",
    "concept": "Plage inclusive",
    "mission": "Dans la table stock (nom, quantite), affiche nom et quantite des produits dont la quantité est comprise entre 1 et 5, bornes incluses, par nom croissant.",
    "starter": "SELECT nom, quantite FROM stock;\n",
    "hints": [
      "BETWEEN 1 AND 5 inclut les deux bornes.",
      "BETWEEN s’écrit après WHERE et se combine avec ORDER BY."
    ],
    "check": {
      "kind": "sql-rows",
      "expected": [
        [
          "Souris",
          3
        ]
      ]
    },
    "learning": {
      "concept": "query-filter",
      "explanations": {
        "trace": "Les quantités 12 et 0 sortent de la plage 1..5 ; seule la quantité 3 est retenue.",
        "boundary": "Une valeur égale à 1 ou à 5 serait acceptée : BETWEEN est inclusif, contrairement à deux comparaisons strictes.",
        "application": "Un contrôle qualité isole les stocks intermédiaires pour une vérification manuelle."
      },
      "application": {
        "topic": "stock",
        "title": "Tranche de contrôle",
        "description": "Isoler les quantités d’une plage bornée pour une vérification.",
        "source": "SELECT nom, quantite\nFROM stock\nWHERE quantite BETWEEN 3 AND 12\nORDER BY nom;\n",
        "expected": [
          [
            "Clavier",
            12
          ],
          [
            "Souris",
            3
          ]
        ]
      },
      "lesson": {
        "summary": "BETWEEN a AND b teste une plage fermée : les deux bornes sont incluses. La condition se lit dans un seul membre et remplace deux comparaisons.",
        "steps": [
          "Place la colonne avant BETWEEN.",
          "Écris la borne basse puis AND puis la borne haute.",
          "Ajoute ORDER BY pour rendre l’ordre prévisible."
        ],
        "code": "SELECT nom, quantite\nFROM stock\nWHERE quantite BETWEEN 0 AND 3\nORDER BY nom;\n",
        "expected": [
          [
            "Ecran",
            0
          ],
          [
            "Souris",
            3
          ]
        ],
        "pitfall": "Écrire quantite > 1 AND quantite < 5 exclut 1 et 5 ; BETWEEN les inclut. Inverser les bornes (5 AND 1) ne renvoie aucune ligne."
      }
    }
  },
  {
    "version": 1,
    "id": "sql-case",
    "language": "sql",
    "title": "Étiquettes de stock",
    "concept": "Expression conditionnelle",
    "mission": "Dans la table stock (nom, quantite), affiche nom et une colonne etat : « rupture » si la quantité vaut 0, « bas » si elle est inférieure à 5, sinon « ok ». Trie par nom croissant.",
    "starter": "SELECT nom, quantite FROM stock;\n",
    "hints": [
      "CASE WHEN … THEN … ELSE … END crée une valeur calculée dans SELECT.",
      "Les branches CASE sont évaluées dans l’ordre : teste la rupture avant le seuil bas."
    ],
    "check": {
      "kind": "sql-rows",
      "expected": [
        [
          "Clavier",
          "ok"
        ],
        [
          "Ecran",
          "rupture"
        ],
        [
          "Souris",
          "bas"
        ]
      ]
    },
    "learning": {
      "concept": "query-filter",
      "explanations": {
        "trace": "Clavier a 12, donc ok ; Ecran a 0, donc rupture ; Souris a 3, donc bas.",
        "boundary": "Une quantité exactement égale à 5 ne satisfait pas quantite < 5 : elle reçoit ok, tout comme 12.",
        "application": "Un back-office affiche un badge de disponibilité calculé pour chaque produit."
      },
      "application": {
        "topic": "stock",
        "title": "Badge de disponibilité",
        "description": "Afficher oui ou non selon que le stock est positif.",
        "source": "SELECT nom,\n  CASE WHEN quantite > 0 THEN 'oui' ELSE 'non' END AS disponible\nFROM stock\nORDER BY nom;\n",
        "expected": [
          [
            "Clavier",
            "oui"
          ],
          [
            "Ecran",
            "non"
          ],
          [
            "Souris",
            "oui"
          ]
        ]
      },
      "lesson": {
        "summary": "CASE crée une valeur conditionnelle ligne par ligne. Les WHEN sont testés dans l’ordre et ELSE couvre tout le reste.",
        "steps": [
          "Ouvre CASE après la colonne nom.",
          "Écris chaque WHEN avec sa condition et son THEN.",
          "Ferme avec ELSE puis END et donne un alias à la colonne."
        ],
        "code": "SELECT nom,\n  CASE WHEN quantite >= 10 THEN 'confortable'\n       WHEN quantite > 0 THEN 'limite'\n       ELSE 'rupture' END AS niveau\nFROM stock\nORDER BY nom;\n",
        "expected": [
          [
            "Clavier",
            "confortable"
          ],
          [
            "Ecran",
            "rupture"
          ],
          [
            "Souris",
            "limite"
          ]
        ],
        "pitfall": "Sans ELSE, une ligne qui n’entre dans aucune branche reçoit NULL. Placer le seuil bas avant la rupture étiquette à tort 0 comme « bas »."
      }
    }
  },
  {
    "version": 1,
    "id": "js-high-scores",
    "language": "js",
    "title": "Meilleurs scores",
    "concept": "Tableau, tri et sélection",
    "mission": "Écris trois fonctions : latest(scores) renvoie le dernier score, personalBest(scores) le plus grand score, et personalTopThree(scores) les trois meilleurs scores du plus grand au plus petit. Cinq appels sont testés, dont un tableau à un seul score et un classement avec égalités.",
    "starter": "function latest(scores) {\n  \n}\n\nfunction personalBest(scores) {\n  \n}\n\nfunction personalTopThree(scores) {\n  \n}\n",
    "hints": [
      "Le dernier score est dans la case scores.length - 1.",
      "Trie une copie du tableau, du plus grand au plus petit. Le record est dans la première case, et le podium dans les trois premières."
    ],
    "check": {
      "kind": "js-output",
      "suffix": "\nconsole.log(latest([2, 5, 9, 4]));\nconsole.log(personalBest([2, 5, 9, 4]));\nconsole.log(personalTopThree([2, 5, 9, 4]).join(\",\"));\nconsole.log(personalTopThree([7]).join(\",\"));\nconsole.log(personalTopThree([3, 3, 5, 5, 2]).join(\",\"));\n",
      "expected": "4\n9\n9,5,4\n7\n5,5,3\n"
    },
    "source": {
      "repository": "https://github.com/exercism/javascript",
      "commit": "e9f371a689e9393d0903b944da8a2d3deb4a7841",
      "path": "exercises/practice/high-scores",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; cas du test amont ramenés à trois fonctions et vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "array-traversal",
      "explanations": {
        "trace": "Pour [2, 5, 9, 4], latest renvoie 4, personalBest renvoie 9 et le tri décroissant donne 9, 5, 4.",
        "boundary": "Un tableau d’un seul score doit renvoyer ce score, pas undefined ; les égalités restent dans le classement.",
        "application": "Un jeu enregistre les scores d’une manche et affiche le meilleur résultat ainsi que le podium."
      },
      "application": {
        "topic": "calcul",
        "title": "Podium d’un tournoi",
        "description": "Classer les points d’une manche et retenir les trois meilleurs.",
        "source": "function meilleurs(points) {\n  return [...points].sort((a, b) => b - a).slice(0, 3);\n}\nconsole.log(meilleurs([12, 30, 18]).join(\" · \"));\n",
        "expected": "30 · 18 · 12\n"
      },
      "lesson": {
        "summary": "Un tableau se parcourt case par case. Pour un classement, on trie une copie selon un ordre décroissant, puis on retient les premières cases.",
        "steps": [
          "Copie le tableau pour ne pas modifier l’ordre d’origine.",
          "Trie la copie avec un comparateur (a, b) => b - a.",
          "Prends les trois premières cases avec slice(0, 3)."
        ],
        "code": "function troisMeilleurs(scores) {\n  return [...scores].sort((a, b) => b - a).slice(0, 3);\n}\nconsole.log(troisMeilleurs([4, 9, 2]).join(\",\"));\n",
        "expected": "9,4,2\n",
        "pitfall": "sort() sans comparateur trie comme du texte : « 10 » se place avant « 9 ». Trier directement le tableau d’origine change aussi l’ordre des scores du jeu."
      }
    }
  },
  {
    "version": 1,
    "id": "js-darts",
    "language": "js",
    "title": "Cible de fléchettes",
    "concept": "Distance et seuils",
    "mission": "Écris score(x, y) qui renvoie 10, 5, 1 ou 0 selon la distance du lancer au centre : rayon jusqu’à 1 inclus donne 10, jusqu’à 5 donne 5, jusqu’à 10 donne 1, au-delà donne 0. Six lancers sont testés, dont les frontières exactes.",
    "starter": "function score(x, y) {\n  \n}\n",
    "hints": [
      "La distance au centre se calcule avec x * x + y * y ; la racine carrée n’est pas nécessaire.",
      "Compare le carré de la distance aux seuils 1, 25 et 100 avec <= pour inclure la frontière."
    ],
    "check": {
      "kind": "js-output",
      "suffix": "\nconsole.log(score(0, 0));\nconsole.log(score(1, 0));\nconsole.log(score(0, 1.5));\nconsole.log(score(3, 4));\nconsole.log(score(6, 8));\nconsole.log(score(0, 10.5));\n",
      "expected": "10\n10\n5\n5\n1\n0\n"
    },
    "source": {
      "repository": "https://github.com/exercism/javascript",
      "commit": "e9f371a689e9393d0903b944da8a2d3deb4a7841",
      "path": "exercises/practice/darts",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; six lancers dont les trois frontières du test amont, vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "condition",
      "explanations": {
        "trace": "Pour (3, 4), x² + y² vaut 9 + 16 = 25 : la frontière du cercle moyen est atteinte, donc le score vaut 5.",
        "boundary": "Compare (1, 0) et (0, 10.5) : le rayon 1 est inclus dans le centre, tandis que 10.5 dépasse le cercle extérieur.",
        "application": "Un capteur de proximité classe une distance mesurée en zones successives."
      },
      "application": {
        "topic": "decision",
        "title": "Zones d’un capteur de proximité",
        "description": "Classer une distance mesurée selon des seuils inclusifs.",
        "source": "function zone(distance) {\n  if (distance <= 2) return \"proche\";\n  if (distance <= 6) return \"moyenne\";\n  return \"lointaine\";\n}\nconsole.log(zone(2));\nconsole.log(zone(6));\nconsole.log(zone(7));\n",
        "expected": "proche\nmoyenne\nlointaine\n"
      },
      "lesson": {
        "summary": "Une décision peut comparer une valeur calculée à plusieurs seuils ordonnés. Le signe <= inclut la valeur exacte du seuil.",
        "steps": [
          "Calcule d’abord la grandeur à comparer.",
          "Teste les seuils du plus petit au plus grand.",
          "Renvoie le résultat de la première condition vraie, puis une valeur par défaut."
        ],
        "code": "function niveau(valeur) {\n  if (valeur <= 1) return \"bas\";\n  if (valeur <= 5) return \"moyen\";\n  return \"haut\";\n}\nconsole.log(niveau(1));\nconsole.log(niveau(5));\nconsole.log(niveau(6));\n",
        "expected": "bas\nmoyen\nhaut\n",
        "pitfall": "Écrire < au lieu de <= déplace la frontière et exclut la valeur exacte. Tester une zone large avant une zone plus précise masque la seconde."
      }
    }
  },
  {
    "version": 1,
    "id": "js-hamming",
    "language": "js",
    "title": "Brins comparés",
    "concept": "Comparer deux chaînes",
    "mission": "Écris hamming(a, b) qui renvoie le nombre de positions où deux chaînes de même longueur diffèrent. Quatre appels sont testés : deux chaînes vides, deux brins de 17 caractères, puis deux paires d’un seul caractère.",
    "starter": "function hamming(a, b) {\n  \n}\n",
    "hints": [
      "Parcours les deux chaînes avec le même indice et compare a[i] avec b[i].",
      "Deux chaînes vides ont une distance de zéro ; ne confonds pas la longueur de la chaîne avec le nombre de différences."
    ],
    "check": {
      "kind": "js-output",
      "suffix": "\nconsole.log(hamming(\"\", \"\"));\nconsole.log(hamming(\"GAGCCTACTAACGGGAT\", \"CATCGTAATGACGGCCT\"));\nconsole.log(hamming(\"A\", \"A\"));\nconsole.log(hamming(\"A\", \"G\"));\n",
      "expected": "0\n7\n0\n1\n"
    },
    "source": {
      "repository": "https://github.com/exercism/javascript",
      "commit": "e9f371a689e9393d0903b944da8a2d3deb4a7841",
      "path": "exercises/practice/hamming",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; brins du test amont et cas de chaînes vides, vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "string-traversal",
      "explanations": {
        "trace": "Pour GAT et GCT, seule la deuxième position diffère : la distance vaut 1.",
        "boundary": "Deux chaînes vides doivent renvoyer 0, alors que deux chaînes identiques de longueur 1 renvoient aussi 0 : c’est le nombre de positions différentes qui compte.",
        "application": "Un contrôle compare deux codes de même longueur pour estimer leur écart."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Similarité de deux codes",
        "description": "Compter les caractères qui diffèrent entre deux codes alignés.",
        "source": "function differences(a, b) {\n  let d = 0;\n  for (let i = 0; i < a.length; i++) {\n    if (a[i] !== b[i]) d++;\n  }\n  return d;\n}\nconsole.log(differences(\"AAAA\", \"AGGA\"));\n",
        "expected": "2\n"
      },
      "lesson": {
        "summary": "Deux chaînes se comparent position par position. On compte uniquement les indices où les caractères diffèrent.",
        "steps": [
          "Parcours les indices de 0 à la longueur moins un.",
          "Compare les caractères situés au même indice.",
          "Incrémente un compteur seulement quand ils diffèrent."
        ],
        "code": "function differences(a, b) {\n  let total = 0;\n  for (let i = 0; i < a.length; i++) {\n    if (a[i] !== b[i]) total++;\n  }\n  return total;\n}\nconsole.log(differences(\"GAT\", \"GCT\"));\nconsole.log(differences(\"AA\", \"AA\"));\n",
        "expected": "1\n0\n",
        "pitfall": "Comparer les ensembles de lettres ignore l’ordre ; comparer les longueurs ne mesure pas les positions différentes."
      }
    }
  },
  {
    "version": 1,
    "id": "js-diff-squares",
    "language": "js",
    "title": "Carrés et différences",
    "concept": "Réutiliser un calcul",
    "mission": "Écris trois fonctions pour les entiers de 1 à n : squareOfSum(n) renvoie le carré de la somme, sumOfSquares(n) la somme des carrés, et differenceOfSquares(n) le carré de la somme moins la somme des carrés. Six appels sont testés avec n = 1 et n = 10.",
    "starter": "function squareOfSum(n) {\n  \n}\n\nfunction sumOfSquares(n) {\n  \n}\n\nfunction differenceOfSquares(n) {\n  \n}\n",
    "hints": [
      "Une boucle additionne les entiers de 1 à n. Multiplie ensuite ce total par lui-même.",
      "Une autre boucle additionne i * i. differenceOfSquares peut appeler les deux autres fonctions."
    ],
    "check": {
      "kind": "js-output",
      "suffix": "\nconsole.log(squareOfSum(1));\nconsole.log(squareOfSum(10));\nconsole.log(sumOfSquares(1));\nconsole.log(sumOfSquares(10));\nconsole.log(differenceOfSquares(1));\nconsole.log(differenceOfSquares(10));\n",
      "expected": "1\n3025\n1\n385\n0\n2640\n"
    },
    "source": {
      "repository": "https://github.com/exercism/javascript",
      "commit": "e9f371a689e9393d0903b944da8a2d3deb4a7841",
      "path": "exercises/practice/difference-of-squares",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; cas n = 1 et n = 10 du test amont, vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "arithmetic",
      "explanations": {
        "trace": "Pour n = 10, la somme vaut 55 et son carré 3025 ; la somme des carrés vaut 385, donc la différence est 2640.",
        "boundary": "Pour n = 1, le carré de la somme et la somme des carrés valent tous deux 1 : la différence est exactement 0.",
        "application": "Un budget cumule deux grandeurs différentes et affiche leur écart."
      },
      "application": {
        "topic": "calcul",
        "title": "Écart entre deux cumuls",
        "description": "Comparer le carré d’un total à la somme de carrés individuels.",
        "source": "function carreDeSomme(n) {\n  return (n * (n + 1) / 2) ** 2;\n}\nfunction sommeDesCarres(n) {\n  return n * (n + 1) * (2 * n + 1) / 6;\n}\nconsole.log(carreDeSomme(5) - sommeDesCarres(5));\n",
        "expected": "170\n"
      },
      "lesson": {
        "summary": "Un même nombre n alimente plusieurs calculs. On peut écrire les formules directement ou réutiliser une fonction déjà définie.",
        "steps": [
          "Calcule la somme des entiers de 1 à n.",
          "Calcule séparément la somme de leurs carrés.",
          "Soustrais le second résultat du carré du premier."
        ],
        "code": "function total(n) {\n  let somme = 0;\n  for (let i = 1; i <= n; i++) somme += i;\n  return somme;\n}\nconsole.log(total(4));\n",
        "expected": "10\n",
        "pitfall": "La somme des carrés n’est pas le carré de la somme : pour n = 10, 385 diffère de 3025. Une division entière prématurée peut aussi perdre le facteur 2 des formules."
      }
    }
  },
  {
    "version": 1,
    "id": "js-resistor-color",
    "language": "js",
    "title": "Code des couleurs",
    "concept": "Retrouver une position dans une liste",
    "mission": "Écris codeCouleur(couleur) qui renvoie l’indice de la couleur dans la liste noir, marron, rouge, orange, jaune, vert, bleu, violet, gris, blanc (0 pour noir, 9 pour blanc). Quatre couleurs sont testées.",
    "starter": "function codeCouleur(couleur) {\n  \n}\n",
    "hints": [
      "La liste ordonnée contient dix couleurs ; l’indice commence à 0.",
      "indexOf renvoie l’indice trouvé, -1 si la couleur est absente ; l’indice 0 reste une position valide."
    ],
    "check": {
      "kind": "js-output",
      "suffix": "\nconsole.log(codeCouleur(\"noir\"));\nconsole.log(codeCouleur(\"blanc\"));\nconsole.log(codeCouleur(\"vert\"));\nconsole.log(codeCouleur(\"bleu\"));\n",
      "expected": "0\n9\n5\n6\n"
    },
    "source": {
      "repository": "https://github.com/exercism/javascript",
      "commit": "e9f371a689e9393d0903b944da8a2d3deb4a7841",
      "path": "exercises/practice/resistor-color",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; noms de couleurs traduits et cas des indices 0 et 9 de la piste amont, vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "array-traversal",
      "explanations": {
        "trace": "La liste rangée commence par noir en position 0 ; vert est en position 5 et bleu en 6.",
        "boundary": "indexOf(\"noir\") vaut 0, ce qui n’est pas une absence : seule la valeur -1 signale une couleur inconnue.",
        "application": "Un tableau de correspondances associe des étiquettes à un rang de traitement."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Rang d’une étape",
        "description": "Retrouver la position d’une étape dans une échelle ordonnée.",
        "source": "const ETAPES = [\"brouillon\", \"relu\", \"valide\", \"publie\"];\nfunction rang(etape) {\n  return ETAPES.indexOf(etape);\n}\nconsole.log(rang(\"relu\"));\nconsole.log(rang(\"publie\"));\n",
        "expected": "1\n3\n"
      },
      "lesson": {
        "summary": "Une liste ordonnée associe chaque valeur à une position. indexOf renvoie cette position, en comptant à partir de 0.",
        "steps": [
          "Écris la liste dans l’ordre imposé.",
          "Demande l’indice cherché avec indexOf.",
          "Vérifie que 0 reste une position valide et que -1 signale l’absence."
        ],
        "code": "const SAISONS = [\"hiver\", \"printemps\", \"ete\", \"automne\"];\nconsole.log(SAISONS.indexOf(\"ete\"));\n",
        "expected": "2\n",
        "pitfall": "Confondre 0 et l’absence casse le premier élément : indexOf(\"noir\") vaut 0, pas -1. Ajouter 1 pour afficher un rang humain décale toutes les valeurs."
      }
    }
  },
  {
    "version": 1,
    "id": "js-resistor-color-duo",
    "language": "js",
    "title": "Deux anneaux",
    "concept": "Composer deux indices",
    "mission": "Écris valeur(couleurs) qui reçoit deux couleurs dans l’ordre des anneaux et renvoie le nombre à deux chiffres : dix fois le premier indice plus le second. Trois paires sont testées.",
    "starter": "function valeur(couleurs) {\n  \n}\n",
    "hints": [
      "Le premier anneau occupe les dizaines, le second les unités.",
      "Réutilise la liste des dix couleurs ; inverser les deux anneaux change le nombre."
    ],
    "check": {
      "kind": "js-output",
      "suffix": "\nconsole.log(valeur([\"marron\", \"noir\"]));\nconsole.log(valeur([\"bleu\", \"gris\"]));\nconsole.log(valeur([\"rouge\", \"orange\"]));\n",
      "expected": "10\n68\n23\n"
    },
    "source": {
      "repository": "https://github.com/exercism/javascript",
      "commit": "e9f371a689e9393d0903b944da8a2d3deb4a7841",
      "path": "exercises/practice/resistor-color-duo",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; paires d’anneaux de la piste amont, vérifiées par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "array-traversal",
      "explanations": {
        "trace": "Marron vaut 1 et noir vaut 0 : 10 × 1 + 0 donne 10. Bleu vaut 6 et gris vaut 8 : 68.",
        "boundary": "Une couleur inconnue donne l’indice -1 ; le calcul produirait alors un nombre incohérent, signal d’une entrée invalide.",
        "application": "Deux portions d’un code coloré composent une valeur lisible."
      },
      "application": {
        "topic": "interface",
        "title": "Numéro de version",
        "description": "Composer deux mots en un numéro à deux chiffres.",
        "source": "const NOMS = [\"un\", \"deux\", \"trois\"];\nfunction numero(nom) {\n  return NOMS.indexOf(nom) + 1;\n}\nfunction reference(a, b) {\n  return numero(a) * 10 + numero(b);\n}\nconsole.log(reference(\"deux\", \"trois\"));\n",
        "expected": "23\n"
      },
      "lesson": {
        "summary": "Deux indices se combinent en ponderant le premier par dix. L’ordre des anneaux porte une partie du sens.",
        "steps": [
          "Retrouve l’indice de chaque couleur.",
          "Multiplie le premier indice par dix.",
          "Ajoute le second indice au résultat."
        ],
        "code": "const LETTRES = [\"a\", \"b\", \"c\"];\nfunction rang(lettre) {\n  return LETTRES.indexOf(lettre);\n}\nconsole.log(rang(\"b\") * 10 + rang(\"c\"));\n",
        "expected": "12\n",
        "pitfall": "Inverser les anneaux change le nombre : rouge puis orange donne 23, orange puis rouge donne 32. Une couleur absente renvoie -1 et fausse le calcul."
      }
    }
  },
  {
    "version": 1,
    "id": "js-pangram",
    "language": "js",
    "title": "Phrase pangramme",
    "concept": "Vérifier la couverture d’un alphabet",
    "mission": "Écris estPangramme(texte) qui renvoie true si le texte contient les vingt-six lettres de a à z, sans tenir compte de la casse. Quatre textes sont testés, dont un pangramme français et l’alphabet complet.",
    "starter": "function estPangramme(texte) {\n  \n}\n",
    "hints": [
      "Transforme le texte en minuscules puis mémorise les lettres rencontrées.",
      "Parcours l’alphabet : si une lettre manque, renvoie false ; sinon renvoie true."
    ],
    "check": {
      "kind": "js-output",
      "suffix": "\nconsole.log(estPangramme(\"Portez ce vieux whisky au juge blond qui fume\"));\nconsole.log(estPangramme(\"Bonjour\"));\nconsole.log(estPangramme(\"\"));\nconsole.log(estPangramme(\"ABCDEFGHIJKLMNOPQRSTUVWXYZ\"));\n",
      "expected": "true\nfalse\nfalse\ntrue\n"
    },
    "source": {
      "repository": "https://github.com/exercism/javascript",
      "commit": "e9f371a689e9393d0903b944da8a2d3deb4a7841",
      "path": "exercises/practice/pangram",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; pangramme français original et cas alphabet complet et texte vide de la piste amont, vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "string-traversal",
      "explanations": {
        "trace": "Le pangramme français contient les vingt-six lettres ; « Bonjour » n’en contient que quelques-unes.",
        "boundary": "Un texte vide ou une phrase longue répétant les mêmes lettres échoue : la longueur ne prouve pas la couverture.",
        "application": "Un contrôle vérifie qu’un filtre couvre tous les cas d’un référentiel."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Toutes les voyelles",
        "description": "Vérifier qu’un mot contient chaque voyelle demandée.",
        "source": "function contientToutes(texte, lettres) {\n  for (const lettre of lettres) {\n    if (!texte.includes(lettre)) return false;\n  }\n  return true;\n}\nconsole.log(contientToutes(\"education\", \"aeiou\"));\nconsole.log(contientToutes(\"bonjour\", \"aeiou\"));\n",
        "expected": "true\nfalse\n"
      },
      "lesson": {
        "summary": "Un pangramme couvre tout l’alphabet. On compare l’ensemble des lettres du texte à l’alphabet complet, lettre par lettre.",
        "steps": [
          "Passe le texte en minuscules.",
          "Mémorise les lettres rencontrées, sans compter deux fois les répétitions.",
          "Vérifie la présence de chaque lettre de a à z."
        ],
        "code": "function toutesLettres(texte) {\n  const vues = new Set(texte.toLowerCase());\n  for (const lettre of \"abcdefghijklmnopqrstuvwxyz\") {\n    if (!vues.has(lettre)) return false;\n  }\n  return true;\n}\nconsole.log(toutesLettres(\"Le vif renard saute.\"));\nconsole.log(toutesLettres(\"abcdefghijklmnopqrstuvwxyz\"));\n",
        "expected": "false\ntrue\n",
        "pitfall": "Sans minuscules, les majuscules échappent au contrôle. Une phrase longue peut répéter les mêmes lettres : mesurer la longueur ne remplace pas la vérification de chaque lettre."
      }
    }
  },
  {
    "version": 1,
    "id": "js-collatz",
    "language": "js",
    "title": "Suite de Collatz",
    "concept": "Répéter jusqu’à une condition d’arrêt",
    "mission": "Écris etapes(n) qui compte les transformations nécessaires pour que n atteigne 1 : un nombre pair est divisé par 2, un nombre impair devient 3n + 1. Quatre valeurs sont testées, dont 1 déjà terminal.",
    "starter": "function etapes(n) {\n  \n}\n",
    "hints": [
      "Répète tant que n est différent de 1.",
      "Compte seulement les transformations ; 1 ne demande aucune étape."
    ],
    "check": {
      "kind": "js-output",
      "suffix": "\nconsole.log(etapes(1));\nconsole.log(etapes(6));\nconsole.log(etapes(16));\nconsole.log(etapes(12));\n",
      "expected": "0\n8\n4\n9\n"
    },
    "source": {
      "repository": "https://github.com/exercism/javascript",
      "commit": "e9f371a689e9393d0903b944da8a2d3deb4a7841",
      "path": "exercises/practice/collatz-conjecture",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; valeurs 1, 6, 16 et 12 de la piste amont, vérifiées par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "loop-boundary",
      "explanations": {
        "trace": "6 devient 3, 10, 5, 16, 8, 4, 2 puis 1 : huit transformations.",
        "boundary": "1 est déjà terminal : la boucle ne s’exécute pas et le compteur vaut 0.",
        "application": "Une procédure de réduction répète une étape jusqu’à atteindre une valeur stable."
      },
      "application": {
        "topic": "calcul",
        "title": "Réduction par paliers",
        "description": "Compter les tours nécessaires pour ramener un nombre à 1.",
        "source": "function reductions(n) {\n  let tours = 0;\n  while (n > 1) {\n    n = n % 2 === 0 ? n / 2 : n - 1;\n    tours++;\n  }\n  return tours;\n}\nconsole.log(reductions(9));\nconsole.log(reductions(8));\n",
        "expected": "4\n3\n"
      },
      "lesson": {
        "summary": "Une boucle while répète une transformation jusqu’à une condition d’arrêt. Le compteur mesure les transformations réellement effectuées.",
        "steps": [
          "Écris la condition d’arrêt n !== 1.",
          "Choisis la transformation selon la parité.",
          "Incrémente le compteur après chaque transformation, pas avant."
        ],
        "code": "function compter(n) {\n  let tours = 0;\n  while (n > 1) {\n    n = n - 1;\n    tours += 1;\n  }\n  return tours;\n}\nconsole.log(compter(4));\nconsole.log(compter(1));\n",
        "expected": "3\n0\n",
        "pitfall": "Compter l’état final 1 comme une étape fausse le résultat. Oublier la branche des nombres impairs laisse la boucle tourner sans fin sur 3n + 1."
      }
    }
  },
  {
    "version": 1,
    "id": "python-triangle",
    "language": "python",
    "title": "Triangle valide",
    "concept": "Trois côtés et une condition",
    "mission": "Écris est_triangle(a, b, c) qui renvoie True si trois longueurs peuvent former un triangle, False sinon. Chaque côté doit être strictement positif et strictement inférieur à la somme des deux autres. Quatre cas sont testés, dont un côté nul et une égalité exacte.",
    "starter": "def est_triangle(a, b, c):\n    pass\n",
    "hints": [
      "Un triangle exige les trois inégalités a + b > c, a + c > b et b + c > a ; l’égalité ne suffit pas.",
      "Un côté nul ou négatif est refusé avant même de comparer les sommes."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nfor cotes in [(3, 4, 5), (2, 2, 2), (2, 2, 4), (0, 3, 4)]:\n    print(repr(est_triangle(*cotes)))\n",
      "expected": "True\nTrue\nFalse\nFalse\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/triangle",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; cas du unittest amont incluant un côté nul et une égalité, vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "condition",
      "explanations": {
        "trace": "Pour 2, 2 et 4, la somme des deux petits côtés égale le grand : le triangle est aplati, donc refusé.",
        "boundary": "Un côté nul échoue à la positivité avant toute comparaison ; 3, 4 et 5 reste valide.",
        "application": "Un menuisier vérifie que trois baguettes peuvent fermer un cadre."
      },
      "application": {
        "topic": "decision",
        "title": "Vérifier un cadre de bois",
        "description": "Refuser des longueurs qui ne peuvent pas fermer un triangle, y compris un côté nul.",
        "source": "def cadre_valide(a, b, c):\n    return a > 0 and b > 0 and c > 0 and a + b > c and a + c > b and b + c > a\n\nprint(cadre_valide(5, 5, 8))\nprint(cadre_valide(5, 5, 10))\n",
        "expected": "True\nFalse\n"
      },
      "lesson": {
        "summary": "L’inégalité triangulaire s’écrit avec trois comparaisons strictes. La positivité des côtés se vérifie d’abord, puis chaque paire de côtés doit dépasser le troisième.",
        "steps": [
          "Refuse tout côté nul ou négatif.",
          "Compare chaque somme de deux côtés au troisième avec >.",
          "Renvoie False dès qu’une comparaison échoue, sinon True."
        ],
        "code": "def triangle(a, b, c):\n    if a <= 0 or b <= 0 or c <= 0:\n        return False\n    return a + b > c and a + c > b and b + c > a\n\nprint(triangle(6, 6, 10))\nprint(triangle(6, 6, 12))\n",
        "expected": "True\nFalse\n",
        "pitfall": "Tester seulement a + b > c laisse passer un côté négatif et ignore l’ordre des autres paires. L’égalité exacte (2, 2, 4) ne forme pas un triangle."
      }
    }
  },
  {
    "version": 1,
    "id": "python-sum-of-multiples",
    "language": "python",
    "title": "Somme des multiples",
    "concept": "Boucle et multiples communs",
    "mission": "Écris somme_multiples(limite, diviseurs) qui renvoie la somme des entiers strictement inférieurs à limite et multiples d’au moins un diviseur de la liste. Un multiple commun ne compte qu’une fois. Trois cas sont testés, dont une limite sans multiple.",
    "starter": "def somme_multiples(limite, diviseurs):\n    pass\n",
    "hints": [
      "Parcours les entiers de 1 à limite - 1 : la limite elle-même est exclue.",
      "Pour chaque entier, teste tous les diviseurs, puis ajoute-le une seule fois. Sinon, 15 compterait deux fois avec 3 et 5."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nprint(somme_multiples(10, [3, 5]))\nprint(somme_multiples(20, [3, 5]))\nprint(somme_multiples(1, [3, 5]))\n",
      "expected": "23\n78\n0\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/sum-of-multiples",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; limites 10 et 20 et cas sans multiple du test amont, vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "loop-boundary",
      "explanations": {
        "trace": "Sous 10, les multiples de 3 sont 3, 6 et 9 et celui de 5 est 5 : la somme vaut 23.",
        "boundary": "Une limite égale au plus petit diviseur ne contient aucun multiple : la somme vaut 0.",
        "application": "Un calendrier liste les échéances situées à chaque multiple d’un pas."
      },
      "application": {
        "topic": "calcul",
        "title": "Échéances mensuelles",
        "description": "Lister les échéances d’un prêt jusqu’à une limite, par pas fixe.",
        "source": "def echeances(limite, pas):\n    return list(range(pas, limite, pas))\n\nprint(echeances(12, 4))\nprint(echeances(3, 5))\n",
        "expected": "[4, 8]\n[]\n"
      },
      "lesson": {
        "summary": "Une boucle bornée parcourt les entiers sous une limite. La fonction any teste plusieurs diviseurs sans additionner deux fois les multiples communs.",
        "steps": [
          "Initialise un total à zéro.",
          "Parcours les entiers de 1 à limite - 1.",
          "Ajoute le nombre dès qu’un diviseur le partage sans reste."
        ],
        "code": "def total_multiples(limite, a, b):\n    total = 0\n    for n in range(1, limite):\n        if n % a == 0 or n % b == 0:\n            total += n\n    return total\n\nprint(total_multiples(10, 3, 5))\nprint(total_multiples(1, 3, 5))\n",
        "expected": "23\n0\n",
        "pitfall": "Additionner les multiples de chaque diviseur séparément compte deux fois les communs (15 pour 3 et 5). range(1, limite) exclut la limite elle-même."
      }
    }
  },
  {
    "version": 1,
    "id": "python-matching-brackets",
    "language": "python",
    "title": "Crochets équilibrés",
    "concept": "Pile et correspondances",
    "mission": "Écris crochets_valides(texte) qui renvoie True si chaque ouverture ( [ { est fermée par le bon symbole, dans le bon ordre, et False sinon. Les autres caractères sont ignorés. Quatre textes sont testés, dont une fermeture orpheline.",
    "starter": "def crochets_valides(texte):\n    pass\n",
    "hints": [
      "Ajoute chaque ouverture à une liste. À chaque fermeture, compare avec la dernière case de la liste, puis retire cette case.",
      "Si la liste est vide au moment de fermer, ou s’il reste une ouverture à la fin, le texte n’est pas équilibré."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nfor texte in [\"\", \"([{}])\", \"([)]\", \")\"]:\n    print(repr(crochets_valides(texte)))\n",
      "expected": "True\nTrue\nFalse\nFalse\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/matching-brackets",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; texte vide, croisement d’ordres et fermeture orpheline du test amont, vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "string-traversal",
      "explanations": {
        "trace": "Pour ([)], la fermeture ) arrive alors que le sommet de la pile est [ : l’ordre est refusé.",
        "boundary": "Un texte vide est valide ; une fermeture sans ouverture préalable est invalide.",
        "application": "Un éditeur vérifie que les blocs d’un gabarit sont correctement imbriqués."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Contrôle d’un gabarit",
        "description": "Vérifier l’imbrication des blocs d’un modèle avant de l’utiliser.",
        "source": "def fermetures_valides(texte):\n    paires = {\"(\": \")\", \"[\": \"]\", \"{\": \"}\"}\n    pile = []\n    for caractere in texte:\n        if caractere in paires:\n            pile.append(paires[caractere])\n        elif caractere in paires.values():\n            if not pile or pile.pop() != caractere:\n                return False\n    return not pile\n\nprint(fermetures_valides(\"(a[b]{c})\"))\nprint(fermetures_valides(\"(a[b)]\"))\n",
        "expected": "True\nFalse\n"
      },
      "lesson": {
        "summary": "Une pile mémorise les ouvertures rencontrées. Chaque fermeture doit correspondre à la dernière ouverture, et la pile doit être vide à la fin.",
        "steps": [
          "Empile chaque caractère d’ouverture.",
          "À chaque fermeture, dépile et compare avec la paire attendue.",
          "Refuse une fermeture sur pile vide et exige une pile vide à la fin."
        ],
        "code": "def paire_valide(texte):\n    paires = {\")\": \"(\", \"]\": \"[\", \"}\": \"{\"}\n    pile = []\n    for c in texte:\n        if c in \"([{\":\n            pile.append(c)\n        elif c in paires:\n            if not pile or pile.pop() != paires[c]:\n                return False\n    return len(pile) == 0\n\nprint(paire_valide(\"{[()]}\"))\nprint(paire_valide(\"{[(])}\"))\n",
        "expected": "True\nFalse\n",
        "pitfall": "Compter les symboles sans pile accepte « (] » ou « )( ». Une pile dépilée au mauvais moment doit renvoyer False sans provoquer d’erreur."
      }
    }
  },
  {
    "version": 1,
    "id": "python-perfect-numbers",
    "language": "python",
    "title": "Nombres parfaits",
    "concept": "Diviseurs et classification",
    "mission": "Écris classer_nombre(n) qui renvoie « parfait » si la somme des diviseurs propres vaut n, « abondant » si elle la dépasse, « déficient » sinon. Un diviseur propre est strictement inférieur à n. Cinq entiers sont testés, dont 1 et un nombre premier.",
    "starter": "def classer_nombre(n):\n    pass\n",
    "hints": [
      "Les diviseurs propres vont de 1 à n - 1 ; n lui-même ne compte pas.",
      "Pour 6, la somme 1 + 2 + 3 vaut 6 : le nombre est parfait."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nfor nombre in [6, 28, 12, 7, 1]:\n    print(repr(classer_nombre(nombre)))\n",
      "expected": "'parfait'\n'parfait'\n'abondant'\n'déficient'\n'déficient'\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/perfect-numbers",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; 6, 28, 12, un premier et 1 du test amont, vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "arithmetic",
      "explanations": {
        "trace": "Pour 28, les diviseurs propres 1, 2, 4, 7 et 14 totalisent 28 : le nombre est parfait.",
        "boundary": "1 n’a aucun diviseur propre : la somme vaut 0, donc le nombre est déficient, pas parfait.",
        "application": "Un jeu compare la somme des bonus d’un objet à sa valeur de référence."
      },
      "application": {
        "topic": "calcul",
        "title": "Rang d’un objet",
        "description": "Comparer une somme de bonus à une valeur de référence.",
        "source": "def rang(points, bonus):\n    total = sum(bonus)\n    if total == points:\n        return \"équilibré\"\n    return \"favorisé\" if total > points else \"pénalisé\"\n\nprint(rang(10, [3, 7]))\nprint(rang(10, [3, 8]))\nprint(rang(10, [1, 2]))\n",
        "expected": "équilibré\nfavorisé\npénalisé\n"
      },
      "lesson": {
        "summary": "Un diviseur propre de n divise n sans reste et reste strictement inférieur à n. La somme de ces diviseurs se compare ensuite à n pour classer le nombre.",
        "steps": [
          "Parcours les entiers de 1 à n - 1.",
          "Additionne ceux qui divisent n sans reste.",
          "Compare la somme à n : égale, supérieure ou inférieure."
        ],
        "code": "def somme_diviseurs(n):\n    total = 0\n    for d in range(1, n):\n        if n % d == 0:\n            total += d\n    return total\n\nprint(somme_diviseurs(6))\nprint(somme_diviseurs(8))\n",
        "expected": "6\n7\n",
        "pitfall": "Inclure n dans les diviseurs rend tous les entiers au moins abondants. Oublier 1 fausse la somme dès 6."
      }
    }
  },
  {
    "version": 1,
    "id": "python-armstrong",
    "language": "python",
    "title": "Nombres d’Armstrong",
    "concept": "Chiffres et puissance",
    "mission": "Écris est_armstrong(n) qui renvoie True si n égale la somme de ses chiffres élevés à la puissance du nombre de chiffres, False sinon. Quatre entiers sont testés, dont un nombre à quatre chiffres et un presque-Armstrong.",
    "starter": "def est_armstrong(n):\n    pass\n",
    "hints": [
      "Compte les chiffres de n pour connaître la puissance commune à appliquer.",
      "Convertis le nombre en texte : chaque case contient un chiffre, à remettre en nombre avant de calculer."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nfor n in [9, 153, 154, 9474]:\n    print(repr(est_armstrong(n)))\n",
      "expected": "True\nTrue\nFalse\nTrue\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/armstrong-numbers",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; 9, 153, 154 et 9474 du test amont, vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "loop-boundary",
      "explanations": {
        "trace": "153 a trois chiffres : 1³ + 5³ + 3³ = 1 + 125 + 27 = 153, le nombre est d’Armstrong.",
        "boundary": "10 a deux chiffres : 1² + 0² = 1, très loin de 10. Un nombre à un chiffre est toujours égal à lui-même.",
        "application": "Un contrôle de billet compare un code à la somme de ses chiffres élevés à leur longueur."
      },
      "application": {
        "topic": "calcul",
        "title": "Vérifier un code de billet",
        "description": "Contrôler qu’un code à trois chiffres égale la somme des cubes de ses chiffres.",
        "source": "def billet_valide(code):\n    return code == sum(int(c) ** 3 for c in str(code))\n\nprint(billet_valide(370))\nprint(billet_valide(372))\n",
        "expected": "True\nFalse\n"
      },
      "lesson": {
        "summary": "Chaque chiffre de n est élevé à la puissance du nombre total de chiffres, puis les résultats s’additionnent. Le nombre est d’Armstrong quand cette somme égale n.",
        "steps": [
          "Convertis n en texte pour connaître ses chiffres et leur nombre.",
          "Élève chaque chiffre à la puissance de la longueur.",
          "Compare la somme obtenue à n."
        ],
        "code": "def est_armstrong(n):\n    chiffres = str(n)\n    puissance = len(chiffres)\n    return n == sum(int(c) ** puissance for c in chiffres)\n\nprint(est_armstrong(153))\nprint(est_armstrong(154))\n",
        "expected": "True\nFalse\n",
        "pitfall": "Une puissance fixe au carré rate 153 ; oublier de compter les chiffres, ou réutiliser une somme sans la remettre à zéro, fausse le résultat."
      }
    }
  },
  {
    "version": 1,
    "id": "python-hamming",
    "language": "python",
    "title": "Distance de Hamming",
    "concept": "Comparer position par position",
    "mission": "Écris distance(a, b) qui compte les positions où deux chaînes de même longueur portent des caractères différents. Quatre paires sont testées, dont deux chaînes vides et une paire identique.",
    "starter": "def distance(a, b):\n    pass\n",
    "hints": [
      "Parcours les deux chaînes avec le même indice et compare les caractères.",
      "Seules les différences augmentent le compteur : deux chaînes identiques donnent zéro."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nfor paire in [(\"GAGCCTACTAACGGGAT\", \"CATCGTAATGACGGCCT\"), (\"\", \"\"), (\"A\", \"A\"), (\"GGACGGATTCTG\", \"AGGACGGATTCT\")]:\n    print(distance(*paire))\n",
      "expected": "7\n0\n0\n9\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/hamming",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; brins du test amont avec deux chaînes vides et une paire identique, vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "string-traversal",
      "explanations": {
        "trace": "GAGCCTACTAACGGGAT et CATCGTAATGACGGCCT diffèrent à sept positions sur seize.",
        "boundary": "Deux chaînes vides n’ont aucune position : la distance vaut 0, pas une erreur.",
        "application": "Deux numéros de série de même longueur se comparent caractère par caractère."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Comparer deux numéros de série",
        "description": "Compter les caractères à corriger entre deux numéros de série de même longueur.",
        "source": "def ecarts(a, b):\n    return sum(1 for x, y in zip(a, b) if x != y)\n\nprint(ecarts(\"A1B2\", \"A1C2\"))\nprint(ecarts(\"XY\", \"XY\"))\n",
        "expected": "1\n0\n"
      },
      "lesson": {
        "summary": "Deux chaînes de même longueur se parcourent avec un indice commun. Chaque position différente ajoute un au compteur, les positions identiques ne changent rien.",
        "steps": [
          "Initialise un compteur à zéro.",
          "Parcours les indices communs aux deux chaînes.",
          "Ajoute un quand les caractères de la même position diffèrent."
        ],
        "code": "def distance(a, b):\n    ecarts = 0\n    for i in range(len(a)):\n        if a[i] != b[i]:\n            ecarts += 1\n    return ecarts\n\nprint(distance(\"GAT\", \"GCT\"))\nprint(distance(\"AA\", \"AA\"))\n",
        "expected": "1\n0\n",
        "pitfall": "zip s’arrête à la chaîne la plus courte : deux longueurs différentes demanderaient une décision explicite. Comparer des ensembles ignore l’ordre et ne compte pas les positions."
      }
    }
  },
  {
    "version": 1,
    "id": "python-difference-of-squares",
    "language": "python",
    "title": "Écart des carrés",
    "concept": "Deux formules à combiner",
    "mission": "Écris carre_somme(n), somme_carres(n) et difference(n) : le carré de la somme des entiers de 1 à n, la somme de leurs carrés, puis l’écart entre les deux. Trois cas sont testés, dont n = 1.",
    "starter": "def carre_somme(n):\n    pass\n\ndef somme_carres(n):\n    pass\n\ndef difference(n):\n    pass\n",
    "hints": [
      "La somme des entiers de 1 à n vaut n × (n + 1) / 2 ; élève-la au carré.",
      "La somme des carrés vaut n × (n + 1) × (2n + 1) / 6 ; difference réutilise les deux fonctions."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nprint(carre_somme(5))\nprint(somme_carres(5))\nprint(difference(10))\n",
      "expected": "225\n55\n2640\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/difference-of-squares",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; sommes pour n = 5 et écart pour n = 10 du test amont, vérifiés par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "arithmetic",
      "explanations": {
        "trace": "Pour n = 10, la somme vaut 55, son carré 3025, la somme des carrés 385 : l’écart est 2640.",
        "boundary": "Pour n = 1, 1² − 1 = 0 : les deux formules coïncident et l’écart est nul.",
        "application": "Deux budgets cumulés comparés sur une même durée révèlent un écart de calcul."
      },
      "application": {
        "topic": "calcul",
        "title": "Écart de deux budgets",
        "description": "Comparer un budget cumulé au carré et la somme de ses carrés pour plusieurs durées.",
        "source": "def budget(jours):\n    total = jours * (jours + 1) // 2\n    return total * total - jours * (jours + 1) * (2 * jours + 1) // 6\n\nprint(budget(4))\nprint(budget(1))\n",
        "expected": "70\n0\n"
      },
      "lesson": {
        "summary": "Deux formules fermées résument les entiers de 1 à n : la somme n(n + 1)/2 et la somme des carrés n(n + 1)(2n + 1)/6. Leur différence mesure l’écart demandé.",
        "steps": [
          "Calcule la somme des entiers de 1 à n.",
          "Élève cette somme au carré pour carre_somme.",
          "Soustrais la somme des carrés individuels dans difference."
        ],
        "code": "def somme(n):\n    return n * (n + 1) // 2\n\ndef carre_somme(n):\n    return somme(n) ** 2\n\ndef somme_carres(n):\n    return n * (n + 1) * (2 * n + 1) // 6\n\ndef difference(n):\n    return carre_somme(n) - somme_carres(n)\n\nprint(difference(10))\nprint(difference(1))\n",
        "expected": "2640\n0\n",
        "pitfall": "Le carré de la somme, 55² = 3025, n’est pas la somme des carrés, 1 + 4 + … + 100 = 385. La division // conserve des entiers exacts."
      }
    }
  },
  {
    "version": 1,
    "id": "python-anagram",
    "language": "python",
    "title": "Anagrammes filtrées",
    "concept": "Filtrer une liste par lettres",
    "mission": "Écris anagrammes(mot, candidats) qui renvoie les candidats composés exactement des mêmes lettres que le mot, sans tenir compte des majuscules et sans renvoyer le mot lui-même, dans l’ordre d’origine. Trois listes sont testées, dont une sans aucun anagramme.",
    "starter": "def anagrammes(mot, candidats):\n    pass\n",
    "hints": [
      "Trie les lettres en minuscules : deux anagrammes ont la même chaîne triée.",
      "Compare les quantités de lettres, pas seulement leur présence : un candidat identique au mot est écarté."
    ],
    "check": {
      "kind": "python-output",
      "suffix": "\nprint(anagrammes(\"listen\", [\"enlists\", \"google\", \"inlets\", \"banana\"]))\nprint(anagrammes(\"master\", [\"stream\", \"pigeon\", \"maters\"]))\nprint(anagrammes(\"diaper\", [\"hello\", \"world\"]))\n",
      "expected": "['inlets']\n['stream', 'maters']\n[]\n"
    },
    "source": {
      "repository": "https://github.com/exercism/python",
      "commit": "479f11b44b02337b0413e805b948491c2179615a",
      "path": "exercises/practice/anagram",
      "license": "MIT",
      "notice": "exercise-notices/exercism-MIT.txt",
      "adaptation": "Consignes françaises originales ; listes avec un seul, deux ou aucun anagramme du test amont, vérifiées par la sortie console dans le navigateur."
    },
    "learning": {
      "concept": "array-traversal",
      "explanations": {
        "trace": "listen et inlets partagent les lettres e, i, l, n, s et t ; enlists a une lettre supplémentaire.",
        "boundary": "Un candidat identique au mot est écarté : rechercher listen ne renvoie pas listen.",
        "application": "Un annuaire regroupe les variantes d’un pseudonyme composées des mêmes lettres."
      },
      "application": {
        "topic": "diagnostics",
        "title": "Variantes d’un pseudonyme",
        "description": "Retrouver les noms qui réutilisent exactement les lettres d’un pseudonyme.",
        "source": "def variantes(noms):\n    return [n for n in noms if n.lower() != \"marie\" and sorted(n.lower()) == sorted(\"marie\")]\n\nprint(variantes([\"maire\", \"Marie\", \"image\", \"ramie\"]))\n",
        "expected": "['maire', 'ramie']\n"
      },
      "lesson": {
        "summary": "Deux anagrammes ont la même chaîne de lettres triées. Filtrer une liste revient à normaliser chaque candidat puis à comparer, en conservant l’ordre d’origine.",
        "steps": [
          "Trie les lettres du mot en minuscules pour former la cible.",
          "Parcours les candidats et trie leurs lettres de la même façon.",
          "Garde les candidats égaux à la cible, sauf le mot lui-même."
        ],
        "code": "def anagrammes(mot, candidats):\n    cible = sorted(mot.lower())\n    return [c for c in candidats if c.lower() != mot.lower() and sorted(c.lower()) == cible]\n\nprint(anagrammes(\"listen\", [\"enlists\", \"inlets\", \"silent\"]))\nprint(anagrammes(\"listen\", [\"listen\", \"enlists\"]))\n",
        "expected": "['inlets', 'silent']\n[]\n",
        "pitfall": "Comparer des ensembles de lettres perd les répétitions : aab et abb partagent le même ensemble sans être anagrammes. Trier la chaîne conserve les quantités."
      }
    }
  }
]);
