import {applicationFor} from "./application-graph.mjs";
import {activity,activities} from "./orchestrator.mjs";
const foundationTopics={"f01":"diagnostics","f02":"diagnostics","f03":"stock","f04":"diagnostics","f05":"calcul","f06":"calcul","f07":"calcul","f08":"stock","f09":"calcul","f10":"stock","f11":"stock","f12":"decision","f13":"decision","f14":"stock","f15":"decision","f16":"calcul","f17":"calcul","f18":"calcul"};
const additional=[{
  "id": "python-leap",
  "language": "python",
  "topic": "decision",
  "title": "Calendrier de réservation",
  "description": "Déterminer combien de jours comporte février pour une année donnée.",
  "source": "def jours_fevrier(annee):\n    bissextile = annee % 400 == 0 or (annee % 4 == 0 and annee % 100 != 0)\n    return 29 if bissextile else 28\n\nprint(jours_fevrier(2000))\nprint(jours_fevrier(1900))\n",
  "expected": "29\n28\n"
},{
  "id": "python-two-fer",
  "language": "python",
  "topic": "diagnostics",
  "title": "Message de bienvenue",
  "description": "Personnaliser un message, y compris lorsque le prénom est inconnu.",
  "source": "def bienvenue(nom='visiteur'):\n    return f'Bonjour {nom} !'\n\nprint(bienvenue())\nprint(bienvenue('Alice'))\n",
  "expected": "Bonjour visiteur !\nBonjour Alice !\n"
},
  {
    "id": "c-hello",
    "language": "c",
    "topic": "diagnostics",
    "title": "Journal d’un service",
    "description": "Afficher un message de démarrage avant de lancer un traitement.",
    "source": "#include <stdio.h>\nint main(void) {\n    puts(\"Service pret\");\n    return 0;\n}\n",
    "expected": "Service pret\n"
  },
  {
    "id": "c-functions",
    "language": "c",
    "topic": "calcul",
    "title": "Facturation en centimes",
    "description": "Réutiliser une fonction de calcul pour plusieurs quantités.",
    "source": "#include <stdio.h>\nint ligne(int prix, int nombre) { return prix * nombre; }\nint main(void) {\n    printf(\"%d\\n\", ligne(250, 3));\n    return 0;\n}\n",
    "expected": "750\n"
  },
  {
    "id": "c-budget",
    "language": "c",
    "topic": "stock",
    "title": "Autorisation de commande",
    "description": "Vérifier ensemble le budget et la disponibilité d’un article.",
    "source": "#include <stdio.h>\nint main(void) {\n    int budget = 1000, prix = 750, stock = 2;\n    puts(budget >= prix && stock > 0 ? \"Commande possible\" : \"Commande impossible\");\n    return 0;\n}\n",
    "expected": "Commande possible\n"
  },
  {
    "id": "c-arrays",
    "language": "c",
    "topic": "stock",
    "title": "Inventaire total",
    "description": "Additionner les quantités d’un inventaire.",
    "source": "#include <stdio.h>\nint main(void) {\n    int q[] = {12, 3, 0}, i, total = 0;\n    for (i = 0; i < 3; i++) total += q[i];\n    printf(\"%d\\n\", total);\n    return 0;\n}\n",
    "expected": "15\n"
  },
  {
    "id": "js-first",
    "language": "js",
    "topic": "calcul",
    "title": "Convertisseur de durées",
    "description": "Transformer des minutes en secondes avec une fonction réutilisable.",
    "source": "function secondes(minutes) { return minutes * 60; }\nconsole.log(secondes(5));\n",
    "expected": "300\n"
  },
  {
    "id": "js-access",
    "language": "js",
    "topic": "decision",
    "title": "Accès à une fonctionnalité",
    "description": "Illustrer une décision à partir d’une permission fictive, pas un vrai contrôle de sécurité.",
    "source": "function boutonActif(permission) { return permission === true; }\nconsole.log(boutonActif(false));\n",
    "expected": "false\n"
  },
  {
    "id": "js-cart",
    "language": "js",
    "topic": "calcul",
    "title": "Total d’une commande",
    "description": "Additionner les montants en centimes pour une caisse.",
    "source": "const prix = [250, 175, 300];\nlet total = 0;\nfor (const montant of prix) total += montant;\nconsole.log(total);\n",
    "expected": "725\n"
  },
  {
    "id": "js-scores",
    "language": "js",
    "topic": "decision",
    "title": "Priorité des tickets",
    "description": "Attribuer une priorité selon deux seuils.",
    "source": "function priorite(score) {\n  if (score >= 8) return 'urgente';\n  if (score >= 5) return 'normale';\n  return 'basse';\n}\nconsole.log(priorite(8));\n",
    "expected": "urgente\n"
  },
  {
    "id": "web-hero",
    "language": "web",
    "topic": "interface",
    "title": "Page d’accueil d’un atelier",
    "description": "Présenter clairement un service avec un titre et un texte.",
    "source": "<main>\n  <h1>Atelier de réparation</h1>\n  <p>Découvre nos services.</p>\n</main>"
  },
  {
    "id": "web-cards",
    "language": "web",
    "topic": "interface",
    "title": "Catalogue de produits",
    "description": "Afficher plusieurs produits avec une grille qui s’adapte à la largeur.",
    "source": "<style>\n.catalogue { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); }\n</style>\n<section class=\"catalogue\">\n  <article>Clavier</article>\n  <article>Souris</article>\n</section>"
  },
  {
    "id": "web-profile",
    "language": "web",
    "topic": "interface",
    "title": "Portfolio accessible",
    "description": "Relier une navigation à une section de la page.",
    "source": "<nav aria-label=\"Portfolio\"><a href=\"#projets\">Projets</a></nav>\n<section id=\"projets\"><h2>Mes réalisations</h2></section>"
  },
  {
    "id": "web-dashboard",
    "language": "web",
    "topic": "stock",
    "title": "Tableau de bord d’inventaire",
    "description": "Afficher une mesure d’inventaire fictive avec son libellé.",
    "source": "<section aria-labelledby=\"stock-title\">\n  <h2 id=\"stock-title\">Inventaire (exemple)</h2>\n  <p>Articles disponibles : <strong>15</strong></p>\n</section>"
  },
  {
    "id": "python-hello",
    "language": "python",
    "topic": "diagnostics",
    "title": "Message réutilisable",
    "description": "Produire un message à réutiliser dans un journal ou une interface.",
    "source": "def etat_service():\n    return 'Service pret'\n\nprint(etat_service())\n",
    "expected": "Service pret\n"
  },
  {
    "id": "python-stock",
    "language": "python",
    "topic": "stock",
    "title": "Alerte de réapprovisionnement",
    "description": "Filtrer les petites quantités dans une liste de stock.",
    "source": "for quantite in [12, 3, 0]:\n    if quantite < 5:\n        print(quantite)\n",
    "expected": "3\n0\n"
  },
  {
    "id": "python-total",
    "language": "python",
    "topic": "calcul",
    "title": "Montant d’une ligne de facture",
    "description": "Calculer une ligne en centimes sans utiliser de nombres décimaux.",
    "source": "def montant(prix_centimes, quantite):\n    return prix_centimes * quantite\n\nprint(montant(250, 3))\n",
    "expected": "750\n"
  },
  {
    "id": "sql-stock",
    "language": "sql",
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
  {
    "id": "sql-total",
    "language": "sql",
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
];
const langNames={c:"C",js:"JavaScript",web:"HTML/CSS",python:"Python",sql:"SQL"};
export const topicNames=Object.freeze({diagnostics:"Diagnostics et maintenance",calcul:"Calculs et facturation",stock:"Stocks et données",decision:"Décisions et automatisation",interface:"Interfaces web"});
const known=new Map(additional.map(e=>[e.id,e]));
export function application(id){
 if(!activity(id))return null;
 const example=known.get(id)||(()=>{const e=applicationFor(id);return e?{...e,language:"c",topic:foundationTopics[id]}:null;})();
 return example?JSON.parse(JSON.stringify({...example,concept:activity(id).concept})):null;
}
export function applicationList(){return activities().map(a=>application(a.id)).filter(Boolean);}
export function activityHref(id,from="campus"){
 if(!activity(id)||!["campus","subpage"].includes(from))return null;
 const prefix=from==="campus"?"":"../";
 if(/^f\d\d$/.test(id))return prefix+"fondations/index.html?lesson="+id+"#lesson-main";
 if(/^(python|sql)-/.test(id))return prefix+"labs/index.html?exercise="+id;
 return prefix+"index.html?project="+id+"#studio";
}
export function relatedApplications(id,limit=3){
 const a=application(id);if(!a||!Number.isInteger(limit)||limit<1)return [];
 const others=applicationList().filter(e=>e.id!==id&&(e.topic===a.topic||e.concept===a.concept));
 const score=e=>(e.topic===a.topic?4:0)+(e.concept===a.concept?2:0)+(e.language!==a.language?8:0);
 others.sort((x,y)=>score(y)-score(x)||x.id.localeCompare(y.id));
 const selected=[],languages=new Set();
 for(const e of others){if(e.language===a.language||languages.has(e.language))continue;selected.push(e);languages.add(e.language);if(selected.length>=limit)return selected;}
 for(const e of others){if(!selected.some(s=>s.id===e.id))selected.push(e);if(selected.length>=limit)break;}
 return selected;
}
export function mountApplication(root,id,from="campus"){
 if(!root)return;
 const a=application(id);root.replaceChildren();root.hidden=!a;if(!a)return;
 const node=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 root.classList.add("shared-application");
 root.append(node("h3","Dans la vraie vie : "+a.title),node("p",a.description));
 const details=node("details"),summary=node("summary","Voir un exemple "+langNames[a.language]),pre=node("pre");pre.append(node("code",a.source));details.append(summary,node("p","Exemple de référence distinct de ton programme. Il n’est pas exécuté ici."),pre);root.append(details);
 const related=relatedApplications(id);if(related.length){root.append(node("h4","Continuer avec une notion liée"));const list=node("ul");for(const e of related){const li=node("li"),link=node("a",langNames[e.language]+" · "+e.title);link.href=activityHref(e.id,from);li.append(link);list.append(li);}root.append(list);}
}
