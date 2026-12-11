import test from "node:test";import assert from "node:assert/strict";
import {directory,languages} from "../campus/essentiel/directory.mjs";
import {pathModel,coverage,chapterDone} from "../campus/play/pathway.mjs";
test("all five pathways are a complete nonduplicating projection of the native directory",()=>{const ids=languages.flatMap(l=>pathModel([],[],l.id).groups.flatMap(g=>g.items.map(r=>r.id)));assert.deepEqual([...ids].sort(),directory().map(r=>r.id).sort());assert.equal(new Set(ids).size,ids.length);const c=coverage();assert.equal(c.activities,c.quizzes);assert.equal(c.activities,c.alternatives);assert.equal(c.practiceVariants,111);});
test("quiz evidence is not code validation and failed code has priority",()=>{let p=pathModel([],["f01"],"c");assert.equal(p.quiz,1);assert.equal(p.passed,0);assert.equal(p.next.id,"f01");p=pathModel([{activity:"f01",kind:"test",passed:true},{activity:"f15",kind:"test",passed:false}],["f01"],"c");assert.equal(p.passed,1);assert.equal(p.next.id,"f15");assert.equal(pathModel([],[],"unknown").total,0);assert.equal(pathModel([{activity:"web-hero",kind:"manual"}],[],"web").manual,1);});

test("each world has a numbered route with named chapters and distinct evidence states",()=>{const expected={c:42,python:20,js:16,sql:13,web:4};for(const l of languages){const p=pathModel([],[],l.id),route=p.groups.flatMap(g=>g.items);assert.equal(route.length,expected[l.id]);assert.deepEqual(route.map(r=>r.number),route.map((_,i)=>i+1));assert.ok(route.every(r=>r.objectives?.length===2&&r.evidence==="new"));assert.ok(p.groups.every(g=>g.id&&g.items.length<=6));}const c=pathModel([{activity:"f01",kind:"test",passed:true},{activity:"f03",kind:"test",passed:false}],["f01","f02"],"c");const byId=id=>c.groups.flatMap(g=>g.items).find(r=>r.id===id);assert.equal(byId("f01").evidence,"passed");assert.equal(byId("f02").evidence,"quiz");assert.equal(byId("f03").evidence,"retry");assert.equal(c.next.id,"f03");const web=pathModel([{activity:"web-hero",kind:"manual"}],[],"web");assert.equal(web.groups[0].items[0].evidence,"practised");assert.equal(web.passed,0);});
test("routes start with foundations and recommend available prerequisites before dependent activities",()=>{assert.equal(pathModel([],[],"python").next.id,"python-hello");assert.equal(pathModel([],[],"js").next.id,"js-first");assert.equal(pathModel([],[],"sql").next.id,"sql-stock");assert.equal(pathModel([],[],"web").next.id,"web-hero");for(const l of languages){const p=pathModel([],[],l.id),route=p.groups.flatMap(g=>g.items),positions=new Map(route.map((r,i)=>[r.id,i]));for(const r of route)for(const id of r.prerequisites)assert.ok(positions.get(id)<positions.get(r.id),r.id+" after "+id);}});

test("recommendations distinguish code failures, predictions and due review from mastery",()=>{
 const h=[{activity:"js-first",kind:"test",passed:true},{activity:"js-access",kind:"prediction",passed:false},{activity:"js-scores",kind:"test",passed:false}];
 let p=pathModel(h,["js-first","js-access"],"js");
 assert.equal(p.recommendations[0].kind,"prerequisite-review");assert.equal(p.next.id,"js-access");assert.equal(p.recommendations[1].item.id,"js-scores");assert.equal(p.recommendations[1].action,"code");assert.equal(p.passed,1);
 p=pathModel([...h,{activity:"js-access",kind:"prediction",passed:true},{activity:"js-scores",kind:"test",passed:true}],["js-first","js-access"],"js",["js-first","f01"]);
 assert.equal(p.next.id,"js-first");assert.equal(p.recommendations[0].kind,"scheduled-review");assert.ok(p.recommendations.every(r=>r.item.language==="js"));
 assert.equal(pathModel([{activity:"js-access",kind:"prediction",passed:false}],[],"js").recommendations[0].kind,"prediction-review");
 assert.equal(pathModel([{activity:"js-access",kind:"prediction",passed:false},{activity:"js-access",kind:"prediction",passed:true}],[],"js").next.id,"js-first");
});
test("a chapter is done only when every step has a pass or a declared practice",()=>{
 const p=pathModel([],[],"web"),ids=p.groups[0].items.map(i=>i.id);
 assert.equal(chapterDone(p.groups[0]),false);
 assert.equal(chapterDone(pathModel(ids.map(activity=>({activity,kind:"manual"})),[],"web").groups[0]),true);
 assert.equal(chapterDone({items:[],completed:0}),false);
 const partial=pathModel([{activity:ids[0],kind:"manual"}],[],"web");
 assert.equal(chapterDone(partial.groups[0]),ids.length===1);
});
