import test from "node:test";import assert from "node:assert/strict";
import {recordReview,readReview,dueMissions,normalizeReview,recordCodeReview,dueCodeReviews,codeReviewId,DAY,ASSISTED_DELAY,REVIEW_KEY} from "../campus/play/review.mjs";
const store=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}};
test("incorrect answers are due now, correct answers after a day, then 3 and 7 days",()=>{const s=store(),t=1000000;let r=recordReview(s,readReview(s),"f08",false,t);assert.equal(dueMissions(r.state,t)[0].id,"f08");r=recordReview(s,r.state,"f08",true,t+1);assert.equal(dueMissions(r.state,t+DAY).length,0);assert.equal(dueMissions(r.state,t+1+DAY).length,1);const early=recordReview(s,r.state,"f08",true,t+2);assert.equal(early.state.items.f08.due,t+1+DAY);r=recordReview(s,early.state,"f08",true,t+1+DAY);assert.equal(r.state.items.f08.due,t+1+4*DAY);r=recordReview(s,r.state,"f08",true,t+1+4*DAY);assert.equal(r.state.items.f08.due,t+1+11*DAY);assert.deepEqual(readReview(s),r.state);});
test("review prioritizes mistakes, keeps language filters and ignores corrupted IDs",()=>{const s=store();let r=recordReview(s,readReview(s),"f08",true,0);r=recordReview(s,r.state,"sql-stock",false,DAY);assert.deepEqual(dueMissions(r.state,DAY).map(q=>q.id),["sql-stock","f08"]);assert.deepEqual(dueMissions(r.state,DAY,"c").map(q=>q.id),["f08"]);assert.equal(recordReview(s,r.state,"unknown",true,DAY).saved,false);assert.equal(recordReview(null,r.state,"f14",false,DAY).saved,false);s.setItem(REVIEW_KEY,"bad json");assert.deepEqual(readReview(s),{version:1,items:{}});assert.deepEqual(normalizeReview({version:1,items:{fake:{at:0,due:0,correct:false,level:0}}}).items,{});});

test("assisted recall stays due soon without advancing independent recall interval",()=>{const s=store(),t=1000000;let r=recordReview(s,readReview(s),"f08",true,t,true);assert.equal(r.state.items.f08.assisted,true);assert.equal(r.state.items.f08.level,0);assert.equal(r.state.items.f08.due,t+600000);r=recordReview(s,r.state,"f08",true,t+600000,false);assert.equal(r.state.items.f08.level,1);assert.equal(r.state.items.f08.due,t+600000+DAY);assert.equal(r.state.items.f08.assisted,false);assert.deepEqual(readReview(s),r.state);});

test("code test results schedule spaced re-evaluation separately from quiz recall",()=>{
 const s=store(),t=1000000;
 let r=recordCodeReview(s,"js-first",false,t,false);
 assert.equal(r.saved,true);assert.equal(codeReviewId("js-first"),"code:js-first");
 assert.equal(r.state.items["code:js-first"].due,t);assert.equal(r.state.items["code:js-first"].level,0);
 assert.deepEqual(dueCodeReviews(r.state,t).map(x=>x.id),["js-first"]);
 assert.deepEqual(dueMissions(r.state,t).map(q=>q.id),[]);
 r=recordCodeReview(s,"js-first",true,t+1000,false);
 assert.equal(r.state.items["code:js-first"].level,1);assert.equal(r.state.items["code:js-first"].due,t+1000+DAY);
 assert.equal(dueCodeReviews(r.state,t+1000+DAY-1).length,0);
 assert.deepEqual(dueCodeReviews(r.state,t+1000+DAY).map(x=>x.id),["js-first"]);
 const assisted=recordCodeReview(s,"python-total",true,t+2000,true);
 assert.equal(assisted.state.items["code:python-total"].level,0);assert.equal(assisted.state.items["code:python-total"].due,t+2000+ASSISTED_DELAY);
 const quiz=recordReview(s,r.state,"js-first",false,t+3000);
 assert.equal(quiz.state.items["js-first"].correct,false);
 assert.equal(quiz.state.items["code:js-first"].correct,true);
 assert.equal(recordCodeReview(s,"unknown",true,t).saved,false);
 assert.equal(recordCodeReview(s,"web-hero",true,t).saved,false);
 assert.equal(recordCodeReview(s,"js-first","yes",t).saved,false);
 assert.equal(recordCodeReview(null,"js-first",true,t).saved,false);
 const raw={version:1,items:{"code:web-hero":{at:0,due:0,level:0,correct:false},"code:unknown":{at:0,due:0,level:0,correct:false},"code:js-first":{at:0,due:0,level:0,correct:false}}};
 assert.deepEqual(Object.keys(normalizeReview(raw).items),["code:js-first"]);
});
