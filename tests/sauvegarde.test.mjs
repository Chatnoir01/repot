import test from "node:test";import assert from "node:assert/strict";import {readdirSync,readFileSync} from "node:fs";
import {creerSauvegarde,lireSauvegarde,restaurer,resume,cleCampus,nomFichier,FORMAT,TAILLE_MAX} from "../campus/sauvegarde.mjs";
import {nouvelEtat} from "../campus/lecon/lecons.mjs";
function faux(depart={},limite=Infinity){
 const m=new Map(Object.entries(depart));
 return {get length(){return m.size;},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,removeItem:k=>m.delete(k),setItem(k,v){if([...m].reduce((s,[a,b])=>s+(a===k?0:b.length),v.length)>limite)throw new Error("QuotaExceededError");m.set(k,String(v));},tout:()=>Object.fromEntries(m)};
}
const lecon=JSON.stringify({langage:"js",lecons:{boucles:{...nouvelEtat("boucles"),position:1,termine:true}}});

test("a backup survives a round trip and leaves other sites alone",()=>{
 const avant={"devlab-lecon-v1":lecon,"devlab-projets-v1":"{\"é\":\"<b>\"}","campus.exercism.draft.python.leap":"code","autre-site":"secret"};
 const texte=JSON.stringify(creerSauvegarde(faux(avant)));assert.ok(!texte.includes("secret"));
 const lu=lireSauvegarde(texte);assert.equal(lu.ok,true);assert.ok(lu.date instanceof Date);assert.deepEqual(resume(lu.donnees),{lecons:1,notions:0,projets:0});
 const cible=faux({"devlab-play-v2":"ancien","autre-site":"reste"});assert.equal(restaurer(cible,lu.donnees),true);
 const {"autre-site":_,...attendu}=avant;assert.deepEqual(cible.tout(),{...attendu,"autre-site":"reste"});
});
test("a damaged, foreign, newer or booby-trapped file is refused with a reason",()=>{
 const f=(donnees,plus={})=>JSON.stringify({format:FORMAT,version:1,donnees,...plus});
 for(const t of ["","{","null","[]",f({}),f(null),f([]),f({"devlab-x":3}),f({"devlab-x":"1","token":"a"}),f({"devlab-a":"1"},{version:2}),f({"devlab-a":"1"},{format:"devlab-campus"}),'{"format":"campus-avancement","version":1,"donnees":{"__proto__":"x"}}'," ".repeat(TAILLE_MAX+1)]){const r=lireSauvegarde(t);assert.equal(r.ok,false,t.slice(0,80));assert.ok(r.raison.length>10);}
 assert.equal(lireSauvegarde(f({"devlab-a":"1"},{date:"hier"})).date,null);
});
test("a refused write puts the previous progress back, whole",()=>{
 const avant={"devlab-lecon-v1":lecon,"devlab-play-v2":"ok"},s=faux(avant,lecon.length+50);
 assert.equal(restaurer(s,{"devlab-lecon-v1":"x","devlab-projets-v1":"y".repeat(lecon.length+60)}),false);assert.deepEqual(s.tout(),avant);
});
test("no storage key written by Campus escapes the backup",()=>{
 const vues=new Set();
 for(const dossier of ["campus","campus/lecon","campus/play","campus/labs","campus/fondations","campus/learning-engine","campus/python","campus/universal","campus/essentiel","campus/nox","academy","academy-v4","atelier"])for(const f of readdirSync(dossier).filter(f=>/\.m?js$/.test(f)&&!/bundle/.test(f)))
  for(const m of readFileSync(dossier+"/"+f,"utf8").matchAll(/\b(?:\w*KEY|key|cle[A-Z]\w*|chapterStorageKey)\s*=\s*["'`]([^"'`$]+)/g))vues.add(m[1]);
 assert.ok(vues.has("devlab-lecon-v1")&&vues.size>=15,[...vues].join());for(const k of vues)assert.ok(cleCampus(k),k);
});
test("the file name is dated and safe",()=>assert.equal(nomFichier(new Date(2026,0,5)),"campus-avancement-2026-01-05.json"));
