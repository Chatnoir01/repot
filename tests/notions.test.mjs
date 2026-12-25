import test from "node:test";import assert from "node:assert/strict";
import {modeleNotions,niveauNotion,notionsProjet,appliquees,niveauxNotion,parMissions,notionMission} from "../campus/play/notions.mjs";
import {competences,noterReponse,JOUR} from "../campus/lecon/entrainement.mjs";
import {lecons,nouvelEtat} from "../campus/lecon/lecons.mjs";
import {placees,placeDe,natives} from "../campus/learning-engine/cartes.mjs";
import {projets,nouveauProjet} from "../campus/lecon/projets.mjs";
const T=Date.UTC(2026,11,1,9),neuf=()=>({comp:{},jours:[]});
const notion=(m,id)=>m.groupes.flatMap(g=>g.items).find(i=>i.id===id);
const finie=id=>({lecons:{[id]:{...nouvelEtat(id),position:1,termine:true}}});

test("a new learner has no invented skill, and every notion belongs to a lesson",()=>{
 const m=modeleNotions({lecons:{}},neuf(),{},T);assert.equal(m.vide,true);assert.deepEqual(m.aReprendre,[]);
 assert.equal(m.total,Object.keys(competences).length);assert.deepEqual(m.groupes.map(g=>g.id),Object.keys(lecons));assert.ok(m.groupes.every(g=>g.items.length));
});
test("finishing a lesson shows up, but is never presented as a success",()=>{
 const m=modeleNotions(finie("boucles"),neuf(),{},T);assert.equal(m.vide,false);assert.equal(notion(m,"boucle").niveau,"encours");assert.equal(notion(m,"fonction").niveau,"neuve");assert.equal(m.reussies+m.retenues,0);assert.deepEqual(m.aReprendre,[]);
});
test("one unaided success is a success; only spaced successes count as retained",()=>{
 const e=neuf();let t=T;noterReponse(e,"boucle",true,{maintenant:t});const niveau=()=>notion(modeleNotions(finie("boucles"),e,{},t),"boucle").niveau;assert.equal(niveau(),"reussie");
 for(let i=0;i<6;i++)noterReponse(e,"boucle",true,{maintenant:t+i+1});assert.equal(niveau(),"reussie","cramming the same day is not retention");
 t+=JOUR+10;noterReponse(e,"boucle",true,{maintenant:t});assert.equal(niveau(),"reussie");
 t+=3*JOUR+10;noterReponse(e,"boucle",true,{maintenant:t});assert.equal(niveau(),"retenue");
});
test("an error is to redo first, then a corrected variant is only in progress",()=>{
 const e=neuf();noterReponse(e,"case",false,{maintenant:T});noterReponse(e,"boucle",true,{maintenant:T-9*JOUR});
 let m=modeleNotions(finie("boucles"),e,{},T+5);assert.equal(notion(m,"case").niveau,"fragile");assert.equal(notion(m,"boucle").due,true);
 assert.deepEqual(m.aReprendre.map(i=>[i.id,i.due]),[["case",false],["boucle",true]]);
 noterReponse(e,"case",true,{premiere:false,maintenant:T+9});m=modeleNotions(finie("boucles"),e,{},T+10);assert.equal(notion(m,"case").niveau,"encours");
});
test("a project proves reuse only for accepted code written without hint or skip",()=>{
 const p={...nouveauProjet("cagnotte"),codes:{total:"code",reste:"code"},aides:["reste"]};
 assert.deepEqual([...appliquees({cagnotte:p}).keys()],["ecrire-boucle"]);
 assert.equal(appliquees({cagnotte:{...p,passes:["total"]}}).size,0);assert.equal(appliquees({cagnotte:{...p,codes:{},brouillons:{total:"code"}}}).size,0);
 const m=modeleNotions({lecons:{}},neuf(),{cagnotte:p},T);assert.equal(notion(m,"ecrire-boucle").projet,projets.cagnotte.titre);assert.equal(m.reutilisees,1);assert.equal(m.vide,false);
});
test("every written step of every project is linked to known notions",()=>{
 for(const [id,p] of Object.entries(projets)){
  const ecrites=p.scenes.filter(s=>["ecrire","page"].includes(s.type)||(s.type==="regle"&&s.id!=="reglages")).map(s=>s.id);
  assert.deepEqual(Object.keys(notionsProjet[id]).sort(),ecrites.sort(),id);
  for(const n of Object.values(notionsProjet[id]).flat())assert.ok(competences[n],id+" "+n);
 }
});
test("every level has a readable name and an existing appearance",()=>{
 for(const c of [undefined,{force:0,du:1,vu:2},{force:1,du:9,vu:2},{force:5,du:9,vu:2},{force:2,du:2,vu:2}])assert.ok(niveauxNotion[niveauNotion(c)].nom);
});
const essai=(activity,passed,assisted=false)=>({activity,kind:"test",passed,assisted}),avec=(h,e=neuf(),d={lecons:{}})=>modeleNotions(d,e,{},T,{},h);
test("a mission solved at once without help is an unaided success, any other pass is only in progress",()=>{
 let n=notion(avec([essai("monnaie-python",true)]),"ecrire-calcul");assert.deepEqual([n.niveau,n.missions],["reussie",1]);
 for(const h of [[essai("monnaie-python",true,true)],[essai("monnaie-python",false),essai("monnaie-python",true)],[essai("monnaie-python",true,null)]])assert.equal(notion(avec(h),"ecrire-calcul").niveau,"encours");
 n=notion(avec([essai("minuteur-js",false),essai("minuteur-js",true),essai("monnaie-js",true)]),"ecrire-calcul");assert.deepEqual([n.niveau,n.missions],["reussie",2]);
 assert.equal(avec([essai("monnaie-js",false)]).vide,true,"a failed mission takes nothing away and proves nothing");
});
test("missions never replace memory: no level above, no due date, no erased error",()=>{
 const h=[essai("monnaie-js",true),essai("minuteur-js",true),essai("covoiturage-js",true)],e=neuf();assert.equal(notion(avec(h),"ecrire-calcul").niveau,"reussie");
 noterReponse(e,"ecrire-calcul",false,{maintenant:T-9});assert.equal(notion(avec(h,e),"ecrire-calcul").niveau,"fragile");
 const f=neuf();f.comp["ecrire-calcul"]={force:3,du:T+JOUR,palier:2,serie:0,vu:T-JOUR};assert.equal(notion(avec([essai("monnaie-js",false)],f),"ecrire-calcul").niveau,"retenue");
});
test("missions point to real notions, and declared or predicted work is not proof",()=>{
 for(const id of placees()){const n=notionMission(id);if(n)assert.ok(competences[n],id);if(natives[id])assert.equal(competences[n].lecon,placeDe(id).lecon);}
 assert.equal(notionMission("web-hero"),null);assert.equal(notionMission("f01"),null);assert.equal(notionMission("constructor"),null);
 assert.equal(parMissions([{activity:"web-hero",kind:"manual"},{activity:"js-first",kind:"prediction",passed:true,assisted:false},{activity:"js-first",kind:"legacy-completed"},null]).size,0);assert.deepEqual(parMissions([essai("js-first",true)]).get("ecrire-fonction"),{total:1,seul:true});
});
