// Presentation taxonomy of the existing curriculum, not a proficiency assessment.
import {activity} from "./orchestrator.mjs";
import {levelFor,prerequisitesFor} from "./activity-levels.mjs";
import {adventureById} from "../play/adventure-catalog.mjs";
const freezeRows=rows=>Object.freeze(rows.map(row=>Object.freeze({...row,...(row.concepts?{concepts:Object.freeze(row.concepts)}:{})})));
export const skills=freezeRows([
 {id:"basics",label:"Premiers programmes",concepts:["output","source-reading"]},
 {id:"variables",label:"Variables et affectations",concepts:["variable","assignment"]},
 {id:"arithmetic",label:"Calculs et opérateurs",concepts:["arithmetic"]},
 {id:"decisions",label:"Conditions et décisions",concepts:["condition"]},
 {id:"loops",label:"Boucles",concepts:["loop-boundary"]},
 {id:"functions",label:"Fonctions",concepts:["function-call"]},
 {id:"collections",label:"Tableaux et chaînes",concepts:["array-traversal","string-traversal"]},
 {id:"memory",label:"Pointeurs et mémoire",concepts:["pointer-read","pointer-write"]},
 {id:"data",label:"Requêtes et données",concepts:["query-filter","query-aggregate","query-pattern"]},
 {id:"interfaces",label:"Interfaces web",concepts:["web-structure","web-layout"]},
 {id:"integration",label:"Assemblage de projet",concepts:["stock-project"]}
]);
export const studyModes=freezeRows([
 {id:"course",label:"Cours & quiz",description:"Comprendre puis répondre à une question.",action:"Étudier la notion"},
 {id:"adventure",label:"Aventure",description:"Comprendre, assembler puis exécuter du code.",action:"Jouer l’aventure"},
 {id:"code",label:"Exercices de code",description:"Écrire du code et vérifier les résultats avec des tests.",action:"Coder et tester"},
 {id:"project",label:"Projets",description:"Appliquer plusieurs notions dans une réalisation.",action:"Ouvrir le projet"},
 {id:"visual",label:"Création web",description:"Construire une interface et vérifier son aperçu manuellement.",action:"Créer et prévisualiser"}
]);
const byConcept=new Map(skills.flatMap(s=>s.concepts.map(c=>[c,s.id])));
const projects=new Set(["f18","f35","f36","f37","f38","f39","c-budget","js-cart","web-cards","web-profile","web-dashboard"]);
export const skillLabel=id=>skills.find(s=>s.id===id)?.label||"";
export function discoveryFor(id){
 const a=activity(id);if(!a)return null;
 const skill=byConcept.get(a.concept),level=levelFor(id);
 if(!skill||!level)throw Error("Missing discovery metadata: "+id);
 const modes=["course"];
 if(adventureById(id))modes.push("adventure");
 if(a.mode==="test")modes.push("code");
 if(projects.has(id))modes.push("project");
 if(a.mode==="manual")modes.push("visual");
 return {skill,level,modes,validation:a.mode,prerequisites:[...prerequisitesFor(id)]};
}
// Explicit allowlist rather than arbitrary query/href construction.
export function learningEntry(params){
 for(const mode of ["lesson","adventure"]){
  const id=params.get(mode),metadata=discoveryFor(id);
  if(metadata&&metadata.modes.includes(mode==="lesson"?"course":"adventure"))return {mode,id};
 }
 return null;
}
export function discoveryHref(row,mode=""){
 const meta=discoveryFor(row.id);
 if(!meta||mode&&!meta.modes.includes(mode))return null;
 if(mode==="course"||mode==="adventure")return "../index.html?"+(mode==="course"?"lesson":"adventure")+"="+encodeURIComponent(row.id)+"#play-arena";
 return row.href;
}
export function modeCounts(rows){return Object.fromEntries(studyModes.map(m=>[m.id,rows.filter(r=>r.modes?.includes(m.id)).length]));}
