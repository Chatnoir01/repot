import test from "node:test";
import assert from "node:assert/strict";
import {directory} from "../campus/essentiel/directory.mjs";
import {filterNative} from "../campus/universal/native-library.mjs";
const rows=directory();
test("skill filters select only activities teaching that skill",()=>{
 const found=filterNative(rows,()=> "new",{skill:"loops"});
 assert.deepEqual(found.map(r=>r.id),["f14","f15","f23","f24","python-collatz","python-sum-of-multiples","js-collatz","python-armstrong"]);
});
test("adventure mode excludes manual web and code mode includes only executable tests",()=>{
 assert.equal(filterNative(rows,()=> "new",{mode:"adventure",language:"web"}).length,0);
 assert.equal(filterNative(rows,()=> "new",{mode:"code"}).length,91);
});
test("project mode is editorially scoped, not every small coding task",()=>{
 assert.deepEqual(filterNative(rows,()=> "new",{mode:"project",language:"c"}).map(r=>r.id),["f18","f35","f36","f37","f38","f39","c-budget"]);
});
import {activities,activityState} from "../campus/learning-engine/orchestrator.mjs";
import {courseFor} from "../campus/play/course.mjs";
import {adventureById} from "../campus/play/adventure-catalog.mjs";
import {discoveryFor,discoveryHref,learningEntry,modeCounts,skills} from "../campus/learning-engine/activity-discovery.mjs";
test("all 61 canonical activities have a real course, correct modes and valid prerequisites",()=>{
 assert.equal(rows.length,activities().length);
 for(const r of rows){
  assert.ok(skills.some(s=>s.id===r.skill),r.id);
  assert.ok(courseFor(r.id),r.id);
  assert.equal(r.modes.includes("adventure"),!!adventureById(r.id));
  assert.equal(r.modes.includes("code"),r.validation==="test");
  assert.equal(r.modes.includes("visual"),r.validation==="manual");
  for(const p of r.prerequisites)assert.ok(rows.some(x=>x.id===p),r.id);
  for(const mode of r.modes)assert.ok(discoveryHref(r,mode).startsWith("../"),r.id);
 }
 assert.equal(discoveryFor("constructor"),null);
 assert.equal(discoveryFor("missing"),null);
});
test("deep links resolve only actual supported activities",()=>{
 assert.deepEqual(learningEntry(new URLSearchParams("lesson=f14")),{mode:"lesson",id:"f14"});
 assert.deepEqual(learningEntry(new URLSearchParams("adventure=python-total")),{mode:"adventure",id:"python-total"});
 assert.equal(learningEntry(new URLSearchParams("adventure=web-hero")),null);
 assert.equal(learningEntry(new URLSearchParams("lesson=__proto__")),null);
 assert.equal(discoveryHref(rows.find(r=>r.id==="web-hero"),"code"),null);
});
test("facets count matching rows without multiplying activities or modifying proof",()=>{
 const history=[{activity:"f14",kind:"test",passed:true,assisted:false}],before=structuredClone(history);
 const stateFor=id=>activityState(history,id).status;
 const base=filterNative(rows,stateFor,{skill:"loops",level:"practice"});
 assert.equal(modeCounts(base).course,8);
 assert.equal(modeCounts(base).adventure,8);
 assert.equal(modeCounts(base).code,8);
 assert.equal(modeCounts(base).visual,0);
 assert.deepEqual(filterNative(rows,stateFor,{skill:"loops",status:"passed",mode:"course"}).map(r=>r.id),["f14"]);
 assert.deepEqual(history,before);
});
test("search also finds the canonical skill name",()=>{
 const found=filterNative(rows,()=> "new",{query:"pointeurs mémoire"});
 assert.deepEqual(found.map(r=>r.id),["f31","f32","f33"]);
});
