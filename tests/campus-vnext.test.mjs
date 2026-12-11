import test from "node:test";
import assert from "node:assert/strict";
import {directory,languages} from "../campus/essentiel/directory.mjs";
import {chooseRound,missions} from "../campus/play/game.mjs";
import {filterNative} from "../campus/universal/native-library.mjs";
import {objectiveFor} from "../campus/play/mission-objectives.mjs";
import {nextActivity} from "../campus/essentiel/dashboard.mjs";

const prediction=(activity,passed=true,assisted=false)=>({activity,kind:"prediction",passed,assisted});
const tested=(activity,passed=true)=>({activity,kind:"test",passed,assisted:false});
const guided=(language,history=[],solved=[])=>chooseRound(language,{version:2,solved},3,{mode:"guided",history});
const ids=qs=>qs.map(q=>q.id);

test("guided worlds begin with their prerequisite-free introductory mission",()=>{
 for(const [world,id] of [["c","f01"],["python","python-hello"],["js","js-first"],["sql","sql-stock"],["web","web-hero"]]){
  assert.deepEqual(ids(guided(world)),[id],world);
 }
});
test("guided progress uses recent independent evidence, never historical XP alone",()=>{
 assert.deepEqual(ids(guided("python",[],["python-hello"])),["python-hello"]);
 assert.deepEqual(ids(guided("python",[prediction("python-hello",true,true)])),["python-hello"]);
 assert.deepEqual(ids(guided("python",[prediction("python-hello")])),["python-total","python-two-fer"]);
 assert.deepEqual(ids(guided("python",[prediction("python-hello"),prediction("python-hello",false)],["python-hello"])),["python-hello"]);
 assert.deepEqual(ids(guided("python",[tested("python-hello"),tested("python-hello",false)],["python-hello"])),["python-hello"]);
});
test("guided picks available practice without blocking free exploration",()=>{
 assert.deepEqual(ids(guided("sql",[tested("sql-stock")])),["sql-total","sql-like","sql-in"]);
 assert.deepEqual(ids(guided("web",[{activity:"web-hero",kind:"manual"}])),["web-cards","web-profile"]);
 assert.equal(guided("invalid").length,0);
 assert.equal(chooseRound("sql",null).length,3);
 assert.equal(missions.length,directory().length);
});
test("the complete directory has editorial difficulty and combines it with native filters",()=>{
 const rows=directory();
 assert.equal(rows.length,95);
 for(const row of rows)assert.ok(["intro","practice","advanced"].includes(row.level),row.id);
 assert.equal(rows.find(r=>r.id==="f01").level,"intro");
 assert.equal(rows.find(r=>r.id==="f39").level,"advanced");
 const filtered=filterNative(rows,()=>"new",{language:"python",level:"intro",status:"new"});
 assert.ok(filtered.length>0);
 assert.ok(filtered.every(r=>r.language==="python"&&r.level==="intro"));
 assert.equal(filterNative(rows,()=>"new",{level:"not-real"}).length,0);
});
test("dashboard recommends a ready foundation before a dependent activity",()=>{
 const rows=directory().filter(r=>r.language==="python");
 assert.equal(nextActivity(rows,()=>"new").row.id,"python-hello");
 assert.equal(nextActivity(rows,id=>id==="python-hello"?"passed":"new").row.id,"python-total");
});

import {quizEvidence} from "../campus/play/guided-round.mjs";
import {roundSummary} from "../campus/play/round-summary.mjs";
import {levels,levelFor} from "../campus/learning-engine/activity-levels.mjs";

test("every prerequisite exists and the whole graph is acyclic; all roots are introductory",()=>{
 const rows=directory(),known=new Set(rows.map(r=>r.id)),completed=new Set();
 const visit=(id,stack=new Set())=>{
  assert.ok(known.has(id),id);assert.ok(!stack.has(id),"cycle "+id);
  if(completed.has(id))return;
  const prereqs=objectiveFor(id).prerequisites;
  if(!prereqs.length)assert.equal(levelFor(id),"intro");
  for(const parent of prereqs)visit(parent,new Set([...stack,id]));
  completed.add(id);
 };
 rows.forEach(r=>visit(r.id));
 assert.equal(completed.size,95);
 for(const level of levels)assert.ok(rows.some(r=>r.level===level.id));
 for(const l of languages)assert.ok(guided(l.id).length);
});
test("bounded journal fallback never overrides newer negative evidence or assistance",()=>{
 const review={"f01":{correct:true,assisted:false},"f02":{correct:true,assisted:true}};
 assert.equal(quizEvidence([],review)("f01").ready,true);
 assert.equal(quizEvidence([],review)("f02").ready,false);
 assert.equal(quizEvidence([prediction("f01",false)],review)("f01").ready,false);
 assert.equal(quizEvidence([tested("f01",false)],review)("f01").ready,false);
 assert.equal(quizEvidence([prediction("f01",true,null)],review)("f01").ready,false);
});
test("series summary separates skipped, assisted, wrong, independent and optional transfer evidence",()=>{
 const round=missions.slice(0,4),outcomes=new Map([[round[0].id,{correct:true,assisted:false}],[round[1].id,{correct:true,assisted:true}],[round[2].id,{correct:false,assisted:false}]]);
 const transfer=new Map([[round[0].id,true],[round[2].id,false]]);
 const summary=roundSummary(round,outcomes,transfer);
 assert.deepEqual([summary.independent,summary.assisted,summary.incorrect,summary.skipped,summary.correct,summary.total],[1,1,1,1,2,4]);
 assert.deepEqual(summary.items.map(x=>x.transfer),[true,null,false,null]);
 assert.ok(summary.items.every(x=>x.href));
});

test("the study world persists separately from XP and rejects unknown values",async()=>{
 const {readStudyWorld,saveStudyWorld}=await import("../campus/play/guided-round.mjs");
 const data=new Map(),storage={getItem:key=>data.get(key),setItem:(k,v)=>data.set(k,v)};
 assert.equal(readStudyWorld(storage),"c");
 assert.equal(saveStudyWorld(storage,"python"),true);
 assert.equal(readStudyWorld(storage),"python");
 assert.equal(saveStudyWorld(storage,"unknown"),false);
 assert.equal(readStudyWorld(storage),"python");
 assert.equal(readStudyWorld(null),"c");
 assert.equal(saveStudyWorld(null,"js"),false);
});

import {pathModel} from "../campus/play/pathway.mjs";
test("the skill map shows recent prediction difficulty instead of an old XP medal",()=>{
 const find=(events,id)=>pathModel(events,["f01"],"c").groups.flatMap(g=>g.items).find(r=>r.id===id);
 assert.equal(find([prediction("f01"),prediction("f01",false)],"f01").evidence,"prediction-retry");
 assert.equal(find([prediction("f01",true,true)],"f01").evidence,"quiz-assisted");
 assert.equal(find([tested("f01"),prediction("f01",false)],"f01").evidence,"passed");
 assert.equal(find([tested("f01"),prediction("f01",false)],"f01").prediction,"incorrect");
});

import {orderNative} from "../campus/universal/native-library.mjs";
test("library starts with the five language entry points then ascending editorial difficulty",()=>{
 const rows=directory(),ordered=orderNative(rows),rank=id=>levels.findIndex(l=>l.id===id);
 assert.deepEqual(new Set(ordered.slice(0,5).map(r=>r.language)),new Set(languages.map(l=>l.id)));
 assert.ok(ordered.slice(0,5).every(r=>!objectiveFor(r.id).prerequisites.length));
 assert.ok(ordered.every((r,i)=>!i||rank(r.level)>=rank(ordered[i-1].level)));
 assert.deepEqual(new Set(ordered.map(r=>r.id)),new Set(rows.map(r=>r.id)));
});
