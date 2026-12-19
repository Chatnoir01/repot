import test from "node:test";
import assert from "node:assert/strict";
import {chapterStorageKey,newProgress,readProgress,questionFor,traceOrder,exercises,codeResult,testProgram,reviewDelay,reviewState,recordReviewResult} from "../campus/python/boucles.mjs";

test("the Python loop trace and independent questions agree, including a zero quantity",()=>{
 assert.deepEqual(traceOrder([]),[]);
 assert.deepEqual(traceOrder([[300,2],[400,1]]).map(({before,after})=>[before,after]),[[0,600],[600,1000]]);
 for(let attempt=0;attempt<8;attempt++){
  const question=questionFor(attempt);
  assert.equal(question.options[question.correct],traceOrder(question.rows).at(-1).after);
  assert.notDeepEqual(question.rows,questionFor(attempt+1).rows);
 }
});

test("incomplete or mistyped execution cannot become a passed exercise",()=>{
 const marker="__campus_python_boucles__=";
 const task=exercises.project;
 const expected=task.cases.map(item=>item.expected);
 const result={ok:true,output:marker+JSON.stringify(expected)+"\n"};
 assert.ok(codeResult(task,result).every(item=>item.ok));
 const wrong={...result,output:marker+JSON.stringify(["1000",...expected.slice(1)])};
 assert.equal(codeResult(task,wrong)[0].ok,false);
 assert.equal(codeResult(task,{...result,output:result.output+result.output}),null);
 assert.equal(codeResult(task,{...result,truncated:true}),null);
 assert.match(testProgram(task,task.starter),/total_commande\(\*_campus_args\)/);
});

test("the chapter resumes with distinct drafts and completion requires an assessed transfer",()=>{
 const state={...newProgress(),stage:4,mistakes:1,drafts:{project:"project",transfer:"transfer"},completed:true};
 const storage={getItem(key){assert.equal(key,chapterStorageKey);return JSON.stringify(state);}};
 assert.equal(readProgress(storage,chapterStorageKey).completed,false);
 state.transferAttempts=1;
 assert.deepEqual(readProgress(storage,chapterStorageKey),state);
 assert.deepEqual(readProgress({getItem(){throw Error();}},chapterStorageKey),newProgress());
});

test("the cold review opens at 48 hours and keeps first evidence separate from retry success",()=>{
 const start=Date.UTC(2026,11,14,9);
 const due=start+reviewDelay;
 const state={...newProgress(),stage:4,completed:true,completedAt:start,transferAttempts:1};
 const failing=exercises.review.cases.map((_,index)=>({ok:index===1}));
 const passing=exercises.review.cases.map(()=>({ok:true}));
 assert.deepEqual(reviewState(state,due-1),{status:"waiting",dueAt:due});
 recordReviewResult(state,passing,due-1);
 assert.equal(state.reviewAttempts,0);
 assert.deepEqual(reviewState(state,due),{status:"due",dueAt:due});
 recordReviewResult(state,failing,due);
 recordReviewResult(state,passing,due+60000);
 recordReviewResult(state,passing,due+120000);
 assert.equal(state.reviewFirstScore,1);
 assert.equal(state.reviewAttempts,2);
 assert.equal(state.reviewPassedAt,due+60000);
 assert.equal(state.transferAttempts,1);
 assert.deepEqual(reviewState(state,due+120000),{status:"passed",dueAt:due});
 const storage={getItem:()=>JSON.stringify(state)};
 assert.deepEqual(readProgress(storage,chapterStorageKey),state);
});

test("old completion data is preserved without fabricating a prior cold review",()=>{
 const progress=readProgress({getItem:()=>JSON.stringify({stage:4,transferAttempts:1,completed:true})},chapterStorageKey);
 assert.equal(progress.completed,true);
 assert.equal(progress.reviewAttempts,0);
 assert.deepEqual(reviewState(progress),{status:"unplanned",dueAt:null});
});
