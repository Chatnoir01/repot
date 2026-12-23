import test from "node:test";import assert from "node:assert/strict";
import {explicationsPour,comparer,casCompares,ordre,formes,lireGouts,noterGout,cleExplications} from "../campus/lecon/explications.mjs";
import {lecons,languesDe} from "../campus/lecon/lecons.mjs";
import {competences,question} from "../campus/lecon/entrainement.mjs";
import {notionsProjet} from "../campus/play/notions.mjs";
const boite=()=>{const m={};return {getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=v;}};};
const selon=(v,l)=>v&&typeof v==="object"?v[l]:v;

test("every scene, notion and project step has several truly different representations",()=>{
 const cas=[...Object.entries(lecons).flatMap(([lecon,l])=>l.scenes.map(s=>[lecon,{lecon,scene:s.id,type:s.type}])),...Object.keys(competences).map(notion=>[competences[notion].lecon,{notion,type:"choix"}]),...Object.values(notionsProjet).flatMap(p=>Object.values(p)).map(n=>[competences[n[0]].lecon,{notion:n[0],type:"ecrire"}])];
 for(const [lecon,demande] of cas){
  const x=explicationsPour(demande),ou=JSON.stringify(demande);assert.equal(x.lecon,lecon,ou);assert.ok(x.formes.length>=4,ou);assert.equal(new Set(x.formes).size,x.formes.length);
  for(const l of languesDe(lecons[lecon])){const t=Object.values(x.textes).map(v=>selon(v,l));assert.ok(t.every(v=>typeof v==="string"&&v.length>30),ou+l);assert.equal(new Set(t).size,3);}
  assert.ok(x.contraste.retenir.length>30);
 }
});
test("the two compared cases run the lesson program and really differ",()=>{
 for(const [id,l] of Object.entries(lecons))for(const s of l.scenes.filter(s=>s.type==="expliquer")){
  const c=casCompares[s.id];assert.ok(c,s.id);if(!c.cas)continue;const trace=l.scenes.find(s=>s.type==="trace"&&(!c.trace||s.id===c.trace));
  for(const v of c.cas)for(const n of v)assert.ok(n>=trace.min&&n<=trace.max,id+" "+n);
  for(const langue of languesDe(l)){const [a,b]=comparer(trace,c.cas,langue);assert.ok(a.sortie&&b.sortie);assert.notEqual(a.sortie,b.sortie,id);for(const r of [a,b])for(const k of r.sautees)assert.ok(r.code.some(l=>l.cle===k),id+" "+k);}
 }
});
test("in C, both cases keep every useful line and drop only the wrapper",()=>{
 for(const [id,l] of Object.entries(lecons)){if(!languesDe(l).includes("c"))continue;const t=l.scenes.find(s=>s.type==="trace"),c=casCompares[l.scenes.find(s=>s.type==="expliquer").id];
  const [a]=comparer(t,c.cas,"c"),texte=a.code.map(l=>l.texte).join("\n");assert.doesNotMatch(texte,/#include|int main|return 0/,id);assert.match(texte,/printf/,id);for(const p of t.trace(c.cas[0],"c"))assert.ok(a.code.some(l=>l.cle===p.cle),id+" "+p.cle);
  assert.equal((texte.match(/{/g)||[]).length,(texte.match(/}/g)||[]).length,id);}
});
test("skipped lines are the ones the condition skips",()=>{
 const t=id=>lecons[id].scenes.find(s=>s.type==="trace");
 assert.deepEqual(comparer(t("conditions"),casCompares["idee-condition"].cas,"js").map(r=>r.sautees),[[],["reduc"]]);
 assert.deepEqual(comparer(t("tant-que"),casCompares["idee-tantque"].cas,"python").map(r=>[r.sortie,r.sautees.length]),[["3",0],["0",2]]);
});
test("a lesson with two ideas explains the right one",()=>{
 const id=d=>explicationsPour(d).source.id;
 assert.equal(id({lecon:"texte",scene:"derniere"}),"idee-texte");assert.equal(id({lecon:"texte",scene:"seul-lettres"}),"egalite");assert.equal(id({lecon:"web",scene:"seul-page"}),"idee-balise");assert.equal(id({lecon:"web",scene:"seul-style"}),"idee-css");assert.equal(id({notion:"selecteur"}),"idee-css");assert.equal(id({notion:"balise"}),"idee-balise");
 assert.equal(explicationsPour({notion:"comparer"}).verif,"comparer");assert.ok(!explicationsPour({lecon:"texte",scene:"seul-lettres"}).formes.includes("pas"));
});
test("the check question is always a choice with its correction",()=>{
 const notions=new Set([...Object.values(casCompares).map(c=>c.verif).filter(Boolean),"comparer","case"]);
 for(const n of notions)for(let g=1;g<60;g++){const q=question(n,1,g);assert.equal(q.type,"choix",n);assert.equal(typeof q.pourquoi,"function");assert.equal(q.choix[q.bonne],q.reponse);}
});
test("what helped comes first, and unknown or broken preferences are ignored",()=>{
 assert.equal(ordre("choix")[0],"pas");assert.equal(ordre("ecrire")[0],"contraste");const s=boite();let g=noterGout(s,{},"quotidien");g=noterGout(s,g,"constructor");assert.deepEqual(lireGouts(s),{quotidien:1});assert.equal(ordre("choix",g)[0],"quotidien");
 for(const brut of ["{","null","[]",'{"pas":-1,"schema":"9","precis":1e9,"x":2}']){s.setItem(cleExplications,brut);assert.deepEqual(lireGouts(s),{});}
 assert.equal(explicationsPour({lecon:"constructor"}),null);assert.equal(explicationsPour({}),null);assert.deepEqual(Object.keys(formes).sort(),ordre("x").sort());
});
