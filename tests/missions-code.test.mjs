import test from "node:test";import assert from "node:assert/strict";import vm from "node:vm";
import {missionsCode,sceneMission,lireBrouillons,ecrireBrouillon,cleMissions,lireAidees,noterAidee,cleAidees} from "../campus/lecon/missions-code.mjs";
import {natives,missionsDe} from "../campus/learning-engine/cartes.mjs";
import {activities,activityState,observe,readHistory} from "../campus/learning-engine/orchestrator.mjs";
import {competences} from "../campus/lecon/entrainement.mjs";
import {explicationsPour} from "../campus/lecon/explications.mjs";
import {diagnostic,lecons} from "../campus/lecon/lecons.mjs";
const js=source=>{const s=[];vm.runInNewContext(source,{console:{log:v=>s.push(String(v))}},{timeout:3000});return s.join("\n");};
const jouer=(s,code)=>s.cas.map(v=>{try{return js(s.assemble("js",v,code));}catch(e){return "erreur "+e.message;}});
const boite=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};

test("every written mission is placed, complete, and practises a notion of its own lesson",()=>{
 assert.deepEqual(new Set(Object.values(natives).map(n=>n.base)),new Set(Object.keys(missionsCode)));
 for(const [id,{base,lecon,langue}] of Object.entries(natives)){
  const s=sceneMission(id);assert.equal(competences[s.notion]?.lecon,lecon,id);assert.ok(explicationsPour({notion:s.notion,type:"ecrire"}),id);
  for(const k of ["solution","indice","depart"])assert.equal(typeof s[k][langue],"string",id+" "+k);assert.ok(s.titre&&s.texte&&s.erreur&&s.symboles.length,id);assert.ok(s.cas.length>=3,id);if(langue==="python")assert.ok(!s.symboles.some(x=>/[{};]/.test(x)),id);assert.ok(new Set(s.cas.map(s.attendu)).size>=2,id);
  assert.ok((s.reparer?s.depart:s.piege)[langue],id+" sans réponse fausse connue");assert.equal(s.reparer===true,Boolean(s.depart[langue].trim()),id);
 }
 assert.equal(sceneMission("constructor"),null);
});
test("solutions pass every case, plausible mistakes are refused and named",()=>{
 for(const base of Object.keys(missionsCode)){
  const s=sceneMission(base+"-js"),attendus=s.cas.map(s.attendu);assert.deepEqual(jouer(s,s.solution.js),attendus,base);
  const faux=jouer(s,(s.reparer?s.depart:s.piege).js),i=faux.findIndex((x,k)=>x!==attendus[k]);assert.ok(i>=0,base+" accepte sa réponse fausse");
  assert.doesNotMatch(diagnostic(s,s.cas[i],faux[i]),/Compare les deux valeurs/,base+" n’explique pas son erreur courante : "+s.cas[i]+" → "+faux[i]);
 }
});
test("the first mission of each lesson is a repair, so nobody starts from a blank page",()=>{
 for(const l of ["premiers-pas","conditions","combiner","boucles","tant-que","pile","objets"])for(const g of ["js","python",...(["boucles","objets"].includes(l)?["c"]:[])]){const [premiere,...autres]=missionsDe(l,g).missions.filter(x=>Object.hasOwn(natives,x));assert.equal(premiere,missionsDe(l,g).missions[0]);assert.equal(sceneMission(premiere).reparer,true,l);assert.ok(autres.every(x=>!sceneMission(x).reparer));}
 assert.equal(missionsDe("pile","c").missions.length,3);assert.ok(lecons.pile);
});
test("multiplying without the sign and recursion are really required",()=>{
 const s=sceneMission("fois-python");assert.equal(s.exige.ok(s.solution.python),true);assert.equal(s.exige.ok("def fois(a, b):\n    return a * b"),false);assert.equal(s.exige.ok("def fois(a, b):\n    return a"),false);assert.equal(sceneMission("paire-js").exige.ok("function paire(n) { return 1; }"),false);
});
test("results are kept per language, outside the old catalogue, and drafts survive",()=>{
 const s=boite();assert.equal(activities().length,95);assert.equal(observe(s,"monnaie-python",{kind:"test",passed:true,assisted:false}),true);
 assert.equal(activityState(readHistory(s),"monnaie-python").status,"passed");assert.equal(activityState(readHistory(s),"monnaie-js").status,"new");
 assert.equal(ecrireBrouillon(s,"monnaie-python","rendu = 1"),true);assert.deepEqual(lireBrouillons(s),{"monnaie-python":"rendu = 1"});
 for(const b of ["{","[]","null",'{"inconnue":"x","monnaie-js":3}']){s.setItem(cleMissions,b);assert.deepEqual(lireBrouillons(s),{});}
});
test("a hint or a failed try is remembered after leaving the page",()=>{
 const s=boite();assert.deepEqual(lireAidees(s),[]);noterAidee(s,"fois-js");noterAidee(s,"fois-js");assert.deepEqual(lireAidees(s),["fois-js"]);for(const b of ["{","{}",'["inconnue",3]']){s.setItem(cleAidees,b);assert.deepEqual(lireAidees(s),[]);}
});
