import test from "node:test";import assert from "node:assert/strict";
import {ONBOARD_KEY,ONBOARD_SEEN,readOnboarded,saveOnboarded,resetOnboarding,shouldShowOnboarding} from "../campus/play/onboarding.mjs";
const memory=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
test("onboarding round-trips and resets",()=>{
 const s=memory();assert.equal(readOnboarded(s),false);
 assert.equal(saveOnboarded(s),true);assert.equal(readOnboarded(s),true);
 assert.equal(resetOnboarding(s),true);assert.equal(readOnboarded(s),false);
});
test("onboarding shows only on a first visit without progress",()=>{
 const s=memory();
 assert.equal(shouldShowOnboarding({storage:s}),true);
 assert.equal(shouldShowOnboarding({storage:s,hasProgress:true}),false);
 saveOnboarded(s);
 assert.equal(shouldShowOnboarding({storage:s}),false);
 assert.equal(shouldShowOnboarding({storage:s,hasProgress:true}),false);
 assert.equal(shouldShowOnboarding({storage:s,force:true}),true);
});
test("corrupt or blocked storage never breaks onboarding",()=>{
 const corrupt=memory();corrupt.setItem(ONBOARD_KEY,"{bad");
 assert.equal(readOnboarded(corrupt),false);
 assert.equal(shouldShowOnboarding({storage:corrupt}),true);
 const blocked={getItem(){throw new Error("blocked")},setItem(){throw new Error("blocked")},removeItem(){throw new Error("blocked")}};
 assert.equal(readOnboarded(blocked),false);
 assert.equal(saveOnboarded(blocked),false);
 assert.equal(resetOnboarding(blocked),false);
 assert.equal(shouldShowOnboarding({storage:blocked}),false);
 assert.equal(shouldShowOnboarding({storage:blocked,force:true}),true);
});
test("the stored marker is exact, not truthy",()=>{
 const s=memory();s.setItem(ONBOARD_KEY,JSON.stringify({seen:true}));
 assert.equal(readOnboarded(s),false);
 s.setItem(ONBOARD_KEY,ONBOARD_SEEN);assert.equal(readOnboarded(s),true);
});
