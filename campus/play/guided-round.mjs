// Readiness is permission to recommend a quiz, never a code pass or mastery.
// Last observed errors invalidate an old success; XP is not evidence here.
import {activityOrder,prerequisitesFor} from "../learning-engine/activity-levels.mjs";

export function quizEvidence(history=[],reviewItems={}){
 const latest=new Map();
 for(const event of history){
  if(!event?.activity)continue;
  const entry=latest.get(event.activity)||{};
  if(event.kind==="prediction"&&typeof event.passed==="boolean")entry.prediction=event;
  if(event.kind==="test"&&typeof event.passed==="boolean"||event.kind==="manual"||event.kind==="legacy-completed")entry.result=event;
  latest.set(event.activity,entry);
 }
 // The bounded observation journal may have expired old predictions.
 // Use the separate review record only where no prediction remains.
 return id=>{
  const {result,prediction}=latest.get(id)||{};
  const review=Object.hasOwn(reviewItems,id)?reviewItems[id]:null;
  const answer=prediction||(review?{passed:review.correct,assisted:review.assisted}:null);
  const failed=result?.kind==="test"&&result.passed===false||answer?.passed===false;
  const ready=!failed&&(result?.kind==="manual"||result?.kind==="test"&&result.passed===true||answer?.passed===true&&answer.assisted===false);
  return {ready:Boolean(ready),retry:Boolean(failed),assisted:answer?.passed===true&&answer.assisted===true,prediction:!answer?"unknown":answer.passed===false?"incorrect":answer.assisted===true?"assisted":answer.assisted===false?"independent":"unqualified"};
 };
}

export function guidedRound(pool,history=[],reviewItems={},limit=3){
 const evidence=quizEvidence(history,reviewItems);
 const eligible=pool.filter(q=>prerequisitesFor(q.id).every(id=>evidence(id).ready)).sort(activityOrder);
 const pending=eligible.filter(q=>!evidence(q.id).ready);
 // Never pad an active guided series with already completed questions.
 // When everything is ready, offer a short recap instead of a dead end.
 const next=pending.length?pending.sort((a,b)=>Number(evidence(b.id).retry)-Number(evidence(a.id).retry)||activityOrder(a,b)):eligible;
 return next.slice(0,limit);
}

// Remember the learner's chosen world, independently of quiz XP and evidence.
export const STUDY_WORLD_KEY="devlab-play-study-world-v1";
const worldIds=new Set(["c","python","js","sql","web"]);
export function readStudyWorld(storage){
 try{const world=storage.getItem(STUDY_WORLD_KEY);return worldIds.has(world)?world:"c";}catch{return "c";}
}
export function saveStudyWorld(storage,world){
 if(!worldIds.has(world))return false;
 try{storage.setItem(STUDY_WORLD_KEY,world);return true;}catch{return false;}
}
