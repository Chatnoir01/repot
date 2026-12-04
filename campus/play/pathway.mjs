import {directory,languages} from "../essentiel/directory.mjs";
import {activityState,stateLabel,activity} from "../learning-engine/orchestrator.mjs";
import {missions} from "./game.mjs";
import {practiceVariants} from "./adaptive-tutor.mjs";
import {adventureById} from "./adventure-catalog.mjs";
import {activityHref} from "../learning-engine/universal-applications.mjs";
import {objectiveFor} from "./mission-objectives.mjs";
const rows=directory(),byId=new Map(rows.map(r=>[r.id,r])),quizIds=new Set(missions.map(q=>q.id));
const routes={
 "c": [
  [
   "first",
   "Premiers pas",
   [
    "f01",
    "f02",
    "f03",
    "f04",
    "c-hello"
   ]
  ],
  [
   "calc",
   "Calculer et mémoriser",
   [
    "f05",
    "f06",
    "f07",
    "f08",
    "f09"
   ]
  ],
  [
   "logic",
   "Prendre des décisions",
   [
    "f10",
    "f11",
    "f12",
    "f13"
   ]
  ],
  [
   "repeat",
   "Répéter et raisonner",
   [
    "f14",
    "f15"
   ]
  ],
  [
   "functions",
   "Construire des fonctions",
   [
    "f16",
    "f17",
    "f18",
    "c-functions",
    "c-budget"
   ]
  ],
  [
   "training",
   "Résoudre des problèmes",
   [
    "f19",
    "f20",
    "f21",
    "f22",
    "f23",
    "f24"
   ]
  ],
  [
   "collections",
   "Tableaux et chaînes",
   [
    "f25",
    "f26",
    "f27",
    "f28",
    "f29",
    "c-arrays"
   ]
  ],
  [
   "memory",
   "Composition et mémoire",
   [
    "f30",
    "f31",
    "f32",
    "f33"
   ]
  ],
  [
   "stock",
   "Projet final · gestion de stock",
   [
    "f35",
    "f36",
    "f37",
    "f38",
    "f39"
   ]
  ]
 ],
 "python": [
  [
   "functions",
   "Premières fonctions",
   [
    "python-hello",
    "python-total",
    "python-two-fer"
   ]
  ],
  [
   "logic",
   "Données et décisions",
   [
    "python-stock",
    "python-leap"
   ]
  ]
 ],
 "js": [
  [
   "functions",
   "Fonctions et décisions",
   [
    "js-first",
    "js-access"
   ]
  ],
  [
   "data",
   "Données et classement",
   [
    "js-cart",
    "js-scores"
   ]
  ]
 ],
 "sql": [
  [
   "queries",
   "Interroger les données",
   [
    "sql-stock",
    "sql-total"
   ]
  ]
 ],
 "web": [
  [
   "structure",
   "Structure et présentation",
   [
    "web-hero",
    "web-cards"
   ]
  ],
  [
   "project",
   "Navigation et interface",
   [
    "web-profile",
    "web-dashboard"
   ]
  ]
 ]
};
const counts=new Map();
for(const variant of practiceVariants)counts.set(variant.activityId,(counts.get(variant.activityId)||0)+1);
const accomplished=r=>r.status==="passed"||r.status==="practised";
export function pathModel(history=[],solved=[],language="c"){
 const wins=new Set(solved),groups=[],states=new Map();let number=0;
 for(const [id,title,ids] of (Object.hasOwn(routes,language)?routes[language]:[])){
  const items=ids.map(key=>{const r=byId.get(key),s=activityState(history,key).status,quiz=wins.has(key),o=objectiveFor(key);return {...r,number:++number,href:activityHref(key),status:s,label:stateLabel(s),quiz,evidence:s==="new"&&quiz?"quiz":s,mode:activity(key).mode,alternatives:counts.get(key)||0,hasQuiz:quizIds.has(key),hasAdventure:!!adventureById(key),objectives:o.objectives,prerequisites:o.prerequisites};});
  for(const item of items)states.set(item.id,item);
  groups.push({id,title,items,completed:items.filter(accomplished).length});
 }
 const chosen=groups.flatMap(g=>g.items);
 for(const r of chosen)r.pendingPrerequisites=r.prerequisites.filter(id=>!states.has(id)||!accomplished(states.get(id))).map(id=>({id,title:byId.get(id)?.title||id}));
 const next=chosen.find(r=>r.status==="retry")||chosen.find(r=>r.status==="previous")||chosen.find(r=>r.status==="new"&&!r.pendingPrerequisites.length)||chosen.find(r=>r.status==="new")||null;
 return {language,title:languages.find(l=>l.id===language)?.title||"",groups,next,total:chosen.length,passed:chosen.filter(r=>r.status==="passed").length,manual:chosen.filter(r=>r.status==="practised").length,quiz:chosen.filter(r=>r.quiz).length};
}
export function coverage(){return {activities:rows.length,quizzes:rows.filter(r=>quizIds.has(r.id)).length,alternatives:rows.filter(r=>counts.has(r.id)).length,practiceVariants:practiceVariants.length};}
