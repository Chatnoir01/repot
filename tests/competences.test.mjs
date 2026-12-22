import test from "node:test";import assert from "node:assert/strict";
import {competences,niveauDe,niveaux} from "../campus/play/competences.mjs";
const trouver=(m,id)=>m.langages.flatMap(l=>l.chapitres).flatMap(g=>g.items).find(i=>i.id===id);
test("a new learner has no invented skill",()=>{const m=competences();assert.equal(m.vide,true);assert.deepEqual(m.langages,[]);assert.deepEqual(m.aReprendre,[]);});
test("only a passed code test counts as validated",()=>{
 const m=competences([{activity:"python-total",kind:"test",passed:true},{activity:"web-hero",kind:"manual"}],["f01"]);
 assert.equal(trouver(m,"python-total").niveau,"valide");assert.equal(trouver(m,"web-hero").niveau,"encours");assert.equal(trouver(m,"f01").niveau,"encours","XP or a quiz is not a validation");
 assert.deepEqual(m.langages.map(l=>l.id),["c","python","web"]);assert.equal(m.langages.find(l=>l.id==="c").valides,0);
});
test("the latest failure withdraws the validation and is listed first to redo",()=>{
 const m=competences([{activity:"python-total",kind:"test",passed:true},{activity:"python-total",kind:"test",passed:false}]);
 assert.equal(trouver(m,"python-total").niveau,"fragile");assert.equal(m.aReprendre[0].id,"python-total");assert.equal(m.aReprendre[0].due,false);assert.ok(m.aReprendre[0].href);
});
test("a due review is announced without downgrading what was validated",()=>{
 const m=competences([{activity:"python-total",kind:"test",passed:true}],[],["python-total"]);assert.equal(trouver(m,"python-total").niveau,"valide");assert.equal(m.aReprendre[0].due,true);
});
test("unknown evidence stays undiscovered and every level has a readable name",()=>{assert.equal(niveauDe("constructor"),"neuf");for(const n of ["valide","encours","fragile","neuf"])assert.ok(niveaux[n]);});
