import {directory,languages} from "../essentiel/directory.mjs";
import {activityState,stateLabel,activity} from "../learning-engine/orchestrator.mjs";
import {missions} from "./game.mjs";
import {practiceVariants} from "./adaptive-tutor.mjs";
import {adventureById} from "./adventure-catalog.mjs";
import {activityHref} from "../learning-engine/universal-applications.mjs";
import {objectiveFor} from "./mission-objectives.mjs";
import {quizEvidence} from "./guided-round.mjs";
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
    "python-leap",
    "python-triangle",
    "python-raindrops",
    "python-collatz"
   ]
  ],
  [
   "text",
   "Texte et correspondances",
   [
    "python-isogram",
    "python-pangram",
    "python-rna-transcription",
    "python-acronym",
    "python-bob",
    "python-matching-brackets"
   ]
  ],
  [
   "numbers",
   "Nombres et diviseurs",
   [
    "python-perfect-numbers",
    "python-sum-of-multiples",
    "python-armstrong",
    "python-difference-of-squares"
   ]
  ],
  [
   "compare",
   "Comparer et filtrer",
   [
    "python-hamming",
    "python-anagram"
   ]
  ]
 ],
 "js": [
  [
   "functions",
   "Fonctions et retours",
   [
    "js-first",
    "js-two-fer",
    "js-diff-squares",
    "js-resistor-color"
   ]
  ],
  [
   "decisions",
   "Décider selon les règles",
   [
    "js-access",
    "js-darts",
    "js-leap",
    "js-rain-drops"
   ]
  ],
  [
   "data",
   "Données et texte",
   [
    "js-cart",
    "js-scores",
    "js-high-scores",
    "js-reverse-string",
    "js-hamming"
   ]
  ],
  [
   "advanced",
   "Textes et boucles",
   [
    "js-pangram",
    "js-collatz",
    "js-resistor-color-duo"
   ]
  ]
 ],
 "sql": [
  [
   "queries",
   "Interroger les données",
   [
    "sql-stock",
    "sql-total",
    "sql-top",
    "sql-max",
    "sql-range",
    "sql-min"
   ]
  ],
  [
   "patterns",
   "Analyser et filtrer",
   [
    "sql-average",
    "sql-count-low",
    "sql-like",
    "sql-in",
    "sql-between"
   ]
  ],
  [
   "expressions",
   "Étiqueter les résultats",
   [
    "sql-out-of-stock",
    "sql-case"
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
export const chapterDone=group=>group.items.length>0&&group.completed===group.items.length;
export function pathModel(history=[],solved=[],language="c",dueIds=[]){
 const wins=new Set(solved),groups=[],states=new Map(),predictionFor=quizEvidence(history);let number=0;
 for(const [id,title,ids] of (Object.hasOwn(routes,language)?routes[language]:[])){
  const items=ids.map(key=>{const r=byId.get(key),s=activityState(history,key).status,quiz=wins.has(key),o=objectiveFor(key),prediction=predictionFor(key).prediction;return {...r,number:++number,href:activityHref(key),status:s,label:stateLabel(s),quiz,prediction,evidence:s!=="new"?s:prediction==="incorrect"?"prediction-retry":prediction==="assisted"?"quiz-assisted":quiz||prediction==="independent"||prediction==="unqualified"?"quiz":s,mode:activity(key).mode,alternatives:counts.get(key)||0,hasQuiz:quizIds.has(key),hasAdventure:!!adventureById(key),objectives:o.objectives,prerequisites:o.prerequisites};});
  for(const item of items)states.set(item.id,item);
  groups.push({id,title,items,completed:items.filter(accomplished).length});
 }
 const chosen=groups.flatMap(g=>g.items);
 for(const r of chosen)r.pendingPrerequisites=r.prerequisites.filter(id=>!states.has(id)||!accomplished(states.get(id))).map(id=>({id,title:byId.get(id)?.title||id}));
 const recommendations=recommendPath(chosen,history,dueIds);
 return {language,title:languages.find(l=>l.id===language)?.title||"",groups,next:recommendations[0]?.item||null,recommendations,total:chosen.length,passed:chosen.filter(r=>r.status==="passed").length,manual:chosen.filter(r=>r.status==="practised").length,quiz:chosen.filter(r=>r.quiz).length};
}
export function coverage(){return {activities:rows.length,quizzes:rows.filter(r=>quizIds.has(r.id)).length,alternatives:rows.filter(r=>counts.has(r.id)).length,practiceVariants:practiceVariants.length};}

// Prefer observed difficulties over unknown prerequisites. Never treat a quiz as a code pass.
export function recommendPath(items,history=[],dueIds=[]){
 const byId=new Map(items.map(item=>[item.id,item])),latestPrediction=new Map();
 for(const event of history){if(!byId.has(event.activity)||typeof event.passed!=="boolean")continue;if(event.kind==="prediction")latestPrediction.set(event.activity,event);}
 const result=[],seen=new Set();
 const add=(item,kind,reason,action)=>{if(!item||seen.has(item.id))return;seen.add(item.id);result.push({item,kind,reason,action});};
 const hasFailedPrediction=item=>latestPrediction.get(item.id)?.passed===false;
 // A failure in a prerequisite is independent evidence, not a diagnosis of the dependent exercise.
 for(const item of items.filter(r=>r.status==="retry")){
  const prerequisite=item.prerequisites.map(id=>byId.get(id)).find(r=>r&&(r.status==="retry"||hasFailedPrediction(r)));
  if(prerequisite)add(prerequisite,"prerequisite-review","Une difficulté a aussi été observée sur cette notion préalable à « "+item.title+" ».",prerequisite.status==="retry"?"code":"course");
  add(item,"code-retry","Le dernier test de code a échoué. Reprends le cas observé, puis reteste.","code");
 }
 for(const id of dueIds){const item=byId.get(id);if(item)add(item,"scheduled-review","Une révision est arrivée à échéance selon tes réponses précédentes.","review");}
 for(const item of items)if(hasFailedPrediction(item))add(item,"prediction-review","La dernière prédiction était incorrecte. Revois la notion avec le laboratoire.","course");
 for(const item of items)if(item.status==="previous")add(item,"verify-previous","Cette activité a été terminée auparavant, mais aucun test actuel ne la confirme.","code");
 for(const item of items)if(item.status==="new"&&!item.pendingPrerequisites.length)add(item,"discover","Prochaine notion du parcours sans prérequis restant à vérifier.",item.quiz?"code":"course");
 for(const item of items)if(item.status==="new")add(item,"discover","Activité accessible librement ; les notions préalables restent conseillées.",item.quiz?"code":"course");
 return result.slice(0,3);
}
