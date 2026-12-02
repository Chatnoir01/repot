import {compareBehavior,explainBehavior} from "./logic-engine.mjs";
import {diagnose} from "./error-dna.mjs";
import {assess} from "./learning-dna.mjs";
import {explanationFor} from "./explanation-engine.mjs";
import {createGraph,recommend} from "./concept-graph.mjs";
export const KEY="devlab-learning-observations-v1";
const definitions={
 "f01":"output","f02":"output","f03":"variable","f04":"source-reading","f05":"arithmetic","f06":"arithmetic","f07":"arithmetic","f08":"assignment","f09":"arithmetic","f10":"condition","f11":"condition","f12":"condition","f13":"condition","f14":"loop-boundary","f15":"loop-boundary","f16":"function-call","f17":"arithmetic","f18":"stock-project",
 "c-hello":"output","c-functions":"function-call","c-budget":"condition","c-arrays":"array-traversal","js-first":"function-call","js-access":"condition","js-cart":"array-traversal","js-scores":"condition","web-hero":"web-structure","web-cards":"web-layout","web-profile":"web-structure","web-dashboard":"web-layout",
 "python-hello":"function-call","python-stock":"condition","python-total":"function-call","sql-stock":"query-filter","sql-total":"query-aggregate"
};
const graph=createGraph({output:[],variable:[],"source-reading":[],arithmetic:["variable"],assignment:["variable"],condition:["variable"],"loop-boundary":["condition","assignment"],"function-call":["variable"],"array-traversal":["loop-boundary"],"stock-project":["condition","arithmetic"],"web-structure":[],"web-layout":["web-structure"],"query-filter":["condition"],"query-aggregate":["arithmetic"]});
export function activity(id){return Object.hasOwn(definitions,id)?{id,concept:definitions[id],mode:id.startsWith("web-")?"manual":"test"}:null;}
export function activities(){return Object.keys(definitions).map(activity);}
export function normalizeObservation(id,event){
 const a=activity(id);if(!a||!event)return null;
 if(event.kind==="manual")return a.mode==="manual"?{activity:id,concept:a.concept,kind:"manual"}:null;
 if(!["test","prediction"].includes(event.kind)||typeof event.passed!=="boolean"||(a.mode==="manual"&&event.kind==="test"))return null;
 return {activity:id,concept:a.concept,kind:event.kind,passed:event.passed,assisted:typeof event.assisted==="boolean"?event.assisted:null};
}
export function readHistory(storage){try{const raw=JSON.parse(storage.getItem(KEY)||"[]");return Array.isArray(raw)?raw.slice(-500).map(e=>normalizeObservation(e?.activity,e)).filter(Boolean):[];}catch{return [];}}
export function observe(storage,id,event){const entry=normalizeObservation(id,event);if(!entry)return false;const history=readHistory(storage);history.push(entry);try{storage.setItem(KEY,JSON.stringify(history.slice(-500)));return true;}catch{return false;}}
export function activityState(history,id){
 const rows=history.filter(e=>e.activity===id),last=rows.filter(e=>e.kind==="test"||e.kind==="manual").at(-1);
 return {attempts:rows.filter(e=>e.kind==="test").length,status:!last?"new":last.kind==="manual"?"practised":last.passed?"passed":"retry",mastery:false};
}
export function overview(history){const counts={passed:0,retry:0,practised:0,new:0};for(const a of activities())counts[activityState(history,a.id).status]++;return counts;}
export function guidance(id,history,event){
 const a=activity(id);if(!a)return null;
 const diagnostic=diagnose(event);
 const related=history.filter(e=>e.activity===id&&e.kind!=="manual");
 const clean=normalizeObservation(id,event);
 const events=clean?[...related,clean]:related;
 const advice=recommend(a.concept,events,graph);
 return {family:diagnostic.family,action:diagnostic.strategy==="none"?advice.action:diagnostic.strategy,assessment:assess(events,a.concept).status,mastery:false};
}
export function checkSuite(track,result,checks,expectedCount){
 if(!result?.ok||!Number.isInteger(expectedCount)||expectedCount<1||!Array.isArray(checks)||checks.length!==expectedCount||checks.some(c=>typeof c?.ok!=="boolean"))return {status:"inconclusive"};
 if(track==="c"&&(!Array.isArray(result.results)||result.results.length!==expectedCount||result.results.some(r=>!r?.ok||r.exitCode!==0)))return {status:"inconclusive"};
 if(!["c","js"].includes(track))return {status:"inconclusive"};
 const failed=checks.find(c=>!c.ok);
 if(!failed)return {status:"passed"};
 const diff=compareBehavior(String(failed.expected??""),String(failed.got??""),{strict:true});
 return {status:"failed",label:String(failed.label||"Test").slice(0,200),evidence:diff.status==="mismatch"?explainBehavior(diff):"Les valeurs affichées semblent identiques, mais le test a échoué. Vérifie leur type et leur représentation.",cause:null};
}
export function alternativeHelp(project,index){
 const method=explanationFor("test",index);if(!method)return null;
 const contextual={evidence:"Identifie le premier test différent et compare les valeurs.",trace:project?.guide?.steps?.join(" "),boundary:project?.guide?.pitfall,application:project?.description};
 return {...method,prompt:contextual[method.id]||method.prompt};
}
export function browserStorage(){try{return window.localStorage;}catch{return null;}}
