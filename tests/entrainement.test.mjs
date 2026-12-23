import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";import vm from "node:vm";
import {competences,competencesDe,question,creerSeance,planifier,lireEntrainement,ecrireEntrainement,noterReponse,marquerJour,semaine,aRevoir,cleEntrainement,LONGUEUR,JOUR} from "../campus/lecon/entrainement.mjs";
import {lecons} from "../campus/lecon/lecons.mjs";
import {balisesFermees,accoladesFermees,simple} from "../campus/lecon/entrainement-web.mjs";
import {expliquerErreur} from "../campus/lecon/moteurs.mjs";
import {modeleChemin} from "../campus/play/chemin.mjs";
let affiches=[];const bac=vm.createContext({console:{log:v=>affiches.push(String(v))}}),js=(source,timeout)=>{affiches=[];vm.runInContext("(()=>{"+source+"\n})()",bac,timeout?{timeout}:{});return affiches.join("\n");};
const graines=Array.from({length:150},(_,i)=>i*7717+13),texte=l=>l.map(x=>x.texte).join("\n"),toutes=f=>{for(const id of Object.keys(competences))for(const p of [1,2,3])for(const g of graines)f(question(id,p,g),id+" "+p+" "+g);};
const vide=()=>({comp:{},jours:[]});

test("every lesson has skills to practise and every skill belongs to a lesson",()=>{
 for(const id of Object.keys(lecons))assert.ok(competencesDe(id).length>=2,id);for(const c of Object.values(competences))assert.ok(lecons[c.lecon]);
});

test("the expected answer is what the displayed program really prints",()=>{
 let n=0;toutes((q,ou)=>{if(!q.code||q.langue)return;n++;assert.equal(js(texte(q.code("js"))),q.reponse,ou);for(const l of q.langues||["python","c"])assert.ok(q.code(l).length>1,ou);if(q.langues)assert.throws(()=>q.code("c"),/moteur/,"never a wrong C result");});assert.ok(n>2000);
});

test("choices are distinct, contain the answer once and explain known confusions",()=>{
 toutes((q,ou)=>{
  assert.ok(q.titre,ou);if(q.type!=="choix")return;
  assert.equal(new Set(q.choix).size,q.choix.length,ou+" "+q.choix);assert.ok(q.choix.length>=3,ou);assert.equal(q.choix[q.bonne],q.reponse,ou);
  assert.ok(q.choix.some((c,i)=>i!==q.bonne&&q.pourquoi(c)),ou+" aucune erreur expliquée");assert.equal(q.pourquoi(q.reponse),"",ou);
 });
});

test("code to assemble is solvable from its pieces, and no answer passes by luck",()=>{
 toutes((q,ou)=>{
  if(q.type!=="construire")return;const reste=[...q.jetons];for(const j of q.solution){const i=reste.indexOf(j);assert.ok(i>=0,ou+j);reste.splice(i,1);}assert.ok(reste.length>=1,ou);
  assert.notEqual(q.attendu(q.cas[0]),q.attendu(q.cas[1]),ou+" : une réponse fixe passerait");if(q.langue)return;
  for(const v of q.cas)assert.equal(js(q.assemble("js",v,q.solution.join(" "))),q.attendu(v),ou);
  const signe=q.solution.findIndex(j=>["+","-","*","<"].includes(j)),autre=q.jetons.find(j=>["+","-","*",">"].includes(j)&&j!==q.solution[signe]);
  if(autre&&Number(ou.split(" ").at(-1))<60000)assert.ok(q.cas.some(v=>{try{return js(q.assemble("js",v,q.solution.with(signe,autre).join(" ")),40)!==q.attendu(v);}catch{return true;}}),ou+" mauvais signe accepté");
 });
});

test("web practice goes from pieces to free writing, with a fault that differs from the solution",()=>{
 const types={};toutes((q,ou)=>{
  if(!/^ecrire-(html|css)$/.test(q.competence))return;(types[q.competence+q.palier]??=new Set()).add(q.type);assert.equal(q.langue,"web",ou);assert.ok(q.criteres.length>=2&&q.criteres.every(c=>c.texte&&c.aide&&c.ok),ou);
  assert.notEqual(q.solution,q.presque,ou);assert.notEqual(q.solution,q.depart,ou);assert.equal(q.exemple(),q.solution,ou);assert.ok(q.partie==="css"?accoladesFermees(q.solution):balisesFermees(q.solution),ou);if(q.partie==="css")assert.ok(balisesFermees(q.html),ou);
  if(q.type==="assembler"){const reste=[...q.jetons];for(const j of q.pieces){const i=reste.indexOf(j);assert.ok(i>=0,ou+j);reste.splice(i,1);}assert.ok(reste.length>=2,ou);for(const j of q.presquePieces)assert.ok(q.jetons.includes(j),ou+j);}
 });
 for(const c of ["ecrire-html","ecrire-css"]){for(const p of [1,2])assert.deepEqual([...types[c+p]].sort(),["assembler","page"]);assert.deepEqual([...types[c+3]],["page"],"the last level is always written by hand");}
});

test("silent browser repairs are still noticed, but not accents or capitals",()=>{
 for(const ok of ["<p>a</p>","<ul>\n<li>a</li></ul>",'<p class="x">a</p><br>'])assert.equal(balisesFermees(ok),true,ok);for(const non of ["<h1>a<h1>","<p>a","<p>a</h1>","</p>a<p>","<p>a</p","<ul><li>a</ul></li>"])assert.equal(balisesFermees(non),false,non);
 assert.equal(accoladesFermees("p { } h1 { }"),true);for(const non of ["","p","p {","p } {","p { h1 { } }"])assert.equal(accoladesFermees(non),false,non);
 assert.equal(simple("S'INSCRIRE "),simple("S’inscrire"));assert.notEqual(simple("The"),simple("Le"));
});

test("the home path shows every lesson, in order, and never locks one",()=>{
 const html=readFileSync("campus/index.html","utf8"),m=modeleChemin();assert.deepEqual(m.etapes.map(e=>e.id),Object.keys(lecons));assert.equal(m.seance,null);assert.equal(m.etapes[0].etat,"courante");
 for(const e of m.etapes)assert.ok(html.includes('href="lecon/index.html?l='+e.id+'"')&&html.includes("<strong>"+e.titre+"</strong><small>"+e.detail+"</small>"),e.id);
 const apres=modeleChemin({lecons:{"premiers-pas":{termine:true}}},vide(),1e12);assert.equal(apres.etapes[1].etat,"courante");assert.equal(apres.etapes[0].force,0);assert.match(apres.seance.detail,/^2 notions à revoir/);
});

test("the same skill is not always asked with the same sentence",()=>{
 for(const id of ["ecrire-calcul","ecrire-boucle","ecrire-fonction","ecrire-sql","ecrire-texte","ecrire-liste","ecrire-objet","ecrire-html","ecrire-css"])assert.ok(new Set(graines.map(g=>question(id,1,g).texte)).size>=2,id);
 assert.match(expliquerErreur("no such column: nom"),/FROM stock/);assert.match(expliquerErreur("no such column: prix"),/« prix »/);
});

test("a session does not ask to write the same line twice in a row of attempts",()=>{
 for(const g of graines.slice(0,40)){const s=creerSeance({etat:vide(),lecon:"premiers-pas",graine:g,maintenant:()=>1e12}),t=[];for(let i=0;i<LONGUEUR;i++){const q=s.question(i);if(q.type==="construire")t.push(q.texte);s.noter(i,true);}assert.equal(new Set(t).size,t.length,g+" "+t);}
});

test("rules and conditions agree on the limit value",()=>{
 toutes((q,ou)=>{if(q.competence!=="comparer")return;const [signe,n]=q.condition,vrai=v=>vm.runInNewContext(v+signe+n);if(q.type==="tri")for(const v of q.valeurs)assert.equal(q.vrai(v),vrai(v),ou);else{assert.equal(vrai(n),q.inclus,ou);assert.equal(q.reponse.split(" ").slice(1).join(" "),signe+" "+n);}});
});

test("SQL questions always keep at least one row and sorted answers match the table",()=>{
 toutes((q,ou)=>{if(q.competence==="filtrer")assert.ok(q.lignes.some(q.vrai)&&!q.lignes.every(q.vrai),ou);if(q.competence==="trier"){const c=texte(q.code()),w=c.match(/quantite ([<>]) (\d+)/),l=q.lignes.filter(([,x])=>!w||(w[1]==="<"?x<+w[2]:x>+w[2])).sort((a,b)=>/DESC/.test(c)?b[1]-a[1]:a[1]-b[1]);assert.equal(l[0][0],q.reponse,ou);}});
});

test("difficulty follows the learner and early review never inflates strength",()=>{
 const e=vide(),t=1e12;noterReponse(e,"variable",true,{maintenant:t});assert.deepEqual([e.comp.variable.force,e.comp.variable.du],[1,t+JOUR]);
 noterReponse(e,"variable",true,{maintenant:t+1000});assert.equal(e.comp.variable.force,1);assert.equal(e.comp.variable.palier,2,"two successes raise the difficulty");
 noterReponse(e,"variable",true,{maintenant:t+JOUR});assert.equal(e.comp.variable.force,2);assert.equal(e.comp.variable.du,t+4*JOUR);
 noterReponse(e,"variable",false,{maintenant:t+2*JOUR});assert.deepEqual([e.comp.variable.force,e.comp.variable.palier,e.comp.variable.du],[1,1,t+2*JOUR]);
 assert.ok(aRevoir(e,["premiers-pas"],t+2*JOUR).includes("variable"));assert.deepEqual(aRevoir(e,[],t),[]);
});

test("a mistake brings a new question on the same skill, once",()=>{
 const e=vide(),s=creerSeance({etat:e,lecon:"premiers-pas",graine:5,maintenant:()=>1e12});assert.equal(s.file.length,LONGUEUR);const q=s.question(0);assert.equal(s.question(0),q,"a rendered question is stable");
 assert.equal(s.noter(0,false),true);assert.equal(s.noter(0,true),false);assert.equal(s.resultats[0],false,"the first answer stays");assert.equal(s.file.at(-1).competence,q.competence);
 for(let i=1;i<LONGUEUR;i++){s.question(i);s.noter(i,true);}assert.equal(s.enchaine,7);const v=s.question(LONGUEUR);assert.ok(v.variante);assert.notEqual(JSON.stringify(v.jetons||v.code("js")),JSON.stringify(q.jetons||q.code("js")));assert.equal(s.noter(LONGUEUR,false),false,"no endless loop");
 assert.deepEqual([s.bilan().total,s.bilan().justes],[8,7]);assert.equal(e.jours.length,1);
});

test("sessions mix skills and bring older ones back",()=>{
 const e=vide(),p=planifier(e,{lecon:"boucles",finies:["premiers-pas","boucles"],maintenant:1e12});assert.ok(p.some(c=>competences[c].lecon==="premiers-pas"));for(let i=1;i<p.length;i++)assert.notEqual(p[i],p[i-1]);
 const jour=planifier(e,{finies:["premiers-pas","conditions","boucles"],maintenant:1e12});assert.ok(new Set(jour).size>=4);assert.equal(planifier(e,{}).length,LONGUEUR);
});

test("saved practice survives a round trip and damaged data is ignored",()=>{
 const m=new Map(),s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},e=vide();noterReponse(e,"case",true,{maintenant:1e12});marquerJour(e,1e12);assert.equal(ecrireEntrainement(s,e),true);assert.deepEqual(lireEntrainement(s),e);
 for(const b of ["{","[]",'{"comp":{"case":{"force":99}},"jours":"x"}','{"comp":{"inconnue":{"force":1,"du":0,"palier":1,"serie":0,"vu":1}},"jours":["hier"]}']){m.set(cleEntrainement,b);assert.deepEqual(lireEntrainement(s),vide());}
 const lundi=new Date(2026,11,21,12).getTime(),w=vide();marquerJour(w,lundi);const j=semaine(w,lundi+2*JOUR);assert.deepEqual(j.map(x=>x.fait),[true,false,false,false,false,false,false]);assert.equal(j.findIndex(x=>x.aujourdhui),2);
});
