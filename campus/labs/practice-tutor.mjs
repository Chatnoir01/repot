import {compareBehavior,explainBehavior,compareRows,explainRows,nextBehaviorCheck} from "../learning-engine/logic-engine.mjs";
import {diagnose} from "../learning-engine/error-dna.mjs";
import {chooseExplanation,cleanPreferences,ratePreference,PREFERENCES_KEY} from "../learning-engine/explanation-preferences.mjs";
import {assess} from "../learning-engine/learning-dna.mjs";
import {practiceById} from "./practice.mjs";
import {lineTotalCalls} from "./python-order-line.mjs";
export {PREFERENCES_KEY};
export const LEGACY_PREFERENCES_KEY="devlab-practice-explanations-v1";
export const PROGRESS_KEY="devlab-practice-observations-v1";
export function evidenceFor(exercise,report){
 if(!exercise||report?.status!=="failed")return null;
 if(exercise.check.kind==="python-output"||exercise.check.kind==="js-output"){
  const diff=compareBehavior(report.expected,report.actual,{strict:true});
  if(diff.status!=="mismatch")return null;
  const observation=nextBehaviorCheck(diff).kind,diagnosis=diagnose({kind:"test",passed:false,observation});
  const call=exercise.id==="python-total"?lineTotalCalls[diff.line-1]:null;
  const message=(call?"Le test attend le résultat de "+call+" à cette ligne. ":"")+explainBehavior(diff);
  return {family:diagnosis.family,strategy:diagnosis.strategy,message,position:diff.line,observation,cause:null};
 }
 if(exercise.check.kind==="sql-rows"){
  const diff=compareRows(report.expected,report.actual);const message=explainRows(diff);
  if(message){const diagnosis=diagnose({kind:"test",passed:false,observation:diff.kind});return {family:diagnosis.family,strategy:diagnosis.strategy,message,observation:diff.kind,position:diff.row??null,column:diff.column??null,cause:null};}
 }
 return null;
}
export function nextHelp(exercise,preferences,seen=[]){
 const context=exercise&&(exercise.generated?exercise.learning?.explanations:practiceById(exercise.id)?.learning.explanations);if(!context)return null;
 const method=chooseExplanation("test",preferences,seen);
 return method?{...method,prompt:context[method.id]||method.prompt}:null;
}
function parsePreferences(storage,key){try{const raw=storage?.getItem(key);return raw?JSON.parse(raw):null;}catch{return null;}}
export function readPreferences(storage){
 // The shared key is used by Campus Play, Fondations and the workshop; the old workshop key stays readable.
 const shared=cleanPreferences(parsePreferences(storage,PREFERENCES_KEY));
 if(Object.keys(shared).length)return shared;
 return cleanPreferences(parsePreferences(storage,LEGACY_PREFERENCES_KEY));
}
export function saveRating(storage,preferences,method,helpful){
 const disk=readPreferences(storage),next=ratePreference({...preferences,...disk},"test",method,helpful);
 try{storage.setItem(PREFERENCES_KEY,JSON.stringify(next));}catch{}
 return next;
}
export function cleanObservations(raw){
 if(!Array.isArray(raw))return [];
 return raw.slice(-200).filter(e=>e&&practiceById(e.exercise)&&typeof e.passed==="boolean"&&typeof e.assisted==="boolean").map(e=>({exercise:e.exercise,passed:e.passed,assisted:e.assisted}));
}
export function readObservations(storage){try{return cleanObservations(JSON.parse(storage.getItem(PROGRESS_KEY)||"[]"));}catch{return [];}}
export function recordObservation(storage,exercise,report,assisted){
 if(!exercise||!practiceById(exercise.id)||!["passed","failed"].includes(report?.status))return false;
 const events=readObservations(storage);events.push({exercise:exercise.id,passed:report.status==="passed",assisted:!!assisted});
 try{storage.setItem(PROGRESS_KEY,JSON.stringify(events.slice(-200)));return true;}catch{return false;}
}
export function practiceStatus(events,id){
 const relevant=cleanObservations(events).filter(e=>e.exercise===id);
 const assessment=assess(relevant.map(e=>({...e,kind:"test",concept:id})),id);
 return {attempts:relevant.length,state:assessment.status==="practice"?"passed":assessment.status==="difficulty-observed"?"retry":"new",label:assessment.status==="practice"?"Dernier test réussi":assessment.status==="difficulty-observed"?"À retravailler":"À découvrir",mastery:false};
}
