import test from "node:test";
import assert from "node:assert/strict";
import {courseFor} from "../campus/play/course.mjs";
import {directory} from "../campus/essentiel/directory.mjs";
test("each lesson includes an individual reasoning card and a formative checkpoint in every approach",()=>{
 for(const r of directory()){
  const c=courseFor(r.id);
  assert.ok(c.approaches[0].blocks.some(b=>b.type==="reasoning"&&b.items.length===2),r.id);
  for(const a of c.approaches)assert.equal(a.blocks.at(-1).type,"checkpoint",r.id);
 }
});
import {formativeQuestion,formativeResult,createFormativeMemory} from "../campus/play/formative-check.mjs";
import {reasoningFor} from "../campus/play/reasoning-notes.mjs";
test("reasoning prompts are specific and checkpoint variants exist for all 285 approaches",()=>{
 const notes=new Set();
 for(const row of directory()){
  const note=reasoningFor(row.id);assert.ok(note.every(s=>s.length>20),row.id);
  notes.add(note[0]);
  for(let method=0;method<5;method++){
   const q=formativeQuestion(row.id,method),next=formativeQuestion(row.id,method,1);
   assert.ok(q&&q.code&&q.explanation,row.id);assert.notEqual(q.id,next.id);
   assert.equal(formativeResult(q,q.correct).correct,true);
   assert.equal(formativeResult(q,(q.correct+1)%q.options.length).correct,false);
  }
 }
 assert.equal(notes.size,directory().length);
 assert.equal(reasoningFor("__proto__"),null);
 assert.equal(formativeQuestion("unknown",0),null);
});
test("formative state is isolated, rejects invalid answers, preserves a checked result and resets on next example",()=>{
 const m=createFormativeMemory(),q=formativeQuestion("f14",0),other=formativeQuestion("f14",1);
 assert.deepEqual(m.check(0,q),{attempt:0,choice:null,checked:false});
 assert.equal(m.choose(0,-1,q).choice,null);
 m.choose(0,q.correct,q);assert.equal(m.check(0,q).checked,true);
 assert.equal(m.choose(0,(q.correct+1)%3,q).choice,q.correct);
 assert.equal(m.get(1).checked,false);
 m.choose(1,other.correct,other);m.check(1,other);
 assert.deepEqual(m.next(0),{attempt:1,choice:null,checked:false});
 assert.equal(m.get(1).checked,true);
 assert.equal(formativeResult(q,3),null);
});
test("initial checkpoint answers do not all occupy the same choice across activities",()=>{
 const positions=new Set(directory().map(row=>formativeQuestion(row.id,0).correct));
 assert.equal(positions.size,3);
});
