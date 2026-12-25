import test from "node:test";import assert from "node:assert/strict";
import {observedKind} from "../campus/learning-engine/logic-engine.mjs";import {isObservation} from "../campus/learning-engine/error-dna.mjs";
import {assess} from "../campus/learning-engine/learning-dna.mjs";import {observe,readHistory,guidance} from "../campus/learning-engine/orchestrator.mjs";
const memoire=()=>{const d=new Map();return {getItem:k=>d.get(k)??null,setItem:(k,v)=>d.set(k,v)};};
test("the kind of a wrong output is known, storable, and never invented",()=>{
 for(const [a,b,k] of [["1\n2","1","missing-output"],["1","1\n2","extra-output"],["12","13","numeric-value"],["a b","ab","whitespace"],["oui","non","different-output"]]){assert.equal(observedKind(a,b),k);assert.ok(isObservation(k),k);}
 assert.equal(observedKind("7","7\n"),undefined);assert.equal(observedKind(undefined,"x"),undefined);assert.equal(observedKind("x",null),undefined);
});
test("a lesson mission or a Fondations test with its observation gets a precise advice",()=>{
 const s=memoire();assert.ok(observe(s,"monnaie-js",{kind:"test",passed:false,assisted:false,observation:observedKind("a b","ab")}));
 const h=readHistory(s);assert.equal(h.at(-1).observation,"whitespace");
 const vague=guidance("monnaie-js",[],{kind:"test",passed:false,concept:"arithmetic"}),precis=guidance("monnaie-js",[],{kind:"test",passed:false,concept:"arithmetic",observation:"whitespace"});assert.notEqual(precis.action,vague.action);
});
test("two different exercises solved alone reach the best level, help or a new mistake does not",()=>{
 const e=(activity,passed=true,assisted=false,kind="test")=>({activity,concept:"arithmetic",kind,passed,assisted}),etat=l=>assess(l,"arithmetic").status;
 assert.equal(etat([e("a"),e("b")]),"transfer-demonstrated");assert.equal(etat([e("a"),e("a")]),"practice");assert.equal(etat([e("a"),e("b",true,true)]),"practice");assert.equal(etat([e("a"),e("b",true,null)]),"practice");
 assert.equal(etat([e("a"),e("b",false)]),"difficulty-observed");assert.equal(etat([e("a"),e("b",false),e("b")]),"practice");assert.equal(etat([e("a"),e("b"),e("c",true,false,"prediction")]),"practice");
});
test("Fondations reads the common journal only",async()=>{
 const {historyFrom}=await import("../campus/fondations/adaptive.mjs");
 const h=historyFrom([{activity:"f07",concept:"arithmetic",kind:"test",passed:false},{activity:"js-first",concept:"function-call",kind:"test",passed:true},{activity:"f03",kind:"legacy-completed"}]);
 assert.deepEqual(h.map(x=>[x.activity,x.concept]),[["f07","integer-type"]]);
});
