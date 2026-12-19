import test from "node:test";import assert from "node:assert/strict";
import {courseFor,shouldTeach,teachers} from "../campus/play/course.mjs";
import {directory} from "../campus/essentiel/directory.mjs";
import {cartPrices} from "../campus/play/cart-demo.mjs";
import {chooseRound} from "../campus/play/game.mjs";
test("each native activity has a teaching page with five approaches and course references",()=>{for(const r of directory()){const c=courseFor(r.id);assert.ok(c,r.id);assert.equal(c.approaches.length,5,r.id);assert.ok(c.readings.length,r.id);for(const a of c.approaches){assert.ok(a.blocks.length>=2,r.id+" "+a.id);assert.ok(a.name);}}assert.equal(courseFor("unknown"),null);});
test("pilot courses use distinct pedagogical examples rather than just rephrasing a quiz",()=>{for(const id of ["f01","f08","f14","c-functions","js-first","js-cart"]){const c=courseFor(id);assert.ok(c.authored);const examples=c.approaches.slice(0,3).map(a=>a.blocks.find(b=>b.type==="code").body);assert.equal(new Set(examples).size,3);assert.ok(c.approaches[2].blocks.some(b=>b.type==="trace"));}assert.equal(teachers.length,5);});
test("new knowledge is taught first, active recall is not preceded by the answer",()=>{assert.equal(shouldTeach(),true);assert.equal(shouldTeach({review:true}),false);assert.equal(shouldTeach({known:true}),false);assert.equal(shouldTeach({completed:true}),false);assert.deepEqual(chooseRound("c",null).map(q=>q.id),["f01","f02","f03"]);});

test("every course declares observable objectives, prerequisite links and limits of its evidence",()=>{const rows=directory(),ids=new Set(rows.map(r=>r.id));for(const r of rows){const c=courseFor(r.id);assert.ok(Array.isArray(c.objectives)&&c.objectives.length>=2,r.id+" objectives");assert.ok(Array.isArray(c.prerequisites),r.id+" prerequisites");assert.ok(c.prerequisites.every(p=>ids.has(p.id)&&p.id!==r.id),r.id);assert.ok(c.evidence?.quiz&&c.evidence?.practice&&c.evidence?.limit,r.id);assert.ok(c.approaches.some(a=>a.id==="contrast")&&c.approaches.some(a=>a.id==="transfer"),r.id+" distinct approaches");}});

test("prerequisites are acyclic and editorial fragments remain distinct across all five worlds",()=>{const rows=directory();const done=new Set(),active=new Set();function visit(id){assert.ok(!active.has(id),"cycle "+id);if(done.has(id))return;active.add(id);for(const p of courseFor(id).prerequisites)visit(p.id);active.delete(id);done.add(id);}for(const r of rows)visit(r.id);assert.equal(done.size,95);const contrast=new Set(),transfer=new Set();for(const r of rows){const c=courseFor(r.id);contrast.add(c.approaches[3].blocks[0].body);transfer.add(c.approaches[4].blocks[0].body);assert.notEqual(c.approaches[3].blocks[0].body,c.approaches[4].blocks[0].body);assert.match(c.evidence.limit,r.language==="web"?/manuelle/:/cas prévus/);}assert.equal(contrast.size,95);assert.equal(transfer.size,95);});

test("the cart accepts decimal prices as exact cents and rejects invalid input",()=>{
 assert.deepEqual(cartPrices("5\n10\n3,50\n0.10"),[500,1000,350,10]);
 assert.deepEqual(cartPrices(""),[]);
 for(const invalid of ["-1","1.999","1e2","3 + 2","2\n\n3","1\n".repeat(13)])assert.equal(cartPrices(invalid),null);
});

import {learningExerciseRoute} from "../campus/play/learning-flow.mjs";
import {formativeQuestion} from "../campus/play/formative-check.mjs";
import {visualLabFor} from "../campus/labs/visual-engine.mjs";

test("every native activity has a manipulation and adaptive exercise in Learn",()=>{
 for(const item of directory()){
  assert.ok(visualLabFor(item.id),item.id);
  const first=formativeQuestion(item.id,0,0),second=formativeQuestion(item.id,1,1);
  assert.ok(first&&second,item.id);
  assert.ok(first.explanation&&second.explanation,item.id);
 }
 assert.equal(learningExerciseRoute(true,0),"complete");
 assert.equal(learningExerciseRoute(false,0),"support");
 assert.equal(learningExerciseRoute(false,1),"support-or-later");
 assert.equal(learningExerciseRoute(true,2),"complete");
});
