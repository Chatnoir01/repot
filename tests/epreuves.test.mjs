import test from "node:test";import assert from "node:assert/strict";import vm from "node:vm";
import {epreuves,problemes,problemesDe,commencer,rendreProbleme,lireEpreuves,ecrireEpreuves,demontrees,bilanEpreuve,cleEpreuves} from "../campus/lecon/epreuves.mjs";
import {competences,noterReponse} from "../campus/lecon/entrainement.mjs";import {lecons} from "../campus/lecon/lecons.mjs";
import {modeleNotions} from "../campus/play/notions.mjs";import {modeleChemin} from "../campus/play/chemin.mjs";
const jouer=source=>{const lignes=[];vm.runInNewContext(source,{console:{log:(...a)=>lignes.push(a.join(" "))}},{timeout:1000});return lignes.join("\n");};
const memoire=()=>{const d=new Map();return {getItem:k=>d.get(k)??null,setItem:(k,v)=>d.set(k,v)};};

test("chaque problème réussit avec sa solution et refuse le piège sur un cas non montré",()=>{
 for(const [id,p] of Object.entries(problemes))for(const v of p.variantes.filter(v=>v.type==="probleme"&&v.solution.js)){
  const sorties=code=>v.cas.map(c=>jouer(v.assemble("js",c,code))),attendus=v.cas.map(v.attendu);
  assert.deepEqual(sorties(v.solution.js),attendus,id+" "+v.titre);
  const piege=sorties(v.pieges.js);assert.equal(piege[0],attendus[0],v.titre+" : le piège réussit l’exemple");assert.notDeepEqual(piege,attendus,v.titre+" : les cas cachés refusent le piège");
 }
});
test("les épreuves ne demandent que des notions vues avant, et plusieurs variantes existent",()=>{
 const ordre=Object.keys(lecons);
 for(const [id,e] of Object.entries(epreuves)){assert.ok(lecons[e.apres],id);
  for(const p of e.problemes){assert.ok(problemes[p].variantes.length>=2,p);
   for(const n of problemes[p].notions)assert.ok(ordre.indexOf(competences[n].lecon)<=ordre.indexOf(e.apres),p+" "+n);
   for(const v of problemes[p].variantes)for(const l of (problemes[p].langues||e.langues).filter(l=>l!=="web"))assert.ok(v.solution[l]&&v.pieges[l],v.titre+" "+l);}
  for(const l of e.langues)assert.ok(problemesDe(id,l).length>=2,id+" "+l);}
 assert.ok(problemesDe("donnees","c").includes("fiches"),"les structures en C");assert.ok(problemesDe("donnees","c").includes("croiser"));
});
test("on ne rend qu’une fois, et recommencer change chaque problème",()=>{
 const e={};commencer(e,"bases","js",()=>0);const avant={...e.bases.variantes};
 assert.equal(rendreProbleme(e,"bases","seuil",false,10),true);assert.equal(rendreProbleme(e,"bases","seuil",true,20),false);assert.equal(e.bases.resultats.seuil.reussi,false);
 commencer(e,"bases","python",()=>0);for(const p of epreuves.bases.problemes)assert.notEqual(e.bases.variantes[p],avant[p],p);
 assert.equal(rendreProbleme(e,"bases","seuil",true,30),true);assert.equal(e.bases.resultats.seuil.reussi,true);
});
test("la sauvegarde se relit et refuse les valeurs abîmées",()=>{
 const s=memoire(),e={};commencer(e,"sql","sql",()=>.9);e.sql.cours.brouillons.trouver="SELECT";rendreProbleme(e,"sql","trouver",true,5);assert.ok(ecrireEpreuves(s,e));assert.deepEqual(lireEpreuves(s),e);
 for(const brut of ["{","[]","null",'{"sql":5}','{"inconnue":{}}'])assert.deepEqual(lireEpreuves({getItem:()=>brut}),{},brut);
 s.setItem(cleEpreuves,JSON.stringify({sql:{resultats:{trouver:{reussi:"oui",date:1,langue:"sql"},autre:{reussi:true,date:1,langue:"sql"}},variantes:{trouver:99},cours:{langue:"sql",position:0}}}));
 assert.deepEqual(lireEpreuves(s),{sql:{resultats:{},variantes:{},cours:null}});
});
test("maîtrisée demande la durée et l’épreuve ; un échec plus récent retire la preuve",()=>{
 const jour=86400000,T=1e12,comp={comp:{},jours:[],seances:0},e={},notion=(t=T+30*jour)=>modeleNotions({lecons:{}},comp,{},t,e).groupes.flatMap(g=>g.items).find(i=>i.id==="ecrire-tantque");
 commencer(e,"bases","js",()=>0);rendreProbleme(e,"bases","repeter",true,T);assert.equal(notion().niveau,"neuve");assert.ok(notion().epreuve);
 let t=T;for(let i=0;i<3;i++){noterReponse(comp,"ecrire-tantque",true,{maintenant:t});t=comp.comp["ecrire-tantque"].du;}
 assert.equal(notion(T).niveau,"maitrisee");
 commencer(e,"bases","js");rendreProbleme(e,"bases","repeter",false,T+jour);assert.equal(notion(T).niveau,"retenue");assert.equal(demontrees(e).has("ecrire-tantque"),false);
});
test("le chemin place chaque épreuve et montre son résultat",()=>{
 const e={};let m=modeleChemin({lecons:{}},undefined,Date.now(),{},e);assert.equal(m.epreuves.length,5);assert.match(m.epreuves[0].detail,/Sans aide/);
 commencer(e,"web","web");assert.equal(bilanEpreuve(e,"web").enCours,true);for(const p of epreuves.web.problemes)rendreProbleme(e,"web",p,true);
 m=modeleChemin({lecons:{}},undefined,Date.now(),{},e);const w=m.epreuves.find(x=>x.id==="web");assert.equal(w.etat,"finie");assert.match(w.detail,/2 problèmes sur 2 réussis/);
});
