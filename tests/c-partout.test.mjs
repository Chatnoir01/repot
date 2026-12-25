// Tout le C montré ou demandé à l'élève est compilé et exécuté ici, avec le moteur livré dans la page.
import test from "node:test";import assert from "node:assert/strict";
import {executer} from "../scripts/moteur-c.mjs";
import {lecons,languesDe,diagnostic} from "../campus/lecon/lecons.mjs";import {sceneMission} from "../campus/lecon/missions-code.mjs";import {natives} from "../campus/learning-engine/cartes.mjs";
import {competences,question} from "../campus/lecon/entrainement.mjs";
import {epreuves,problemesDe,problemes} from "../campus/lecon/epreuves.mjs";
const texte=l=>l.map(x=>x.texte).join("\n");
// Ces deux scènes n'ont pas de corrigé dans la leçon.
const ailleurs={"seul-prix":"  int total = prix * quantite;","seul-total":"  for (i = 0; i < 5; i++) {\n    total = total + notes[i];\n  }"};
async function donne(source,attendu,ou){const r=await executer(source).catch(e=>{throw Error(ou+" : "+e.message+"\n"+source);});assert.equal(r.erreur,null,ou+"\n"+source);assert.equal(r.stdout.split("\n").map(l=>l.trimEnd()).join("\n").trim(),String(attendu),ou+"\n"+source);}

test("lessons in C : every shown program, trace and model answer is what the engine really does",async()=>{
 let n=0;for(const [id,l] of Object.entries(lecons)){if(!languesDe(l).includes("c"))continue;for(const s of l.scenes){
  const ou=id+"/"+s.id;
  if(s.type==="executer"&&s.attendu!==undefined){await donne(texte(s.code("c")),s.attendu,ou);n++;}
  if(s.type==="trace"&&s.trace)for(const v of [s.valeurs]){const src=texte(s.code("c")(v));if(/int main/.test(src)){await donne(src,s.trace(v,"c").at(-1).sortie,ou);n++;}}
  if(s.type==="ecrire")for(const v of s.cas){const corrige=s.solution?.c??ailleurs[s.id];assert.ok(corrige,ou+" sans corrigé C");await donne(s.assemble("c",v,corrige),s.attendu(v),ou);n++;}
  if(s.type==="completer"){const jetons=s.jetons.c||s.jetons,g=s.gabarit.c;for(const v of s.cas){await donne(s.assemble("c",v,g.map(p=>typeof p==="string"?p:jetons[s.solution[p]]).join("")),s.attendu(v),ou);n++;}}
  if(s.type==="choix"&&s.code&&/affiche/.test(s.titre)&&/^-?\d+$/.test(s.choix[s.bonne])){const src=texte(s.code("c"));if(/int main/.test(src)&&(src.match(/printf/g)||[]).length===1){await donne(src,s.choix[s.bonne],ou);n++;}}
 }}
 assert.ok(n>=80,"programmes vérifiés : "+n);
});
test("training in C : generated questions give the announced answer",async()=>{
 let n=0;for(const id of Object.keys(competences))for(const palier of [1,2,3])for(const g of [11,205,3071]){
  const q=question(id,palier,g*palier),ou=id+" "+palier+" "+g;if(!["",undefined,"c"].includes(q.langue)||q.langues&&!q.langues.includes("c"))continue;
  if(q.type==="construire")for(const v of q.cas){await donne(q.assemble("c",v,q.solution.join(" ")),q.attendu(v),ou);n++;}
  else if(q.code&&q.reponse){await donne(texte(q.code("c")),q.reponse,ou);n++;}
 }
 assert.ok(n>=250,"programmes vérifiés : "+n);
});
test("exams in C : the solution passes, the trap passes the example only",async()=>{
 let n=0;for(const e of Object.keys(epreuves))if(epreuves[e].langues.includes("c"))for(const id of problemesDe(e,"c"))for(const v of problemes[id].variantes){
  const ou=id+" "+v.titre;for(const c of v.cas){await donne(v.assemble("c",c,v.solution.c),v.attendu(c),ou);n++;}
  await donne(v.assemble("c",v.cas[0],v.pieges.c),v.attendu(v.cas[0]),ou+" piège");
  let refuse=false;for(const c of v.cas.slice(1)){try{const r=await executer(v.assemble("c",c,v.pieges.c));if(!r.ok||r.stdout.trim()!==v.attendu(c))refuse=true;}catch{refuse=true;}}assert.ok(refuse,ou+" : le piège doit échouer");
 }
 assert.ok(n>=80,"programmes vérifiés : "+n);
});
test("missions in C : the answer passes every case, the usual mistake is refused and named",async()=>{
 let n=0;for(const [id,{langue}] of Object.entries(natives)){if(langue!=="c")continue;const m=sceneMission(id);
  for(const v of m.cas){await donne(m.assemble("c",v,m.solution.c),m.attendu(v),id);n++;}
  const code=(m.reparer?m.depart:m.piege).c;let refuse=null;for(const v of m.cas){const r=await executer(m.assemble("c",v,code)),sortie=r.stdout.trim();if(r.erreur||sortie!==m.attendu(v)){refuse=[v,sortie];break;}}
  assert.ok(refuse,id+" accepte sa réponse fausse");assert.doesNotMatch(diagnostic(m,...refuse),/Compare les deux valeurs/,id+" : "+refuse);
 }assert.ok(n>=30,"lancements : "+n);
});
