// Editorial chapter index: references, not copied textbook content.
import {trainingLessons} from "../fondations/training.mjs";
import {courseSources} from "./course-sources.mjs";
const chapters=[
  {
    "id": "c-base",
    "source": "wikilivres-c",
    "language": "c",
    "title": "Bases du langage",
    "url": "https://fr.wikibooks.org/wiki/Programmation_C/Bases_du_langage",
    "focus": "Structure de main, déclarations, commentaires et affichage."
  },
  {
    "id": "c-types",
    "source": "wikilivres-c",
    "language": "c",
    "title": "Types de base",
    "url": "https://fr.wikibooks.org/wiki/Programmation_C/Types_de_base",
    "focus": "Entiers, types et stockage des valeurs."
  },
  {
    "id": "c-ops",
    "source": "wikilivres-c",
    "language": "c",
    "title": "Opérateurs",
    "url": "https://fr.wikibooks.org/wiki/Programmation_C/Op%C3%A9rateurs",
    "focus": "Calculs, affectations, comparaisons et reste de division."
  },
  {
    "id": "c-tests",
    "source": "wikilivres-c",
    "language": "c",
    "title": "Structures de contrôle — tests",
    "url": "https://fr.wikibooks.org/wiki/Programmation_C/Tests",
    "focus": "Conditions et branches."
  },
  {
    "id": "c-loops",
    "source": "wikilivres-c",
    "language": "c",
    "title": "Structures de contrôle — itérations",
    "url": "https://fr.wikibooks.org/wiki/Programmation_C/It%C3%A9rations",
    "focus": "Boucles for et while ; attention aux déclarations C99 dans les exemples."
  },
  {
    "id": "c-functions",
    "source": "wikilivres-c",
    "language": "c",
    "title": "Fonctions et procédures",
    "url": "https://fr.wikibooks.org/wiki/Programmation_C/Fonctions_et_proc%C3%A9dures",
    "focus": "Paramètres, appel et valeur retournée."
  },
  {
    "id": "c-arrays",
    "source": "wikilivres-c",
    "language": "c",
    "title": "Tableaux",
    "url": "https://fr.wikibooks.org/wiki/Programmation_C/Tableaux",
    "focus": "Indices, dimensions et parcours."
  },
  {
    "id": "c-io",
    "source": "wikilivres-c",
    "language": "c",
    "title": "Entrées/sorties",
    "url": "https://fr.wikibooks.org/wiki/Programmation_C/Entr%C3%A9es/sorties",
    "focus": "Affichage formaté et communication avec le terminal."
  },
  {
    "id": "py-vars",
    "source": "paris-python",
    "language": "python",
    "title": "Chapitre 2 — Variables",
    "url": "https://python.sdv.u-paris.fr/02_variables/",
    "focus": "Types, valeurs et calculs."
  },
  {
    "id": "py-lists",
    "source": "paris-python",
    "language": "python",
    "title": "Chapitre 4 — Listes",
    "url": "https://python.sdv.u-paris.fr/04_listes/",
    "focus": "Collections et indices."
  },
  {
    "id": "py-loops",
    "source": "paris-python",
    "language": "python",
    "title": "Chapitre 5 — Boucles et comparaisons",
    "url": "https://python.sdv.u-paris.fr/05_boucles_comparaisons/",
    "focus": "Parcours d'une liste et répétition."
  },
  {
    "id": "py-tests",
    "source": "paris-python",
    "language": "python",
    "title": "Chapitre 6 — Tests",
    "url": "https://python.sdv.u-paris.fr/06_tests/",
    "focus": "Comparaisons, conditions et booléens."
  },
  {
    "id": "py-functions",
    "source": "paris-python",
    "language": "python",
    "title": "Chapitre 10 — Fonctions",
    "url": "https://python.sdv.u-paris.fr/10_fonctions/",
    "focus": "Paramètres, résultats et réutilisation."
  },
  {
    "id": "js-structure",
    "source": "eloquent-js",
    "language": "js",
    "title": "Chapitre 2 — Program Structure",
    "url": "https://eloquentjavascript.net/02_program_structure.html",
    "focus": "Conditions et déroulement du programme."
  },
  {
    "id": "js-functions",
    "source": "eloquent-js",
    "language": "js",
    "title": "Chapitre 3 — Functions",
    "url": "https://eloquentjavascript.net/03_functions.html",
    "focus": "Définir et appeler une fonction."
  },
  {
    "id": "js-data",
    "source": "eloquent-js",
    "language": "js",
    "title": "Chapitre 4 — Data Structures",
    "url": "https://eloquentjavascript.net/04_data.html",
    "focus": "Tableaux et parcours des données."
  },
  {
    "id": "sql-dml",
    "source": "bccampus-sql",
    "language": "sql",
    "title": "Chapitre 16 — SQL Data Manipulation Language",
    "url": "https://opentextbc.ca/dbdesign01/chapter/chapter-sql-dml/",
    "focus": "SELECT, WHERE, ORDER BY et fonctions d'agrégation. Adapter le dialecte à SQLite."
  },
  {
    "id": "html-core",
    "source": "mdn-curriculum",
    "language": "web",
    "title": "Semantic HTML",
    "url": "https://developer.mozilla.org/en-US/curriculum/core/semantic-html/",
    "focus": "Structure et sémantique d'une page."
  },
  {
    "id": "css-core",
    "source": "mdn-curriculum",
    "language": "web",
    "title": "CSS fundamentals",
    "url": "https://developer.mozilla.org/en-US/curriculum/core/css-fundamentals/",
    "focus": "Styles, sélecteurs et présentation."
  },
  {
    "id": "css-layout",
    "source": "mdn-curriculum",
    "language": "web",
    "title": "CSS layout",
    "url": "https://developer.mozilla.org/en-US/curriculum/core/css-layout/",
    "focus": "Disposition, grilles et interfaces adaptatives."
  }
];
chapters.push({id:"c-strings",source:"wikilivres-c",language:"c",title:"Chaînes de caractères",url:"https://fr.wikibooks.org/wiki/Programmation_C/Cha%C3%AEnes_de_caract%C3%A8res",focus:"Tableaux de char, terminateur nul et précautions sur les tailles ; exemples DEV/LAB bornés."});
chapters.push({id:"c-pointers",source:"wikilivres-c",language:"c",title:"Pointeurs",url:"https://fr.wikibooks.org/wiki/Programmation_C/Pointeurs",focus:"Adresse, déréférencement et modification ; le compilateur DEV/LAB ne couvre pas toutes les formes du C."},{id:"c-structs",source:"wikilivres-c",language:"c",title:"Types avancés — structures",url:"https://fr.wikibooks.org/wiki/Programmation_C/Types_avanc%C3%A9s",focus:"Déclaration de struct, champs et pointeurs vers structures."});
const assignments={
  "f01": [
    "c-base",
    "c-io"
  ],
  "f02": [
    "c-io"
  ],
  "f03": [
    "c-types",
    "c-base"
  ],
  "f04": [
    "c-base"
  ],
  "f05": [
    "c-ops"
  ],
  "f06": [
    "c-ops"
  ],
  "f07": [
    "c-ops"
  ],
  "f08": [
    "c-ops"
  ],
  "f09": [
    "c-ops"
  ],
  "f10": [
    "c-tests"
  ],
  "f11": [
    "c-tests"
  ],
  "f12": [
    "c-tests",
    "c-ops"
  ],
  "f13": [
    "c-tests",
    "c-ops"
  ],
  "f14": [
    "c-loops"
  ],
  "f15": [
    "c-loops"
  ],
  "f16": [
    "c-functions"
  ],
  "f17": [
    "c-ops"
  ],
  "f18": [
    "c-tests",
    "c-ops"
  ],
  "c-hello": [
    "c-base",
    "c-io"
  ],
  "c-functions": [
    "c-functions"
  ],
  "c-budget": [
    "c-tests",
    "c-ops"
  ],
  "c-arrays": [
    "c-arrays",
    "c-loops"
  ],
  "js-first": [
    "js-functions"
  ],
  "js-access": [
    "js-structure"
  ],
  "js-cart": [
    "js-data",
    "js-structure"
  ],
  "js-scores": [
    "js-structure",
    "js-functions"
  ],
  "js-two-fer": [
    "js-functions"
  ],
  "js-reverse-string": [
    "js-data",
    "js-functions"
  ],
  "web-hero": [
    "html-core",
    "css-core"
  ],
  "web-cards": [
    "css-layout",
    "css-core"
  ],
  "web-profile": [
    "html-core",
    "css-core"
  ],
  "web-dashboard": [
    "css-layout",
    "html-core"
  ],
  "python-leap": [
    "py-tests",
    "py-vars"
  ],
  "python-two-fer": [
    "py-functions"
  ],
  "python-hello": [
    "py-functions"
  ],
  "python-stock": [
    "py-lists",
    "py-loops",
    "py-tests"
  ],
  "python-total": [
    "py-functions",
    "py-vars"
  ],
  "python-raindrops": [
    "py-functions",
    "py-tests"
  ],
  "python-collatz": [
    "py-tests",
    "py-loops"
  ],
  "python-isogram": [
    "py-lists",
    "py-loops",
    "py-tests"
  ],
  "python-pangram": [
    "py-lists",
    "py-loops"
  ],
  "python-rna-transcription": [
    "py-lists",
    "py-loops"
  ],
  "python-acronym": [
    "py-lists",
    "py-loops",
    "py-tests"
  ],
  "python-bob": [
    "py-functions",
    "py-tests"
  ],
  "python-triangle": [
    "py-tests",
    "py-vars"
  ],
  "python-sum-of-multiples": [
    "py-loops",
    "py-tests"
  ],
  "python-matching-brackets": [
    "py-lists",
    "py-loops"
  ],
  "python-perfect-numbers": [
    "py-loops",
    "py-tests"
  ],
  "python-armstrong": [
    "py-loops",
    "py-tests"
  ],
  "python-hamming": [
    "py-lists",
    "py-loops"
  ],
  "python-difference-of-squares": [
    "py-functions",
    "py-tests"
  ],
  "python-anagram": [
    "py-lists",
    "py-loops"
  ],
  "js-leap": [
    "js-functions"
  ],
  "js-rain-drops": [
    "js-data",
    "js-functions"
  ],
  "js-high-scores": [
    "js-data",
    "js-functions"
  ],
  "js-darts": [
    "js-structure",
    "js-functions"
  ],
  "js-hamming": [
    "js-data",
    "js-functions"
  ],
  "js-diff-squares": [
    "js-functions"
  ],
  "js-resistor-color": [
    "js-data",
    "js-functions"
  ],
  "js-resistor-color-duo": [
    "js-data",
    "js-functions"
  ],
  "js-pangram": [
    "js-data",
    "js-functions"
  ],
  "js-collatz": [
    "js-functions",
    "js-data"
  ],
  "sql-max": [
    "sql-dml"
  ],
  "sql-range": [
    "sql-dml"
  ],
  "sql-average": [
    "sql-dml"
  ],
  "sql-count-low": [
    "sql-dml"
  ],
  "sql-like": [
    "sql-dml"
  ],
  "sql-in": [
    "sql-dml"
  ],
  "sql-stock": [
    "sql-dml"
  ],
  "sql-total": [
    "sql-dml"
  ],
  "sql-top": [
    "sql-dml"
  ],
  "sql-min": [
    "sql-dml"
  ],
  "sql-out-of-stock": [
    "sql-dml"
  ],
  "sql-between": [
    "sql-dml"
  ],
  "sql-case": [
    "sql-dml"
  ]
};
for(const l of trainingLessons)assignments[l.id]=[...(l.readings||assignments[l.parent])];
const sources=new Map(courseSources().map(s=>[s.id,s])),byId=new Map(chapters.map(c=>[c.id,c]));
export function courseChapters(){return chapters.map(c=>({...c}));}
export function readingFor(id){
 if(!Object.hasOwn(assignments,id))return [];
 return assignments[id].map(key=>{const c=byId.get(key),s=sources.get(c.source);return {...c,author:s.author,book:s.title,pdf:s.pdf,license:s.license,policy:s.policy};});
}
export function mountReading(root,id){
 const readings=readingFor(id);if(!root||!readings.length)return;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 const details=el("details");details.className="course-reading";details.append(el("summary","Approfondir avec un vrai cours"),el("p","Lecture facultative : le cours original peut utiliser une autre version du langage. Les exercices DEV/LAB restent indépendants."));
 const list=el("ul");for(const r of readings){const li=el("li"),link=el("a",r.title);link.href=r.url;link.target="_blank";link.rel="noopener noreferrer";li.append(link,el("p",r.focus),el("small",r.author+" · "+r.book));list.append(li);}details.append(list);root.append(details);
}
