import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";import vm from "node:vm";
import {lecons,langages,traceBillets,traceTotal,programmeTotal,diagnostic,nouvelEtat,etatValide,noter,avancer,bilan,lireLecons,ecrireLecons,prochaineLecon,cleLecons,reessayables} from "../campus/lecon/lecons.mjs";
import {groupePython,lireGroupePython,expliquerErreur} from "../campus/lecon/moteurs.mjs";
import {homeModel} from "../campus/play/home-model.mjs";
const js=source=>{const sorties=[];vm.runInNewContext(source,{console:{log:v=>sorties.push(String(v))}});return sorties.join("\n");};
const scene=id=>Object.values(lecons).flatMap(l=>l.scenes).find(s=>s.id===id);

test("traces are computed from the learner's values and agree with real execution",()=>{
 for(const v of [[12,5,8,3],[0,0,0,0],[7,50,1,2]]){
  const attendu=js(programmeTotal("js",v).map(l=>l.texte).join("\n"));
  for(const [lang] of langages){const t=traceTotal(v,lang);assert.equal(t.at(-1).sortie,attendu);assert.equal(t.filter(p=>p.cle==="ajout").length,v.length);assert.deepEqual(t.filter(p=>p.cle==="ajout").map(p=>p.lue),[0,1,2,3]);
   const cles=new Set(programmeTotal(lang,v).map(l=>l.cle));for(const p of t)assert.ok(cles.has(p.cle),lang+" "+p.cle);}
 }
 assert.equal(traceTotal([1,2],"python").at(-1).variables.i,1,"Python keeps the last index after the loop");assert.equal(traceTotal([1,2],"c").at(-1).variables.i,2);
 assert.equal(traceBillets([4,9]).at(-1).sortie,js(scene("suivre-billets").code("js")([4,9]).map(l=>l.texte).join("\n")));
});

test("every question's expected answer matches the program shown",()=>{
 for(const id of ["retrait"]){const s=scene(id);assert.equal(js(s.code("js").map(l=>l.texte).join("\n")),s.choix[s.bonne]);}
 assert.equal(js(scene("ordre").code("js").map(l=>l.texte).join("\n")).split("\n")[1],scene("ordre").choix[scene("ordre").bonne]);
 assert.equal(scene("case").valeurs[scene("case").bonne],8);
 for(const id of ["vrai-billets","vraie-boucle"])assert.equal(js(scene(id).code("js").map(l=>l.texte).join("\n")),scene(id).attendu);
 assert.throws(()=>js(scene("nom").code("js").map(l=>l.texte).join("\n")),/scor is not defined/);
 assert.equal(js(scene("trop-loin").code("js").map(l=>l.texte).join("\n")),"NaN");
});

test("every scene is complete in all three languages",()=>{
 for(const [id,l] of Object.entries(lecons)){
  assert.equal(new Set(l.scenes.map(s=>s.id)).size,l.scenes.length);assert.ok(l.suite===null||lecons[l.suite],id);
  for(const s of l.scenes)for(const [lang] of langages){
   if(s.type==="bug")assert.equal(s.code(lang).filter(x=>x.cle===(s.cle||"bug")).length,1,s.id+lang);
   if(s.type==="ordre")for(const c of s.cles)assert.equal(s.code(lang).filter(x=>x.cle===c).length,1);
   if(s.type==="ecrire"){assert.ok(s.indice[lang]);assert.ok(s.cas.length>=2,"a hard-coded answer must fail");assert.notEqual(s.attendu(s.cas[0]),s.attendu(s.cas[1]));}
   if(s.type==="completer")assert.equal(s.gabarit[lang].filter(Number.isInteger).length,2);
   if(s.type==="expliquer")assert.ok(s.facons.length>=3,"several distinct explanations");
  }
 }
});

test("a recognised mistake is named from the real output, an unknown one is not invented",()=>{
 const s=scene("seul-total"),v=[4,9,7,2,6],dire=n=>diagnostic(s,v,String(n));
 assert.match(dire(6),/remplacé/);assert.match(dire(22),/dernière note/);assert.match(dire(24),/première note/);assert.match(dire(10),/numéros des cases/);assert.match(dire(0),/resté à 0/);assert.match(dire(NaN),/n’existe pas/);assert.match(dire(""),/Rien/);assert.match(dire(999),/Compare les deux valeurs/);
 assert.match(diagnostic(scene("seul-prix"),[12,3],"15"),/multiplie/);
 assert.match(expliquerErreur("NameError: name 'scor' is not defined"),/« scor »/);assert.match(expliquerErreur("IndexError: list index out of range"),/taille moins 1/);assert.match(expliquerErreur("boom"),/avant la fin/);
});

test("a missed question returns once before the end and never rewrites the first result",()=>{
 const e=nouvelEtat("boucles"),n=e.file.length,q=scene("case");noter(e,q,false);noter(e,q,true);noter(e,q,false);
 assert.equal(e.file.length,n+1);assert.equal(e.file.at(-1),"case");assert.equal(e.premiers.case,false);assert.equal(reessayables.has("ecrire"),false);
 for(let i=0;i<e.file.length;i++)avancer(e);assert.equal(e.termine,true);avancer(e);assert.equal(e.position,e.file.length);
 const b=bilan("boucles",e);assert.equal(b.seul,0);assert.ok(b.aRevoir.includes(q.titre));
});

test("help and skipped scenes are never reported as unaided success",()=>{
 const e=nouvelEtat("premiers-pas");for(const s of lecons["premiers-pas"].scenes)noter(e,s,true);const plein=bilan("premiers-pas",e);assert.equal(plein.seul,plein.total);
 e.aides.push("seul-prix");e.passes.push("ordre");assert.equal(bilan("premiers-pas",e).seul,plein.total-2);
});

test("saved state round-trips and damaged state falls back to a fresh lesson",()=>{
 const m=new Map(),s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};const e=nouvelEtat("premiers-pas");avancer(e);assert.equal(ecrireLecons(s,{langage:"c",lecons:{"premiers-pas":e}}),true);assert.deepEqual(lireLecons(s),{langage:"c",lecons:{"premiers-pas":e}});
 for(const brut of ["{","null","[]",'{"langage":"cobol","lecons":{"premiers-pas":{"file":["inconnue"],"position":0}}}','{"lecons":{"premiers-pas":{"file":["ordre"],"position":9}}}']){m.set(cleLecons,brut);assert.deepEqual(lireLecons(s),{langage:"js",lecons:{}});}
 assert.equal(etatValide("premiers-pas",{file:["ordre"],position:-1}),null);assert.deepEqual(lireLecons(null).lecons,{});assert.equal(ecrireLecons({setItem(){throw Error("quota");}},{}),false);
});

test("home proposes the first lesson to beginners and leaves experienced learners where they were",()=>{
 const vide=prochaineLecon({lecons:{}}),mission={title:"Boucles",language:"c"};
 const debut=homeModel({mission,lecon:vide});assert.equal(debut.mode,"lecon");assert.equal(debut.id,"premiers-pas");assert.match(debut.label,/sans rien connaître/);
 assert.equal(homeModel({mission,lecon:vide,solved:4}).mode,"resume","existing progress wins over the beginner lesson");
 const fini={...nouvelEtat("premiers-pas"),termine:true},suite=prochaineLecon({lecons:{"premiers-pas":fini}});assert.equal(suite.id,"boucles");assert.equal(homeModel({mission,lecon:suite,solved:4}).mode,"lecon");
 assert.equal(homeModel({mission,lecon:suite,adventure:{title:"Stock"}}).title,"Stock");
 assert.equal(prochaineLecon({lecons:{"premiers-pas":fini,boucles:{...nouvelEtat("boucles"),termine:true}}}),null);
});

test("Python batch output is split per case and partial output is refused",()=>{
 assert.match(groupePython(['print("a\\n")']),/json\.loads/);
 const r=lireGroupePython("<<<campus-cas>>>\n5\n<<<campus-cas>>>\n1\n<<<campus-erreur>>>NameError: x\n",2);assert.deepEqual(r.map(x=>x.ok),[true,false]);assert.equal(r[0].sortie,"5");assert.equal(r[1].erreur,"NameError: x");assert.equal(lireGroupePython("<<<campus-cas>>>\n5",2),null);
});

test("shared palette keeps text readable on every surface it is used on",()=>{
 const css=readFileSync("campus/ui.css","utf8"),t=n=>css.match(new RegExp("--n-"+n+":(#[0-9a-f]{6})"))[1],lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2];},ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return (x+.05)/(y+.05);};
 for(const [texte,fonds] of Object.entries({encre:["fond","surface","change","change-clair","corail-clair","juste-clair","nox"],doux:["fond","surface","trait"],action:["fond","surface"],corail:["surface","fond"],"nuit-encre":["nuit","nuit-2"],"nuit-doux":["nuit","nuit-2"]}))for(const f of fonds)assert.ok(ratio(t(texte),t(f))>=4.5,texte+" / "+f+" "+ratio(t(texte),t(f)).toFixed(2));
});

test("the static first screen already shows what the home model gives a new learner",()=>{
 const html=readFileSync("campus/index.html","utf8"),d=homeModel({mission:{title:"x",language:"c"},lecon:prochaineLecon({lecons:{}})});
 for(const texte of [d.label,d.title,d.description,d.action])assert.ok(html.includes(">"+texte+"<"),texte);
 for(const [,nom,reste] of html.matchAll(/data-play-panel="(\w+)"([^>]*)>/g))assert.equal(/ hidden/.test(reste),!["home","worlds"].includes(nom),nom);
});
