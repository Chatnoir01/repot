const data=[
  {
    "id": "wikilivres-c",
    "languages": [
      "c"
    ],
    "title": "Programmation C — Wikilivres",
    "author": "Contributeurs de Wikilivres",
    "locale": "fr",
    "page": "https://commons.wikimedia.org/wiki/File:Programmation_C-fr.pdf",
    "pdf": "https://upload.wikimedia.org/wikipedia/commons/3/3e/Programmation_C-fr.pdf",
    "license": "GFDL 1.2+ dans le PDF ; CC BY-SA 4.0 sur Commons",
    "policy": "Vérifier la licence de la partie retenue ; adapter les exemples au C89/C90.",
    "topics": "Variables, expressions, conditions, boucles, tableaux, fonctions et pointeurs.",
    "status": "pdf-viewed"
  },
  {
    "id": "paris-python",
    "languages": [
      "python"
    ],
    "title": "Cours de Python — Université Paris Cité",
    "author": "Patrick Fuchs et Pierre Poulain",
    "locale": "fr",
    "page": "https://python.sdv.u-paris.fr/",
    "pdf": "https://python.sdv.u-paris.fr/cours-python.pdf",
    "license": "CC BY-SA 3.0 FR (notice PDF indexée)",
    "policy": "Attribution et partage à l’identique ; contrôler la version téléchargée.",
    "topics": "Types, listes, boucles, conditions, fonctions, chaînes et modules.",
    "status": "publisher-link"
  },
  {
    "id": "eloquent-js",
    "languages": [
      "js"
    ],
    "title": "Eloquent JavaScript, 4e édition (2024)",
    "author": "Marijn Haverbeke",
    "locale": "en",
    "page": "https://eloquentjavascript.net/",
    "pdf": "https://eloquentjavascript.net/Eloquent_JavaScript_small.pdf",
    "license": "Texte CC BY-NC 3.0 ; code MIT",
    "policy": "Texte en consultation seulement pour un futur produit commercial ; code sous MIT avec notice.",
    "topics": "Types, conditions, fonctions, tableaux et erreurs.",
    "status": "pdf-viewed"
  },
  {
    "id": "mdn-curriculum",
    "languages": [
      "js",
      "web"
    ],
    "title": "MDN Curriculum — développement web",
    "author": "Mozilla et contributeurs MDN",
    "locale": "en",
    "page": "https://developer.mozilla.org/en-US/curriculum/resources-for-educators/",
    "pdf": "https://github.com/mdn/curriculum/releases/latest/download/MDN-Curriculum.pdf",
    "license": "CC BY-SA 2.5 sauf indication contraire",
    "policy": "Attribution et partage à l’identique ; vérifier les exceptions.",
    "topics": "HTML sémantique, CSS, JavaScript, accessibilité et Git. Plan de cours, pas manuel complet.",
    "status": "publisher-link"
  },
  {
    "id": "bccampus-sql",
    "languages": [
      "sql"
    ],
    "title": "Database Design — 2nd Edition",
    "author": "Adrienne Watt et Nelson Eng / BCcampus",
    "locale": "en",
    "page": "https://opentextbc.ca/dbdesign01/",
    "pdf": "https://opentextbc.ca/dbdesign01/open/download?type=pdf",
    "license": "CC BY 4.0 sauf indication contraire",
    "policy": "Attribuer les auteurs et la B.C. Open Collection ; vérifier les exceptions par section.",
    "topics": "Chapitres 15–16 : SQL ; annexe C : laboratoire SQL.",
    "status": "pdf-viewed"
  },
  {
    "id": "rigaux-sql",
    "languages": [
      "sql"
    ],
    "title": "Cours de bases de données — modèles et langages",
    "author": "Philippe Rigaux",
    "locale": "fr",
    "page": "https://rigaux.github.io/sql/intro.html",
    "pdf": "https://rigaux.github.io/sql/files/cbd-sql.pdf",
    "license": "CC BY-NC-SA 4.0",
    "policy": "Consultation ; pas d’adaptation dans un service commercial sans autorisation.",
    "topics": "Modèle relationnel, requêtes, agrégats, conception et transactions.",
    "status": "publisher-link"
  }
];
export function courseSources(language=""){return data.filter(s=>!language||s.languages.includes(language)).map(s=>({...s,languages:[...s.languages]}));}
