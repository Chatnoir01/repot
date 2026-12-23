import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";import vm from "node:vm";
import {projets,codeJeu,lireProjets,ecrireProjets,nouveauProjet,cleProjets,projetApres,pageComplete} from "../campus/lecon/projets.mjs";
import {jeuDocument,reglesDuJeu} from "../campus/lecon/jeu-etoiles.mjs";import {lecons,diagnostic} from "../campus/lecon/lecons.mjs";import {modeleChemin} from "../campus/play/chemin.mjs";
const js=source=>{const s=[];vm.runInNewContext(source,{console:{log:(...v)=>s.push(v.map(String).join(" "))}},{timeout:2000});return s.join("\n");};
const scene=(p,id)=>projets[p].scenes.find(s=>s.id===id),evaluer=(code,essais)=>Array.from(vm.runInNewContext(code+"\n;["+essais.join(",")+"]",{},{timeout:2000}),v=>v===undefined?null:v);

test("each project follows a lesson, starts with a plan and is on the home path",()=>{
 const html=readFileSync("campus/index.html","utf8");for(const [id,p] of Object.entries(projets)){assert.ok(lecons[p.apres]);assert.equal(projetApres(p.apres),id);assert.equal(p.scenes[0].type,"plan");assert.ok(html.includes('href="lecon/index.html?p='+id+'"'));for(const s of p.scenes.slice(1,-1))assert.ok(s.indice&&s.exemple,id+" "+s.id);}
 assert.equal(modeleChemin().projets.length,4);assert.match(modeleChemin({lecons:{}},{comp:{},jours:[]},1,{jeu:{position:2}}).projets.find(p=>p.id==="jeu").detail,/ton code est gardé/);
});

test("the film project reuses the learner's code and explains usual mistakes",()=>{
 const codes={},etapes=projets.films.scenes.filter(s=>s.type==="ecrire");assert.equal(etapes.length,5);
 for(const s of etapes){
  const e={...s,...s.selon(codes,"js")};assert.equal(new Set(e.cas.map(e.attendu)).size>1,true,s.id);
  for(const v of e.cas){assert.equal(js(e.assemble("js",v,s.solution.js)),e.attendu(v),s.id);assert.notEqual(js(e.assemble("js",v,"")),e.attendu(v),s.id+" is never solved by empty code");assert.match(e.assemble("python",v,s.solution.python),/"titre": "/);}
  codes[s.id]=s.solution.js+"\n// à moi";
 }
 const tout=scene("films","tout"),fin=tout.selon(codes).code("js").map(l=>l.texte).join("\n");assert.equal((fin.match(/à moi/g)||[]).length,5);assert.equal(js(fin),tout.attendu);
 const faute=(id,avant,apres)=>{const s=scene("films",id),e={...s,...s.selon({},"js")},code=s.solution.js.replace(avant,apres);assert.notEqual(code,s.solution.js);for(const v of e.cas){const sortie=js(e.assemble("js",v,code));if(sortie!==e.attendu(v))return diagnostic(s,v,sortie);}assert.fail(id+" mistake not caught");};
 assert.match(faute("ajout","(nouveau)","(nouveau.titre)"),/fiche entière/);assert.match(faute("avis","films[i].titre === revu","true"),/condition/);assert.match(faute("favori","> favori","< favori"),/sens/);assert.match(faute("favori","favori = films[i]","favori = films[i].note"),/en entier/);
 assert.match(faute("soiree","<=","<"),/exactement/);assert.match(faute("soiree","films[i].titre","films[i]"),/seulement le titre/);assert.match(faute("compte","titre[0]","titre"),/case 0/);
});

test("the shared pot grows with the learner's own code at every step",()=>{
 const codes={};for(const s of projets.cagnotte.scenes.filter(s=>s.type==="ecrire")){
  const e={...s,...s.selon(codes)};assert.notEqual(e.attendu(e.cas[0]),e.attendu(e.cas[1]));for(const v of e.cas)assert.equal(js(e.assemble("js",v,s.solution.js)),e.attendu(v),s.id+v);codes[s.id]=s.solution.js+"\n// à moi";
 }
 const fin=scene("cagnotte","tout").selon(codes).code("js").map(l=>l.texte).join("\n");assert.equal((fin.match(/à moi/g)||[]).length,4,"the learner's code is reused");assert.equal(js(fin),scene("cagnotte","tout").attendu);
 for(const l of ["python","c"])assert.ok(scene("cagnotte","tout").selon({}).code(l).length>12);
 assert.match(diagnostic(scene("cagnotte","gros"),[30,20,15,10,60],"3"),/>=/);assert.match(diagnostic(scene("cagnotte","total"),[12,5,28,3,60],"3"),/remplacé/);assert.match(diagnostic(scene("cagnotte","reste"),[30,20,15,10,60],"-15"),/négatif/);
});

test("game rules accept any valid choice and explain the usual mistakes",()=>{
 const juge=(id,code)=>{const s=scene("jeu",id);return s.juge(evaluer(code,s.essais));};
 for(const s of projets.jeu.scenes.filter(s=>s.type==="regle"))assert.equal(juge(s.id,s.solution),null,s.id);
 assert.equal(juge("reglages","let vies = 9; let secondes = 45;"),null);assert.match(juge("reglages","let vies = 0; let secondes = 45;"),/entre 1 et 9/);assert.match(juge("reglages",'let vies = "3"; let secondes = 20;').toString(),/guillemets|entre/);
 assert.equal(juge("gagner","const gagner = p => p + 7;"),null);assert.match(juge("gagner","function gagner(points) { return 10; }"),/même chose/);assert.match(juge("gagner","function gagner(points) { points + 10; }"),/return/);
 assert.match(juge("bonus","function bonus(s) { if (s > 3) { return 20; } return 0; }"),/>=/);assert.match(juge("duree","function duree(n) { return 1200 - n * 100; }"),/400/);assert.match(juge("record","function record(s) { for (let i = 0; i < 3; i++) { return s[i]; } }"),/plus grand|boucle|comparaison/);
});

test("the game keeps learner code isolated and survives missing or broken rules",()=>{
 const doc=jeuDocument('let vies = 2; // </script><script>alert(1)');assert.equal((doc.match(/<\/script>/g)||[]).length,1);assert.match(doc,/default-src 'none'/);assert.match(doc,/connect-src 'none'/);
 const script=doc.match(/<script>([\s\S]*)<\/script>/)[1];assert.doesNotThrow(()=>new vm.Script(script),"the embedded game script compiles");
 const appeler=(code,nom,args=[])=>{let r;const c={self:{postMessage:v=>{r=v;}}};vm.runInNewContext(reglesDuJeu(code),c);c.self.onmessage({data:[1,nom,args]});return Array.from(r);};
 assert.deepEqual(appeler("let vies = 5;","vies"),[1,5]);assert.deepEqual(appeler("let vies = 5;","gagner",[3]),[1,null]);assert.deepEqual(appeler(codeJeu({}),"gagner",[3]),[1,13]);assert.match(appeler("function bonus(){return x;}","bonus")[2],/not defined/);
 const source=readFileSync("campus/lecon/lecon.mjs","utf8");assert.match(source,/f\.setAttribute\("sandbox","allow-scripts"\);f\.title="Ton jeu"/);
});

test("the downloaded page is complete and carries the learner's work",()=>{
 const c={},faire=id=>{c[id]=scene("page",id).exemple(c);};for(const id of ["titre","liste","accroche","couleur","bouton"])faire(id);
 for(const s of projets.page.scenes.filter(s=>s.type==="page"))assert.equal(typeof {...s,...s.selon?.({})}.depart,"string",s.id);
 const p=pageComplete(c.accroche,c.bouton);assert.match(p,/^<!doctype html>/);assert.match(p,/<title>Mon chat Pixel<\/title>/);assert.match(p,/class="accroche"/);assert.match(p,/border-radius/);assert.equal(scene("page","liste").selon({titre:"<h1>Moi</h1>"}).depart,"<h1>Moi</h1>");
});

test("saved projects keep code and drafts, damaged data is dropped",()=>{
 const m=new Map(),s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)},e={...nouveauProjet("jeu"),position:2,codes:{reglages:"let vies = 3;"},brouillons:{gagner:"function"},langue:"js"};
 ecrireProjets(s,{jeu:e});assert.deepEqual(lireProjets(s),{jeu:e});for(const b of ["{","[]",'{"jeu":{"position":99}}','{"inconnu":{"position":1}}']){m.set(cleProjets,b);assert.deepEqual(lireProjets(s),{});}
 m.set(cleProjets,'{"jeu":{"position":1,"codes":{"x":"a","gagner":4},"langue":"cobol"}}');assert.deepEqual([lireProjets(s).jeu.codes,lireProjets(s).jeu.langue],[{},null]);
});
