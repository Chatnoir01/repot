// Explainable remediation plan built from existing evidence and existing activities.
// It reuses the shared registry, prerequisites, variants and links; it never claims a cause or mastery.
import {activity,activityState,guidance} from "./orchestrator.mjs";
import {adviceLabel,assessmentLabel} from "./advice.mjs";
import {objectiveFor} from "../play/mission-objectives.mjs";
import {activityHref} from "./universal-applications.mjs";
import {alternate} from "../play/adaptive-tutor.mjs";
import {directory} from "../essentiel/directory.mjs";
export {adviceLabel,assessmentLabel};
const titles=new Map(directory().map(row=>[row.id,row.title]));
const isResult=event=>["test","manual","legacy-completed"].includes(event.kind);
function courseHref(id,prefix){return prefix+"index.html?lesson="+encodeURIComponent(id)+"#play-arena";}
function arenaHref(prefix){return prefix+"index.html#play-arena";}
export function remediationPlan(id,context={}){
 const a=activity(id);if(!a)return null;
 const history=Array.isArray(context.history)?context.history:[];
 const review=context.review&&typeof context.review.items==="object"?context.review.items:null;
 const now=Number.isSafeInteger(context.now)&&context.now>=0?context.now:Date.now();
 const from=context.from==="subpage"?"subpage":"campus",prefix=from==="subpage"?"../":"";
 const records=context.practiceRecords&&typeof context.practiceRecords==="object"?context.practiceRecords:{};
 const state=activityState(history,id),events=history.filter(e=>e&&e.activity===id&&["test","prediction"].includes(e.kind));
 let lastResult=-1,lastPrediction=-1;
 for(let i=0;i<events.length;i++){if(isResult(events[i]))lastResult=i;else if(events[i].kind==="prediction")lastPrediction=i;}
 const pendingPrediction=lastPrediction>=0&&lastPrediction>lastResult&&events[lastPrediction].passed===false;
 // An explicit failure event wins; otherwise the unresolved stored failure explains the current state.
 const supplied=context.event&&typeof context.event==="object"?context.event:null;
 let event=null;
 if(supplied&&(supplied.kind==="compile-error"||supplied.kind==="technical-error"||supplied.passed===false))event=supplied;
 if(!event&&state.status==="retry")event=[...events].reverse().find(e=>e.kind==="test"&&e.passed===false)||{kind:"test",passed:false};
 if(!event&&pendingPrediction)event={kind:"prediction",passed:false,concept:a.concept};
 const item=review&&Object.hasOwn(review,id)?review[id]:null;
 const due=Boolean(item&&typeof item.due==="number"&&item.due<=now);
 let focus="none";
 if(event)focus=event.kind==="prediction"?"prediction-failure":event.kind==="compile-error"||event.kind==="technical-error"?"compile-failure":"test-failure";
 else if(state.status==="previous")focus="historical";
 else if(due)focus="review-due";
 const diagnosticEvent=event?{kind:event.kind,passed:false,concept:a.concept,stderr:typeof event.stderr==="string"?event.stderr:"",observation:event.observation}:null;
 const advice=guidance(id,history,diagnosticEvent);
 const diagnosis=advice&&advice.family!=="unknown"?{family:advice.family,strategy:advice.strategy,label:adviceLabel(advice.strategy),cause:null}:null;
 const steps=[],prereqIds=objectiveFor(id)?.prerequisites||[];
 const prerequisiteRows=[];
 for(const pid of prereqIds){
  const pState=activityState(history,pid);
  let pResult=-1,pPrediction=-1;
  for(let i=0;i<history.length;i++){const e=history[i];if(!e||e.activity!==pid)continue;if(isResult(e))pResult=i;else if(e.kind==="prediction")pPrediction=i;}
  const failedPrediction=pPrediction>pResult&&history[pPrediction].passed===false;
  prerequisiteRows.push({id:pid,title:titles.get(pid)||pid,status:pState.status,failedPrediction});
  if(pState.status!=="retry"&&!failedPrediction)continue;
  steps.push({
   id:"prerequisite:"+pid,kind:"prerequisite",activityId:pid,title:"Revoir d'abord : "+(titles.get(pid)||pid),
   reason:pState.status==="retry"?"Une difficulté a été observée sur cette notion préalable.":"Une prédiction incorrecte a été observée sur cette notion préalable.",
   evidence:pState.status==="retry"?"retry":"prediction",
   href:activityHref(pid,from),lessonHref:courseHref(pid,prefix)
  });
 }
 if(focus==="test-failure"||focus==="compile-failure"||focus==="prediction-failure"){
  steps.push({id:"lesson:"+id,kind:"lesson",activityId:id,title:"Revoir la notion",reason:diagnosis?diagnosis.label:"Reprends l'explication de la notion avant de réessayer.",href:courseHref(id,prefix)});
  const variant=alternate(id,[],records);
  if(variant)steps.push({id:"practice:"+id,kind:"practice",activityId:id,title:"Refaire un exemple ciblé",reason:"Même notion, exemple différent, sans XP ni validation.",variantId:variant.id,href:activityHref(id,from)});
  if(focus!=="prediction-failure")steps.push({id:"retest:"+id,kind:"retest",activityId:id,title:"Réévaluer avec les tests d'origine",reason:"Seul un test réussi de l'activité d'origine compte comme preuve de pratique.",href:activityHref(id,from)});
 }
 if(focus==="historical")steps.push({id:"retest:"+id,kind:"retest",activityId:id,title:"Réévaluer avec les tests d'origine",reason:"Ce résultat historique n'est pas un test actuel : vérifie-le à nouveau.",href:activityHref(id,from)});
 if(due||focus==="prediction-failure")steps.push({
  id:"review:"+id,kind:"review",activityId:id,title:"Révision espacée",
  reason:due?"Révision arrivée à échéance selon tes réponses précédentes.":"Une prédiction incorrecte rend la révision immédiate utile.",
  due,dueAt:item&&typeof item.due==="number"?item.due:null,href:arenaHref(prefix)
 });
 return {
  activityId:id,concept:a.concept,title:titles.get(id)||id,
  state:state.status,assessment:advice?advice.assessment:"unknown",focus,
  diagnosis,prerequisites:prerequisiteRows,
  review:item?{due,dueAt:typeof item.due==="number"?item.due:null,level:item.level,correct:item.correct,assisted:item.assisted===true}:null,
  steps,mastery:false
 };
}
const focusRank={"test-failure":0,"compile-failure":0,"prediction-failure":0,"review-due":1,"historical":2};
// Pick the most urgent explainable plan; ties prefer the most recently observed activity.
export function nextRemediation(ids,context={}){
 if(!Array.isArray(ids))return null;
 const history=Array.isArray(context.history)?context.history:[],candidates=[];
 for(const id of ids){
  const plan=remediationPlan(id,context);
  if(!plan||!plan.steps.length||!Object.hasOwn(focusRank,plan.focus))continue;
  let last=-1;
  for(let i=history.length-1;i>=0;i--){const e=history[i];if(e&&e.activity===id&&["test","prediction"].includes(e.kind)){last=i;break;}}
  candidates.push({plan,rank:focusRank[plan.focus],last});
 }
 candidates.sort((a,b)=>a.rank-b.rank||b.last-a.last);
 return candidates[0]?.plan||null;
}
