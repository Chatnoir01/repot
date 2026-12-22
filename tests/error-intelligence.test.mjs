import test from "node:test";import assert from "node:assert/strict";
import {diagnose,isObservation,observations} from "../campus/learning-engine/error-dna.mjs";
import {observe,readHistory,guidance,activities,normalizeObservation} from "../campus/learning-engine/orchestrator.mjs";
import {evidenceFor,readPreferences,saveRating} from "../campus/labs/practice-tutor.mjs";
import {practiceList,practiceById,evaluatePractice} from "../campus/labs/practice.mjs";
import {remediationPlan,nextRemediation,adviceLabel,assessmentLabel} from "../campus/learning-engine/remediation.mjs";
import {recordCodeReview,recordReview,readReview,DAY} from "../campus/play/review.mjs";
import {PREFERENCES_KEY} from "../campus/learning-engine/explanation-preferences.mjs";
import {preferences,PREF_KEY,savePreference} from "../campus/play/adaptive-tutor.mjs";
const store=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v))};};
const pick=d=>({family:d.family,strategy:d.strategy});

test("structured observations select symptom families without claiming a cause",()=>{
 const cases=[
  ["missing-output","output-missing","check-output-reached"],
  ["extra-output","output-extra","check-extra-output"],
  ["whitespace","output-whitespace","compare-characters"],
  ["numeric-value","output-numeric","trace-values"],
  ["different-output","output-different","compare-value"],
  ["same-display-mismatch","output-format","check-types-and-format"],
  ["result-table","sql-result-table","check-result-table"],
  ["missing-row","sql-missing-row","check-filter"],
  ["extra-row","sql-extra-row","check-filter"],
  ["row-shape","sql-row-shape","check-row-shape"],
  ["missing-column","sql-missing-column","check-select-columns"],
  ["extra-column","sql-extra-column","check-select-columns"],
  ["cell-type","sql-cell-type","check-sql-types"],
  ["cell-value","sql-cell-value","check-cell-value"]
 ];
 assert.equal(observations.length,cases.length);
 for(const [observation,family,strategy] of cases){
  assert.equal(isObservation(observation),true);
  const d=diagnose({kind:"test",passed:false,observation});
  assert.equal(d.family,family);assert.equal(d.strategy,strategy);assert.equal(d.observation,observation);assert.equal(d.conceptualEvidence,false);assert.ok(adviceLabel(strategy),strategy);
 }
 const bare=diagnose({kind:"test",passed:false});
 assert.equal(bare.family,"output-mismatch");assert.equal(bare.strategy,"compare-expected-actual");assert.equal(bare.observation,null);
 assert.equal(diagnose({kind:"test",passed:false,observation:"secret"}).family,"output-mismatch");
 assert.equal(diagnose({kind:"test",passed:false,observation:"secret"}).observation,null);
 assert.equal(diagnose({kind:"test",passed:true,observation:"missing-output"}).family,"unknown");
 assert.equal(isObservation("secret"),false);assert.equal(isObservation("constructor"),false);assert.equal(isObservation(null),false);
});

test("compiler symptoms separate identifiers, blocks, types and generic syntax",()=>{
 assert.deepEqual(pick(diagnose({kind:"compile-error",stderr:"main.c:4:5: error: use of undeclared identifier 'total'"})),{family:"identifier",strategy:"check-declaration"});
 assert.deepEqual(pick(diagnose({kind:"compile-error",stderr:"main.c:9:1: error: expected '}'"})),{family:"block-brace",strategy:"check-block"});
 assert.deepEqual(pick(diagnose({kind:"compile-error",stderr:"main.c:7:5: error: incompatible integer to pointer conversion"})),{family:"type-mismatch",strategy:"check-types"});
 assert.deepEqual(pick(diagnose({kind:"compile-error",stderr:"main.c:3:20: error: expected ';' before '}' token"})),{family:"syntax-delimiter",strategy:"inspect-diagnostic"});
 assert.deepEqual(pick(diagnose({kind:"compile-error",stderr:"fatal error: studio.h: No such file"})),{family:"compile-unknown",strategy:"inspect-diagnostic"});
 assert.deepEqual(pick(diagnose({kind:"prediction",passed:false,concept:"loop-boundary"})),{family:"prediction-mismatch",strategy:"boundary-comparison"});
 assert.equal(diagnose({kind:"prediction",passed:false,concept:"loop-boundary"}).conceptualEvidence,true);
});

test("failed tests keep only allowlisted observations in the shared journal",()=>{
 const s=store();
 assert.equal(observe(s,"python-total",{kind:"test",passed:false,assisted:false,observation:"missing-output",stderr:"secret",source:"secret"}),true);
 assert.equal(observe(s,"python-total",{kind:"test",passed:true,assisted:false,observation:"extra-output"}),true);
 assert.equal(observe(s,"python-total",{kind:"test",passed:false,assisted:false,observation:"secret"}),true);
 assert.equal(observe(s,"python-total",{kind:"prediction",passed:false,observation:"missing-output"}),true);
 const h=readHistory(s);
 assert.equal(h[0].observation,"missing-output");
 assert.equal("observation" in h[1],false);
 assert.equal("observation" in h[2],false);
 assert.equal("observation" in h[3],false);
 assert.equal(JSON.stringify(h).includes("secret"),false);
 assert.deepEqual(readHistory(s),h);
 assert.equal(normalizeObservation("python-total",{kind:"test",passed:false,observation:"cell-type"}).observation,"cell-type");
});

test("guidance exposes the strategy and observation for the coach",()=>{
 const s=store();observe(s,"python-total",{kind:"test",passed:false,assisted:false,observation:"missing-output"});
 const h=readHistory(s),a=guidance("python-total",h,{kind:"test",passed:false,observation:"missing-output"});
 assert.equal(a.family,"output-missing");assert.equal(a.strategy,"check-output-reached");assert.equal(a.action,"check-output-reached");assert.equal(a.observation,"missing-output");assert.equal(a.mastery,false);
 const b=guidance("js-first",[],{kind:"test",passed:false});
 assert.equal(b.family,"output-mismatch");assert.equal(b.action,"compare-expected-actual");assert.equal(b.observation,null);
 assert.equal(guidance("unknown",[],null),null);
});

test("the workshop tutor explains JavaScript failures like Python and SQL",()=>{
 const js=practiceById("js-two-fer"),report=evaluatePractice(js,{ok:true,output:"One for you, one for me.\nOne for Alice, one for me."});
 assert.equal(report.status,"failed");
 const d=evidenceFor(js,report);
 assert.ok(d);assert.equal(d.position,3);assert.equal(d.observation,"missing-output");assert.equal(d.family,"output-missing");assert.equal(d.strategy,"check-output-reached");assert.equal(d.cause,null);assert.match(d.message,/attendu/);
 for(const e of practiceList()){
  const failed=evaluatePractice(e,{ok:true,output:typeof e.check.expected==="string"?"___sortie_volontairement_fausse___\n":undefined,tables:[{values:[["___"]]}]});
  assert.equal(failed.status,"failed",e.id);
  const evidence=evidenceFor(e,failed);
  assert.ok(evidence,e.id);assert.equal(evidence.cause,null,e.id);assert.ok(evidence.family&&evidence.strategy,e.id);assert.ok(isObservation(evidence.observation),e.id+" "+evidence.observation);
 }
});

test("remediation plan orders prerequisites, lesson, targeted practice, retest and review without mastery",()=>{
 const s=store();
 observe(s,"js-first",{kind:"test",passed:true,assisted:false});
 observe(s,"js-access",{kind:"test",passed:false,assisted:false});
 observe(s,"js-scores",{kind:"test",passed:false,assisted:false,observation:"numeric-value"});
 const history=readHistory(s),plan=remediationPlan("js-scores",{history,from:"subpage",now:5000});
 assert.equal(plan.activityId,"js-scores");assert.equal(plan.concept,"condition");assert.equal(plan.mastery,false);
 assert.equal(plan.focus,"test-failure");
 assert.equal(plan.diagnosis.family,"output-numeric");assert.equal(plan.diagnosis.strategy,"trace-values");assert.equal(plan.diagnosis.cause,null);assert.ok(plan.diagnosis.label);
 assert.deepEqual(plan.steps.map(x=>x.kind),["prerequisite","lesson","practice","retest"]);
 assert.equal(plan.steps[0].activityId,"js-access");assert.match(plan.steps[0].href,/^\.\.\/index\.html\?project=js-access#studio$/);
 assert.match(plan.steps[1].href,/^\.\.\/index\.html\?lesson=js-scores#play-arena$/);
 assert.ok(plan.steps[2].variantId);
 assert.match(plan.steps[3].href,/^\.\.\/index\.html\?project=js-scores#studio$/);
 assert.deepEqual(remediationPlan("js-scores",{history,from:"subpage",now:5000}),plan);
 assert.deepEqual(remediationPlan("js-scores",{history}).steps[1].href,"index.html?lesson=js-scores#play-arena");
});

test("remediation plan handles predictions, historical results, due reviews and unknown activities",()=>{
 assert.equal(remediationPlan("unknown",{}),null);
 for(const a of activities()){const plan=remediationPlan(a.id,{history:[],now:0});assert.ok(plan,a.id);assert.equal(plan.steps.length,0,a.id);assert.equal(plan.focus,"none");assert.equal(plan.mastery,false);}
 const s=store();observe(s,"js-access",{kind:"prediction",passed:false,assisted:false});
 const predicted=remediationPlan("js-access",{history:readHistory(s),now:5000});
 assert.equal(predicted.focus,"prediction-failure");assert.equal(predicted.diagnosis.family,"prediction-mismatch");
 assert.deepEqual(predicted.steps.map(x=>x.kind),["lesson","practice","review"]);
 assert.equal(predicted.steps[2].due,false);
 const legacy=store();legacy.setItem("devlab-fondations-c-v1",JSON.stringify({done:["f01"]}));
 const historical=remediationPlan("f01",{history:readHistory(legacy),now:5000});
 assert.equal(historical.focus,"historical");assert.deepEqual(historical.steps.map(x=>x.kind),["retest"]);
 const review={version:1,items:{f01:{at:1000,due:2000,level:1,correct:true,assisted:false}}};
 const due=remediationPlan("f01",{history:[{activity:"f01",concept:"output",kind:"test",passed:true,assisted:false}],review,now:3000});
 assert.equal(due.focus,"review-due");assert.deepEqual(due.steps.map(x=>x.kind),["review"]);assert.equal(due.steps[0].due,true);
 const passed=remediationPlan("f01",{history:[{activity:"f01",concept:"output",kind:"test",passed:true,assisted:false}],now:3000});
 assert.equal(passed.focus,"none");assert.deepEqual(passed.steps,[]);
});

test("every strategy label and assessment label is explicit in French",()=>{
 for(const action of ["check-output-reached","check-extra-output","compare-characters","trace-values","compare-value","check-types-and-format","check-result-table","check-filter","check-row-shape","check-select-columns","check-sql-types","check-cell-value","check-block","check-types","check-declaration","inspect-diagnostic","retry-runtime","compare-expected-actual","ask-explanation","boundary-comparison","rename-and-compare","parallel-trace","index-visualization","diagnostic","syntax-feedback","counterexample","targeted-exercise","independent-transfer","delayed-review"]){
  assert.ok(adviceLabel(action)&&adviceLabel(action)!=="Continue la pratique.",action);
 }
 assert.equal(adviceLabel("unknown-action"),"Continue la pratique.");
 for(const status of ["unknown","syntax-observed","concept-to-check","difficulty-observed","practice","transfer-demonstrated"])assert.ok(assessmentLabel(status),status);
 assert.equal(assessmentLabel("unknown-action"),"");
});

test("explanation ratings are shared between the workshop and Campus Play",()=>{
 const s=store();
 assert.equal(PREF_KEY,PREFERENCES_KEY);
 saveRating(s,{},"trace",true);
 assert.equal(JSON.parse(s.getItem(PREFERENCES_KEY))["test:trace"].yes,1);
 assert.equal(preferences(s)["test:trace"].yes,1);
 const saved=savePreference(s,{},"prediction","contrast",true);
 assert.equal(saved.saved,true);
 assert.equal(readPreferences(s)["prediction:contrast"].yes,1);
 const legacy=store();legacy.setItem("devlab-practice-explanations-v1",JSON.stringify({"test:trace":{yes:2,no:0}}));
 assert.equal(readPreferences(legacy)["test:trace"].yes,2);
});

test("next remediation prioritizes observed failures, then due reviews, then historical results",()=>{
 const s=store();
 observe(s,"js-access",{kind:"test",passed:false,assisted:false});
 observe(s,"js-scores",{kind:"test",passed:false,assisted:false,observation:"numeric-value"});
 const history=readHistory(s);
 const retry=nextRemediation(["js-first","js-access","js-scores"],{history,now:5000});
 assert.equal(retry.activityId,"js-scores");assert.equal(retry.focus,"test-failure");
 const review={version:1,items:{f01:{at:1000,due:2000,level:1,correct:true,assisted:false}}};
 const dueHistory=[{activity:"f01",concept:"output",kind:"test",passed:true,assisted:false}];
 assert.equal(nextRemediation(["f01","js-scores"],{history:[...history,...dueHistory],review,now:3000}).activityId,"js-scores");
 const dueOnly=nextRemediation(["f01","python-hello"],{history:dueHistory,review,now:3000});
 assert.equal(dueOnly.activityId,"f01");assert.equal(dueOnly.focus,"review-due");
 const legacy=store();legacy.setItem("devlab-fondations-c-v1",JSON.stringify({done:["f01"]}));
 const historical=nextRemediation(["f01","python-hello"],{history:readHistory(legacy),now:3000});
 assert.equal(historical.activityId,"f01");assert.equal(historical.focus,"historical");
 assert.equal(nextRemediation([],{history}),null);
 assert.equal(nextRemediation(["unknown"],{history}),null);
 assert.equal(nextRemediation("invalid",{history}),null);
});

test("remediation plan schedules a spaced code retest distinct from quiz review",()=>{
 const s=store(),t=1000000;
 recordCodeReview(s,"python-total",true,t,false);
 const history=[{activity:"python-total",concept:"function-call",kind:"test",passed:true,assisted:false}];
 const early=remediationPlan("python-total",{history,review:readReview(s),from:"subpage",now:t});
 assert.equal(early.focus,"none");assert.deepEqual(early.steps,[]);
 assert.equal(early.review.mode,"code");assert.equal(early.review.due,false);
 const due=remediationPlan("python-total",{history,review:readReview(s),from:"subpage",now:t+DAY});
 assert.equal(due.focus,"review-due");assert.deepEqual(due.steps.map(x=>x.kind),["review"]);
 assert.equal(due.steps[0].mode,"code");assert.equal(due.steps[0].due,true);assert.equal(due.steps[0].dueAt,t+DAY);
 assert.equal(due.steps[0].title,"Réévaluer avec les tests d'origine");
 assert.match(due.steps[0].href,/^\.\.\/labs\/index\.html\?exercise=python-total$/);
 assert.equal(due.review.mode,"code");assert.equal(due.review.due,true);
 const pick=nextRemediation(["python-total","js-first"],{history,review:readReview(s),now:t+DAY});
 assert.equal(pick.activityId,"python-total");assert.equal(pick.focus,"review-due");
 const s2=store();recordCodeReview(s2,"python-total",false,t,false);
 const onlyCode=remediationPlan("python-total",{history,review:readReview(s2),now:t});
 assert.equal(onlyCode.focus,"review-due");assert.deepEqual(onlyCode.steps.map(x=>x.mode),["code"]);
 recordReview(s2,readReview(s2),"python-total",false,t+1);
 const both=remediationPlan("python-total",{history,review:readReview(s2),now:t+1});
 assert.equal(both.focus,"review-due");
 assert.deepEqual(both.steps.map(x=>x.mode).sort(),["code","quiz"]);
 assert.equal(both.steps.find(x=>x.mode==="code").due,true);
 assert.equal(both.steps.find(x=>x.mode==="quiz").due,true);
 const failing=[{activity:"python-total",concept:"function-call",kind:"test",passed:false,assisted:false}];
 const retry=remediationPlan("python-total",{history:failing,review:readReview(s2),now:t+1});
 assert.equal(retry.focus,"test-failure");
 assert.equal(retry.steps.filter(x=>x.kind==="retest").length,1);
 assert.equal(retry.steps.some(x=>x.kind==="review"&&x.mode==="code"),false);
});
