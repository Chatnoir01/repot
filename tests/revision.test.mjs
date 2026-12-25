import test from "node:test";import assert from "node:assert/strict";
import {listeRevision,lienQuiz} from "../campus/play/revision.mjs";
import {noterReponse,JOUR} from "../campus/lecon/entrainement.mjs";
import {missions} from "../campus/play/game.mjs";
import {placees} from "../campus/learning-engine/cartes.mjs";
import {activity} from "../campus/learning-engine/orchestrator.mjs";
import {modeleChemin} from "../campus/play/chemin.mjs";
const T=1.8e12,finie=(...ids)=>({lecons:Object.fromEntries(ids.map(id=>[id,{termine:true}]))}),neuf=()=>({comp:{},jours:[]});
const revue=items=>({version:1,items:Object.fromEntries(Object.entries(items).map(([id,x])=>[id,{at:T-2*JOUR,due:T-JOUR,level:1,correct:true,assisted:false,...x}]))});
const lire=x=>listeRevision({maintenant:T,...x}),ids=r=>r.liste.map(i=>i.id);
test("nothing done, nothing to review",()=>{const r=lire({});assert.deepEqual(r.liste,[]);assert.equal(r.depart,null);assert.equal(modeleChemin().seance,null);});
test("errors come first, then due dates, then notions never trained",()=>{
 const e=neuf();noterReponse(e,"ecrire-calcul",true,{maintenant:T-5*JOUR});noterReponse(e,"case",false,{maintenant:T-9});noterReponse(e,"variable",true,{maintenant:T-9});
 const r=lire({donnees:finie("premiers-pas","boucles"),entrainement:e});assert.deepEqual(r.liste.slice(0,2).map(i=>[i.id,i.raison]),[["case","erreur"],["ecrire-calcul","prevue"]]);assert.ok(r.liste.slice(2).every(i=>i.raison==="nouvelle"));assert.ok(!ids(r).includes("variable"),"retained for now");assert.equal(r.depart.href,"lecon/index.html?s=jour");
});
test("an old quiz on a notion already listed does not make a second line",()=>{
 const r=lire({donnees:finie("boucles"),revue:revue({f25:{}})});assert.ok(ids(r).includes("ecrire-boucle"));assert.ok(!ids(r).includes("f25"));assert.equal(new Set(ids(r)).size,r.total);assert.deepEqual(r.quiz,[]);
});
test("training a notion after the old date settles it, training before does not",()=>{
 const e=neuf(),d=finie("boucles");noterReponse(e,"ecrire-boucle",true,{maintenant:T-1000});assert.ok(!ids(lire({donnees:d,entrainement:e,revue:revue({f25:{}})})).includes("f25"));
 assert.ok(ids(lire({donnees:d,entrainement:e,revue:revue({f25:{at:T-500,due:T-100,correct:false}})})).includes("f25"),"a later error comes back");
});
test("exercises of a lesson not taken yet keep their own link",()=>{
 let r=lire({revue:revue({"sql-stock":{}})});assert.deepEqual(r.liste.map(i=>[i.id,i.type,i.raison,i.href]),[["sql-stock","quiz","prevue",lienQuiz("sql-stock")]]);assert.equal(r.depart.quiz,true);
 r=lire({revue:revue({"code:js-first":{correct:false,due:T-2*JOUR,level:0}}),historique:[{activity:"js-first",kind:"test",passed:false,assisted:false}]});
 assert.equal(r.total,1);assert.deepEqual([r.liste[0].type,r.liste[0].raison],["exercice","erreur"]);assert.ok(!r.liste[0].href.includes("revoir="),"code is reviewed by writing code");
});
test("no due activity is lost, and nothing is written",()=>{
 const tout=revue(Object.fromEntries(missions.flatMap(q=>[[q.id,{}],...(activity(q.id)?.mode==="test"?[["code:"+q.id,{}]]:[])]))),avant=JSON.stringify(tout),r=lire({revue:tout});assert.deepEqual([...ids(r)].sort(),missions.map(q=>q.id).sort());assert.equal(JSON.stringify(tout),avant);assert.ok(placees().length>0);
});
test("the home card and the progress page give the same number",()=>{
 const donnees=finie("premiers-pas"),r=lire({donnees,revue:revue({"sql-stock":{}})}),carte=modeleChemin(donnees,neuf(),T,{},{},[],r).seance;assert.match(carte.detail,new RegExp("^"+r.total+" notions à revoir, dont 1 dans d’autres exercices"));assert.equal(carte.href,"lecon/index.html?s=jour");
 const seul=lire({revue:revue({"sql-stock":{}})}),c2=modeleChemin({lecons:{}},neuf(),T,{},{},[],seul).seance;assert.equal(c2.action,"Réviser");assert.equal(c2.href,lienQuiz("sql-stock"));
});
test("work finished in an older version is not shown as an error",()=>{
 const historique=[{activity:"f05",kind:"legacy-completed"},{activity:"js-first",kind:"test",passed:false,assisted:false}];assert.deepEqual(ids(lire({historique})),["js-first"]);
});
test("the button starts with the first line",()=>{
 const r=lire({donnees:finie("boucles"),revue:revue({"sql-stock":{correct:false}})});assert.equal(r.liste[0].id,"sql-stock");assert.equal(r.depart.href,lienQuiz("sql-stock"));
});
