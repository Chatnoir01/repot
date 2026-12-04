import test from "node:test";
import assert from "node:assert/strict";
import {summarizeLearning,nextActivity} from "../campus/essentiel/dashboard.mjs";
const rows=[{id:"a",language:"c"},{id:"b",language:"c"},{id:"c",language:"python"},{id:"d",language:"sql"},{id:"e",language:"web"},{id:"f",language:"js"}];
test("dashboard counts distinguish tests, manual work and historical results",()=>{
 const statuses={a:"passed",b:"retry",c:"new",d:"previous",e:"practised",f:"unknown"};
 const s=summarizeLearning(rows,id=>statuses[id]);
 assert.deepEqual([s.total,s.attempted,s.passed,s.retry,s.new,s.previous,s.practised],[6,4,1,1,2,1,1]);
 assert.equal(s.byLanguage.c.total,2);assert.equal(s.byLanguage.c.passed,1);assert.equal(s.byLanguage.c.retry,1);
});
test("empty catalog does not invent activity or results",()=>{
 const s=summarizeLearning([],()=>{throw Error("unreachable")});
 assert.equal(s.total,0);assert.equal(s.attempted,0);assert.deepEqual(s.byLanguage,{});
});
test("every registered activity is represented by exactly one status",()=>{
 for(const status of ["passed","retry","new","previous","practised"]){
  const s=summarizeLearning(rows,()=>status);
  assert.equal(s[status],rows.length);assert.equal(s.passed+s.retry+s.new+s.previous+s.practised,s.total);
 }
});

test("next activity prioritizes retry, then historical review, then untouched work",()=>{
 const states={a:"new",b:"previous",c:"retry",d:"passed",e:"practised",f:"passed"};
 assert.deepEqual(nextActivity(rows,id=>states[id]),{row:rows[2],status:"retry"});
 states.c="passed";assert.deepEqual(nextActivity(rows,id=>states[id]),{row:rows[1],status:"previous"});
 states.b="passed";assert.deepEqual(nextActivity(rows,id=>states[id]),{row:rows[0],status:"new"});
 states.a="practised";assert.equal(nextActivity(rows,id=>states[id]),null);
 assert.equal(nextActivity([],()=>{throw Error("unreachable")}),null);
});
test("unknown state is not treated as a completed activity",()=>{
 assert.deepEqual(nextActivity(rows.slice(0,1),()=>"unknown"),{row:rows[0],status:"new"});
});
