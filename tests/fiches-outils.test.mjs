import test from "node:test";import assert from "node:assert/strict";import vm from "node:vm";
import {fiches,nouveautes,programme} from "../campus/learning-engine/fiches-outils.mjs";
import {placees,placeDe,natives,outilsDe,missionsDe,languesMissions} from "../campus/learning-engine/cartes.mjs";
import {lecons} from "../campus/lecon/lecons.mjs";
import {practiceList,practiceById,submission,evaluatePractice} from "../campus/labs/practice.mjs";
import {foundationLessons} from "../campus/play/adventure-catalog.mjs";
import {projects} from "../campus/catalog.mjs";
import {solutions,traces} from "./solutions-activites.mjs";
const js=source=>{const s=[];vm.runInNewContext(source,{console:{log:(...v)=>s.push(v.map(String).join(" "))}},{timeout:1000});return s.join("\n");};
// node:sqlite n'existe pas dans toutes les versions de Node : sans lui, le parcours navigateur garde la preuve.
const sqlite=await import("node:sqlite").catch(()=>null);
const sql=requete=>{const db=new sqlite.DatabaseSync(":memory:");db.exec("CREATE TABLE stock (nom TEXT, quantite INTEGER); INSERT INTO stock VALUES ('Clavier',12),('Souris',3),('Ecran',0);");const r=db.prepare(requete).all().map(l=>Object.values(l));db.close();return r;};
const anciennes=placees().filter(id=>!Object.hasOwn(natives,id));

test("each tool has one complete, short sheet, and every sheet is used",()=>{
 const utiles=new Set(anciennes.flatMap(id=>outilsDe(id).map(o=>o.cle)));assert.deepEqual(new Set(Object.keys(fiches)),utiles);
 for(const [cle,x] of Object.entries(fiches)){for(const k of ["langue","nom","dit","code","rend","erreur"])assert.ok(x[k]&&typeof x[k]==="string",cle+" sans "+k);assert.ok(x.dit.length<130&&x.erreur.length<130&&x.code.split("\n").length<=14,cle);}
 for(const id of anciennes)for(const o of nouveautes(id)){const l=placeDe(id).langue;assert.equal(o.langue,l,id+" "+o.cle);}
});
test("JavaScript and SQL examples really give what the sheet shows",t=>{
 for(const [cle,x] of Object.entries(fiches))if(x.langue==="js")assert.equal(js(programme(x)),x.rend,cle);
 if(!sqlite)return t.diagnostic("SQL non exécuté : node:sqlite absent");
 for(const [cle,x] of Object.entries(fiches))if(x.langue==="sql")assert.equal(sql(x.code).map(l=>l.join(" | ")).join("\n"),x.rend,cle);
});
test("a tool is new once on the path, then only recalled",()=>{
 const vus=new Set();
 for(const lecon of Object.keys(lecons))for(const langue of languesMissions(lecon)){
  const {missions,plus}=missionsDe(lecon,langue);
  for(const id of missions)for(const o of outilsDe(id)){assert.equal(o.premiere,!vus.has(o.cle),id+" "+o.cle);vus.add(o.cle);}
  const extra=new Set();for(const id of plus)for(const o of outilsDe(id)){assert.equal(o.premiere,!vus.has(o.cle)&&!extra.has(o.cle),id+" "+o.cle);extra.add(o.cle);}
 }
 assert.deepEqual(outilsDe("inconnue"),[]);assert.deepEqual(outilsDe("constructor"),[]);
});
test("nothing an activity shows or needs is left unexplained",()=>{
 // Énoncé de départ, indices et réponse juste : tout outil repéré doit avoir sa fiche sur cette activité.
 const chercher=(id,langue,texte)=>{const annonces=new Set(outilsDe(id).map(o=>o.cle));for(const [cle,motif] of Object.entries(traces[langue]))if(motif.test(texte))assert.ok(annonces.has(cle),id+" emploie « "+cle+" » sans le présenter");return annonces;};
 for(const cle of Object.keys(fiches))if(fiches[cle].langue!=="web")assert.ok(traces[fiches[cle].langue][cle],cle+" n’est cherché nulle part");
 const lues=[];
 for(const p of practiceList()){if(!placeDe(p.id))continue;assert.ok(solutions[p.id],p.id);const texte=[p.starter,solutions[p.id],p.language==="sql"?"":p.hints.join("\n")].join("\n"),annonces=chercher(p.id,p.language,texte);for(const cle of annonces)assert.match(texte,traces[p.language][cle],p.id+" annonce « "+cle+" » pour rien");lues.push(p.id);}
 for(const p of projects.filter(p=>p.track==="js")){for(const cle of chercher(p.id,"js",p.files["main.js"]+"\n"+solutions[p.id]))assert.match(p.files["main.js"]+solutions[p.id],traces.js[cle],p.id+" "+cle);lues.push(p.id);}
 for(const l of foundationLessons){if(!placeDe(l.id)||["pointeurs"].includes(placeDe(l.id).lecon))continue;const net=(l.starter+"\n"+l.solution).replace(/\\n"/g,'"');chercher(l.id,"c",net);lues.push(l.id);}
 assert.equal(lues.length,anciennes.length-8-4,"pointeurs (8) et pages web (4) sont vérifiés autrement");
});
test("reference answers pass the real checks of each activity",t=>{
 for(const p of practiceList()){
  if(!placeDe(p.id))continue;const code=solutions[p.id];
  if(p.language==="javascript"||p.language==="js")assert.equal(evaluatePractice(p,{ok:true,output:js(submission(practiceById(p.id),code))+"\n"}).status,"passed",p.id);
  else if(p.language==="sql"){if(!sqlite){t.diagnostic("SQL non exécuté : node:sqlite absent");continue;}assert.equal(evaluatePractice(p,{ok:true,tables:[{values:sql(code)}]}).status,"passed",p.id);}
 }
 assert.equal(js(solutions["js-access"]+"\nconsole.log(acces(18), acces(17))"),"autorisé refusé");assert.equal(js(solutions["js-scores"]+"\nconsole.log(mention(16), mention(10), mention(9))"),"excellent réussi à revoir");assert.equal(js(solutions["js-cart"]+"\nconsole.log(totalPanier([5, 10, 3]), totalPanier([]))"),"18 0");
});
