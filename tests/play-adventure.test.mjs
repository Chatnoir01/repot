import test from "node:test";import assert from "node:assert/strict";
import {casesFor,grade,firstFunctionFeedback,readSession,saveSession,foundationAssembly,resumeSession} from "../campus/play/adventure-logic.mjs";
const source="int doubler(int n){return n*2;}";
test("inline C validation requires every real result and rejects wrong or incomplete runs",()=>{const cases=casesFor(source);assert.ok(cases.length>=3);assert.equal(grade(source,{ok:true,results:[]}).status,"inconclusive");assert.equal(grade(source,{ok:true,results:cases.map(c=>({ok:true,exitCode:0,stdout:c.expected}))}).status,"passed");assert.equal(grade(source,{ok:true,results:cases.map(()=>({ok:true,exitCode:0,stdout:"999"}))}).status,"failed");assert.equal(grade(source,{ok:true,results:cases.map(c=>({ok:true,exitCode:1,stdout:c.expected}))}).status,"inconclusive");assert.deepEqual(casesFor(""),[]);});
test("adventure checkpoint validates storage and preserves source",()=>{let raw;const s={getItem:()=>raw,setItem:(k,v)=>raw=v};assert.equal(readSession(s).step,0);assert.equal(saveSession(s,{step:2,source}),true);assert.deepEqual(readSession(s),{step:2,source});raw=JSON.stringify({step:99,source:[]});assert.equal(readSession(s).step,0);assert.equal(saveSession(null,{step:2,source}),false);});

import {adventures,adventureVariants,foundationById} from "../campus/play/adventure-catalog.mjs";import {journey} from "../campus/play/adventure-logic.mjs";import {registry,checkOrder,readPlay,saveWin} from "../campus/play/game.mjs";import {projectMap} from "../campus/catalog.mjs";import {practiceById} from "../campus/labs/practice.mjs";
test("all adventures reuse canonical projects, lessons or labs and distinct mission variants",()=>{assert.equal(adventures.length,91);assert.equal(adventureVariants.length,182);assert.equal(new Set(registry.map(q=>q.id)).size,registry.length);for(const a of adventures){const p=projectMap[a.id],lab=practiceById(a.id),l=foundationById(a.id);assert.ok(p||lab||l);if(a.id!=="f39")assert.ok(casesFor(readSession(null,a.id).source,a.id).length);else assert.deepEqual(casesFor(readSession(null,a.id).source,a.id),[]);assert.equal(checkOrder(a.puzzle.id,a.puzzle.initial).correct,false);assert.equal(checkOrder(a.puzzle.id,a.puzzle.lines.map((_,i)=>i)).correct,true);}});
test("adventure checkpoints are independent and legacy C session remains readable",()=>{const m=new Map(),s={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};saveSession(s,{step:2,source},"c-functions");saveSession(s,{step:1,source:"let a=1;"},"js-first");assert.equal(readSession(s,"c-functions").source,source);assert.equal(readSession(s,"js-first").step,1);assert.equal(readSession(s,"c-budget").step,0);assert.equal(readSession(s,"unknown"),null);assert.equal(saveSession(s,{step:99,source},"c-functions"),false);assert.equal(journey(s,[]).length,91);saveWin(s,readPlay(s),"js-first:order:v1");assert.equal(journey(s,readPlay(s).solved).find(a=>a.id==="js-first").earned,1);});
test("JavaScript grades only complete actual test reports",()=>{const id="js-first",source="function doubler(n){return n*2;}";const cases=casesFor(source,id);assert.equal(grade(source,{ok:true,tests:[]},id).status,"inconclusive");assert.equal(grade(source,{ok:true,tests:cases.map(c=>({label:c.label,ok:true,expected:c.expected,got:c.expected}))},id).status,"passed");});

test("hint assistance persists across reload without changing historical sessions",()=>{const m=new Map(),s={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};assert.equal(saveSession(s,{step:2,source,assisted:true},"js-first"),true);assert.equal(readSession(s,"js-first").assisted,true);assert.equal(readSession(s,"c-functions").assisted,undefined);});

test("laboratory adapters use canonical exercise submissions and reject wrong or incomplete reports",()=>{for(const a of adventures.filter(a=>practiceById(a.id))){const p=practiceById(a.id),source=p.starter,cases=casesFor(source,a.id);assert.equal(readSession(null,a.id).source,source);assert.equal(cases[0].source,source+(p.check.suffix||""));assert.equal(grade(source,{ok:false,error:"timeout"},a.id).status,"inconclusive");assert.equal(grade(source,{ok:true,truncated:true},a.id).status,"inconclusive");const result=p.check.kind==="sql-rows"?{ok:true,tables:[{values:p.check.expected}]}:{ok:true,output:p.check.expected};assert.equal(grade(source,result,a.id).status,"passed");assert.equal(grade(source,{ok:true,output:"wrong",tables:[]},a.id).status,"failed");}});

test("stock assembly uses only the exact verified component sources, never the reference prefix",()=>{const components=new Map(),get=id=>components.get(id);const final=foundationById("f39");assert.equal(foundationAssembly(get).ready,false);assert.deepEqual(casesFor(final.starter,"f39"),[]);for(const id of ["f35","f36","f37"]){const source=foundationById(id).solution;components.set(id,{source,verifiedSource:source});}const ready=foundationAssembly(get);assert.equal(ready.ready,true);assert.ok(casesFor(final.starter,"f39",ready).every(c=>c.source.startsWith(ready.prefix)));components.get("f35").source+="\n/* changed */";assert.equal(foundationAssembly(get).ready,false);assert.deepEqual(casesFor(final.starter,"f39",foundationAssembly(get)),[]);});
test("all integrated C foundations reuse their exact canonical cases",()=>{for(const a of adventures.filter(a=>a.foundation&&a.id!=="f39")){const l=foundationById(a.id),cases=casesFor(l.solution,a.id);assert.equal(cases.length,l.tests.length);assert.equal(grade(l.solution,{ok:true,results:cases.map(c=>({ok:true,exitCode:0,stdout:c.expected}))},a.id).status,"passed");assert.equal(grade(l.solution,{ok:true,results:[]},a.id).status,"inconclusive");}});

test("a completed assembly must be revalidated when any verified component changes",()=>{const sessions=new Map();for(const id of ["f35","f36","f37"]){const source=foundationById(id).solution;sessions.set(id,{step:3,source,verifiedSource:source});}const get=id=>sessions.get(id);const prefix=foundationAssembly(get).prefix;sessions.set("f39",{step:3,source:foundationById("f39").solution,verifiedAssembly:prefix});assert.equal(resumeSession("f39",get).step,3);sessions.get("f35").source+="\n/* changed */";assert.equal(resumeSession("f39",get).step,2);sessions.get("f35").verifiedSource=sessions.get("f35").source;assert.equal(resumeSession("f39",get).step,2);assert.equal(resumeSession("f36",get).step,3);});

import {insertEditorToken} from "../campus/editor-keyboard.mjs";

test("the JavaScript keys wrap selected code, place the caret and persist the edited draft",()=>{
 const editor=Object.assign(new EventTarget(),{
  value:"return n",selectionStart:7,selectionEnd:8,selectionDirection:"backward",
  setRangeText(value,start,end){
   this.value=this.value.slice(0,start)+value+this.value.slice(end);
   this.setSelectionRange(start+value.length,start+value.length);
  },
  setSelectionRange(start,end,direction){
   this.selectionStart=start;
   this.selectionEnd=end;
   this.selectionDirection=direction;
  }
 });
 const storage=new Map(),sessionStore={getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)};
 let saves=0;
 editor.addEventListener("input",()=>{
  saves++;
  saveSession(sessionStore,{step:2,source:editor.value},"js-first");
 });
 insertEditorToken(editor,"(",")");
 assert.equal(editor.value,"return (n)");
 assert.deepEqual([editor.selectionStart,editor.selectionEnd,editor.selectionDirection],[8,9,"backward"]);
 editor.setSelectionRange(editor.value.length,editor.value.length);
 insertEditorToken(editor,"[","]");
 assert.equal(editor.value,"return (n)[]");
 assert.equal(editor.selectionStart,11);
 assert.equal(editor.selectionEnd,11);
 assert.equal(readSession(sessionStore,"js-first").source,editor.value);
 editor.disabled=true;
 insertEditorToken(editor,";");
 assert.equal(saves,2);
});

test("the first JavaScript function turns a failing test into a concrete next step",()=>{
 const source="function doubler(n){return n;}";
 const tests=casesFor(source,"js-first").map((item,i)=>({label:item.label,expected:String(item.expected),got:String([4,0,-3][i]),ok:i===1}));
 const feedback=firstFunctionFeedback(grade(source,{ok:true,tests},"js-first"));
 assert.match(feedback,/1 test réussi sur 3/);
 assert.match(feedback,/doubler\(4\).*\nRésultat attendu : 8\. Résultat obtenu : 4\./);
 assert.match(feedback,/ligne return.*relance les tests/);
 tests[0].got="undefined";
 assert.match(firstFunctionFeedback(grade(source,{ok:true,tests},"js-first")),/aucune valeur \(undefined\).*\n.*return.*console\.log/);
 assert.match(firstFunctionFeedback({status:"inconclusive",error:"SyntaxError: Unexpected token\nprivate stack"}),/JavaScript n’a pas pu lire/);
 assert.doesNotMatch(firstFunctionFeedback({status:"inconclusive",error:"SyntaxError: Unexpected token\nprivate stack"}),/private stack/);
 assert.match(firstFunctionFeedback({status:"inconclusive",error:"ReferenceError: doubler is not defined"}),/function doubler\(n\)/);
});

test("the Python cart exercise identifies the failing call in the adventure too",()=>{
 const id="python-total",draft=readSession(null,id).source;
 const report=grade(draft,{ok:true,output:"12\n9\n14\n"},id);
 assert.equal(report.status,"failed");
 assert.match(report.feedback,/total\(9, 0\)/);
});

import {cCorrection} from "../campus/exercise-correction.mjs";

test("the C adventure corrections reuse the curriculum and preserve the assembly contract",()=>{
 const available=adventures.filter(adventure=>adventure.language==="c");
 assert.equal(available.length,42);
 for(const adventure of available){
  const lesson=foundationById(adventure.id);
  const correction=lesson?cCorrection(lesson):projectMap[adventure.id].correction;
  assert.ok(correction.source.trim(),adventure.id);
  assert.notEqual(correction.source,readSession(null,adventure.id).source,adventure.id);
  assert.ok(correction.explanation||correction.keyIdea,adventure.id);
 }
 const assembly=cCorrection(foundationById("f39"));
 assert.match(assembly.source,/return transferer\(stock,n,de,vers,q\)/);
 assert.match(assembly.context,/trois composants validés/);
 assert.doesNotMatch(assembly.source,/int transferer\(/);
});

import {runInNewContext} from "node:vm";
import {cartFailure} from "../campus/play/adventure-logic.mjs";
import {cartListCase} from "../campus/cart-references.mjs";

test("the cart uses the adapted list test and explains the first failed addition",()=>{
 const id="js-cart",draft=readSession(null,id).source;
 const solution=draft.replace("total += 1;","total += prixUnitaire;");
 const evaluate=source=>{
  const tests=casesFor(source,id).map(check=>{
   const got=runInNewContext(source+"\n"+check.expression,{console:{log(){}}},{timeout:200});
   return {label:check.label,ok:got===check.expected,expected:String(check.expected),got:String(got)};
  });
  return grade(source,{ok:true,tests},id);
 };
 const incorrect=evaluate(draft);
 assert.equal(incorrect.status,"failed");
 assert.match(cartFailure(incorrect),/attendu : 18.*obtenu : 3/is);
 assert.match(cartFailure(incorrect),/chaque tour/);
 const passed=evaluate(solution);
 assert.equal(passed.status,"passed");
 assert.equal(passed.checks.length,5);
 assert.equal(passed.checks.find(check=>check.label===cartListCase.label).got,"10");
});
