import {compareBehavior,explainBehavior,nextBehaviorCheck} from "./logic-engine.mjs";
import {diagnose,isObservation} from "./error-dna.mjs";
import {assess} from "./learning-dna.mjs";
import {explanationFor} from "./explanation-engine.mjs";
import {createGraph,recommend} from "./concept-graph.mjs";
import {practiceList} from "../labs/practice.mjs";
import {trainingLessons} from "../fondations/training.mjs";
import {natives} from "./cartes.mjs";
export const KEY="devlab-learning-observations-v1";
const definitions={...{"f01":"output","f02":"output","f03":"variable","f04":"source-reading","f05":"arithmetic","f06":"arithmetic","f07":"arithmetic","f08":"assignment","f09":"arithmetic","f10":"condition","f11":"condition","f12":"condition","f13":"condition","f14":"loop-boundary","f15":"loop-boundary","f16":"function-call","f17":"arithmetic","f18":"stock-project","c-hello":"output","c-functions":"function-call","c-budget":"condition","c-arrays":"array-traversal","js-first":"function-call","js-access":"condition","js-cart":"array-traversal","js-scores":"condition","web-hero":"web-structure","web-cards":"web-layout","web-profile":"web-structure","web-dashboard":"web-layout"},...Object.fromEntries(practiceList().map(e=>[e.id,e.learning.concept]))};
for(const l of trainingLessons){if(Object.hasOwn(definitions,l.id)||!Object.hasOwn(definitions,l.parent))throw Error("Invalid C challenge "+l.id);definitions[l.id]=l.learningConcept||definitions[l.parent];}
const graph=createGraph({output:[],variable:[],"source-reading":[],arithmetic:["variable"],assignment:["variable"],condition:["variable"],"loop-boundary":["condition","assignment"],"function-call":["variable"],"array-traversal":["loop-boundary"],"string-traversal":["array-traversal"],"pointer-read":["variable"],"pointer-write":["pointer-read","assignment"],"struct-fields":["pointer-read","variable"],"stock-project":["condition","arithmetic"],"web-structure":[],"web-layout":["web-structure"],"query-filter":["condition"],"query-aggregate":["arithmetic"],"query-pattern":["query-filter"]});
for(const concept of Object.values(definitions))graph.prerequisites(concept);
// Les missions de l'écran des leçons gardent leurs résultats ici, sans entrer dans l'ancien catalogue.
export function activity(id){return Object.hasOwn(natives,id)?{id,concept:natives[id].concept,mode:"test"}:Object.hasOwn(definitions,id)?{id,concept:definitions[id],mode:id.startsWith("web-")?"manual":"test"}:null;}
export function activities(){return Object.keys(definitions).map(activity);}
export function normalizeObservation(id,event){
 const a=activity(id);if(!a||!event)return null;
 if(event.kind==="legacy-completed")return a.mode==="test"?{activity:id,concept:a.concept,kind:"legacy-completed"}:null;
 if(event.kind==="manual")return a.mode==="manual"?{activity:id,concept:a.concept,kind:"manual"}:null;
 if(!["test","prediction"].includes(event.kind)||typeof event.passed!=="boolean"||(a.mode==="manual"&&event.kind==="test"))return null;
 const entry={activity:id,concept:a.concept,kind:event.kind,passed:event.passed,assisted:typeof event.assisted==="boolean"?event.assisted:null};
 // Only an allowlisted observation kind from a failed test is retained; raw diagnostics and source never enter the journal.
 if(event.kind==="test"&&event.passed===false&&isObservation(event.observation))entry.observation=event.observation;
 return entry;
}
function parseStored(storage,key){try{return JSON.parse(storage.getItem(key)||"null");}catch{return null;}}
const HISTORY_LIMIT=500;
const isResult=e=>["test","manual","legacy-completed"].includes(e.kind);
// Keep the recent journal and one last result for any activity absent from
// the recent result window. Older checkpoints stay in chronological order.
function retainEvents(events){
 if(events.length<=HISTORY_LIMIT)return events;
 const recent=events.slice(-HISTORY_LIMIT),seen=new Set(recent.filter(isResult).map(e=>e.activity)),checkpoints=[];
 for(let i=events.length-HISTORY_LIMIT-1;i>=0;i--){
  const event=events[i];
  if(isResult(event)&&!seen.has(event.activity)){seen.add(event.activity);checkpoints.push(event);}
 }
 return [...checkpoints.reverse(),...recent];
}
function cleanEvents(raw){
 if(!Array.isArray(raw))return [];
 const limit=HISTORY_LIMIT+Object.keys(definitions).length+Object.keys(natives).length;
 return retainEvents(raw.slice(-limit).map(e=>normalizeObservation(e?.activity,e)).filter(Boolean));
}
function snapshot(storage){
 const raw=parseStored(storage,KEY);
 if(raw?.version===2&&Array.isArray(raw.events))return cleanEvents(raw.events);
 const existing=cleanEvents(raw),legacy=[];
 // Import only activities without a newer evaluated result. Old data remains intact.
 const hasResult=id=>existing.some(e=>e.activity===id&&["test","manual","legacy-completed"].includes(e.kind));
 const labs=parseStored(storage,"devlab-practice-observations-v1");
 if(Array.isArray(labs))for(const e of labs.slice(-200)){
  if(!e||!["python-","sql-"].some(p=>typeof e.exercise==="string"&&e.exercise.startsWith(p))||hasResult(e.exercise)||typeof e.passed!=="boolean"||typeof e.assisted!=="boolean")continue;
  const entry=normalizeObservation(e.exercise,{kind:"test",passed:e.passed,assisted:e.assisted});if(entry)legacy.push(entry);
 }
 const oldFoundation=parseStored(storage,"devlab-fondations-c-v1"),oldStudio=parseStored(storage,"devlab-campus-v1");
 for(const [ids,pattern] of [[oldFoundation?.done,/^f\d\d$/],[oldStudio?.completed,/^(c|js|web)-/]]){
  if(!Array.isArray(ids))continue;
  for(const id of new Set(ids.slice(0,100))){
   if(typeof id!=="string"||!pattern.test(id)||hasResult(id))continue;
   const a=activity(id);if(!a)continue;
   const entry=normalizeObservation(id,{kind:a.mode==="manual"?"manual":"legacy-completed"});if(entry)legacy.push(entry);
  }
 }
 return retainEvents([...legacy,...existing]);
}
function writeHistory(storage,events){try{storage.setItem(KEY,JSON.stringify({version:2,events:retainEvents(events)}));return true;}catch{return false;}}
export function readHistory(storage){
 const raw=parseStored(storage,KEY),events=snapshot(storage);
 if(raw?.version!==2)writeHistory(storage,events);
 return events;
}
export function observe(storage,id,event){
 if(event?.kind==="legacy-completed")return false;
 const entry=normalizeObservation(id,event);if(!entry)return false;
 const history=snapshot(storage);history.push(entry);const saved=writeHistory(storage,history);
 // L'écran qui a proposé cette activité peut montrer la suite dès que le résultat est gardé.
 if(saved&&typeof window!=="undefined"&&typeof CustomEvent==="function")window.dispatchEvent?.(new CustomEvent("campus-observation",{detail:entry}));
 return saved;
}
export function stateLabel(status){return ({new:"À découvrir",retry:"À retravailler",passed:"Dernier test réussi",practised:"Pratique déclarée",previous:"Terminé auparavant · à revérifier"})[status]||"À découvrir";}
export function activityState(history,id){
 const rows=history.filter(e=>e.activity===id),last=rows.filter(e=>e.kind==="test"||e.kind==="manual"||e.kind==="legacy-completed").at(-1);
 return {attempts:rows.filter(e=>e.kind==="test").length,status:!last?"new":last.kind==="manual"?"practised":last.kind==="legacy-completed"?"previous":last.passed?"passed":"retry",mastery:false};
}
export function overview(history){const counts={passed:0,retry:0,practised:0,previous:0,new:0};for(const a of activities())counts[activityState(history,a.id).status]++;return counts;}
export function guidance(id,history,event){
 const a=activity(id);if(!a)return null;
 const diagnostic=diagnose(event);
 const related=history.filter(e=>e.activity===id&&["test","prediction"].includes(e.kind));
 const clean=normalizeObservation(id,event);
 const events=clean?[...related,clean]:related;
 const advice=recommend(a.concept,events,graph);
 return {family:diagnostic.family,strategy:diagnostic.strategy,action:diagnostic.strategy==="none"?advice.action:diagnostic.strategy,assessment:assess(events,a.concept).status,observation:diagnostic.observation,mastery:false};
}
export function checkSuite(track,result,checks,expectedCount){
 if(!result?.ok||!Number.isInteger(expectedCount)||expectedCount<1||!Array.isArray(checks)||checks.length!==expectedCount||checks.some(c=>typeof c?.ok!=="boolean"))return {status:"inconclusive"};
 if(track==="c"&&(!Array.isArray(result.results)||result.results.length!==expectedCount||result.results.some(r=>!r?.ok||r.exitCode!==0)))return {status:"inconclusive"};
 if(!["c","js"].includes(track))return {status:"inconclusive"};
 const failed=checks.find(c=>!c.ok);
 if(!failed)return {status:"passed"};
 const diff=compareBehavior(String(failed.expected??""),String(failed.got??""),{strict:true});
 return {status:"failed",label:String(failed.label||"Test").slice(0,200),evidence:diff.status==="mismatch"?explainBehavior(diff):"Les valeurs affichées semblent identiques, mais le test a échoué. Vérifie leur type et leur représentation.",cause:null,observation:diff.status==="mismatch"?nextBehaviorCheck(diff).kind:"same-display-mismatch"};
}
export function alternativeHelp(project,index){
 const method=explanationFor("test",index);if(!method)return null;
 const contextual={evidence:"Identifie le premier test différent et compare les valeurs.",trace:project?.guide?.steps?.join(" "),boundary:project?.guide?.pitfall,application:project?.description};
 return {...method,prompt:contextual[method.id]||method.prompt};
}
export function browserStorage(){try{return window.localStorage;}catch{return null;}}
