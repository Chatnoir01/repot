import test from "node:test";import assert from "node:assert/strict";
import {courseFor,shouldTeach,teachers} from "../campus/play/course.mjs";
import {directory} from "../campus/essentiel/directory.mjs";
import {chooseRound} from "../campus/play/game.mjs";
test("each native activity has a teaching page with three approaches and course references",()=>{for(const r of directory()){const c=courseFor(r.id);assert.ok(c,r.id);assert.equal(c.approaches.length,3,r.id);assert.ok(c.readings.length,r.id);for(const a of c.approaches){assert.ok(a.blocks.length>=2,r.id+" "+a.id);assert.ok(a.name);}}assert.equal(courseFor("unknown"),null);});
test("pilot courses use distinct pedagogical examples rather than just rephrasing a quiz",()=>{for(const id of ["f01","f08","f14","c-functions"]){const c=courseFor(id);assert.ok(c.authored);const examples=c.approaches.map(a=>a.blocks.find(b=>b.type==="code").body);assert.equal(new Set(examples).size,3);assert.ok(c.approaches[2].blocks.some(b=>b.type==="trace"));}assert.equal(teachers.length,3);});
test("new knowledge is taught first, active recall is not preceded by the answer",()=>{assert.equal(shouldTeach(),true);assert.equal(shouldTeach({review:true}),false);assert.equal(shouldTeach({known:true}),false);assert.equal(shouldTeach({completed:true}),false);assert.deepEqual(chooseRound("c",null).map(q=>q.id),["f01","f02","f03"]);});
