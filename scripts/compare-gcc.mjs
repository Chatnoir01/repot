// Compare le moteur C de Campus à GCC : mêmes programmes, mêmes entrées, mêmes sorties, même code de fin.
// Sans GCC sur la machine, le script le dit et s'arrête en échec, sauf avec --si-present.
import {spawnSync} from "node:child_process";import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from "node:fs";import {tmpdir} from "node:os";import {join} from "node:path";
import {executer,CampusC} from "./moteur-c.mjs";
import {corpus,plusieursFichiers} from "../tests/corpus-c.mjs";
import {lessons,makeCases} from "../campus/fondations/curriculum.mjs";
import {trainingLessons} from "../campus/fondations/training.mjs";
import {lessons as academie,casesFor} from "../academy-v4/curriculum.mjs";
import {applicationList} from "../campus/learning-engine/universal-applications.mjs";
import {structChallenge} from "../campus/universal/quarantine/c/struct-exercise.mjs";
import {lecons,languesDe} from "../campus/lecon/lecons.mjs";
import {sceneMission} from "../campus/lecon/missions-code.mjs";
import {natives} from "../campus/learning-engine/cartes.mjs";
const version=spawnSync("gcc",["--version"],{encoding:"utf8"});
if(version.error||version.status!==0){console.log("GCC absent : comparaison NON faite.");process.exit(process.argv.includes("--si-present")?0:1);}
console.log(version.stdout.split("\n")[0]);
const programmes=corpus.map(p=>({nom:p.nom,sources:{"main.c":p.source},stdin:p.stdin,attendu:p.attendu}));
programmes.push({nom:"plusieurs fichiers",sources:plusieursFichiers.sources,stdin:"",attendu:plusieursFichiers.attendu});
const cas=(l,c)=>programmes.push({nom:l.id+" "+c.name,sources:{"main.c":c.source},stdin:c.stdin||""});
for(const l of [...lessons,...trainingLessons,structChallenge])for(const code of [l.solution,l.starter])for(const c of makeCases(l,code))cas(l,c);
for(const l of academie)for(const c of casesFor(l,l.solution))cas({id:"academy "+l.id},c);
for(const a of applicationList())if(a.language==="c")programmes.push({nom:"usage "+a.id,sources:{"main.c":a.source},stdin:""});
for(const [id,l] of Object.entries(lecons))if(languesDe(l).includes("c"))for(const s of l.scenes){
 if(s.type==="executer"&&s.attendu!==undefined)programmes.push({nom:id+"/"+s.id,sources:{"main.c":s.code("c").map(x=>x.texte).join("\n")},stdin:"",attendu:s.attendu});
 if(s.type==="ecrire"&&s.solution?.c)for(const v of s.cas)programmes.push({nom:id+"/"+s.id,sources:{"main.c":s.assemble("c",v,s.solution.c)},stdin:"",attendu:s.attendu(v)});
}
for(const [id,{langue}] of Object.entries(natives))if(langue==="c"){const s=sceneMission(id);for(const v of s.cas)programmes.push({nom:"mission "+id,sources:{"main.c":s.assemble("c",v,s.solution.c)},stdin:"",attendu:s.attendu(v)});}
// Un programme sans fin n'a pas de sortie à comparer : il faut que les deux aient dû l'arrêter.
const net=t=>t.split("\n").map(l=>l.trimEnd()).join("\n").trim(),dir=mkdtempSync(join(tmpdir(),"campus-gcc-"));let ecarts=0,egaux=0;
try{
 for(const [i,p] of programmes.entries()){
  const d=join(dir,String(i));mkdirSync(d);for(const [n,s] of Object.entries(p.sources))writeFileSync(join(d,n),s);
  const g=spawnSync("gcc",["-std=gnu11","-w","-O0",...Object.keys(p.sources).filter(n=>n.endsWith(".c")),"-o","programme","-lm"],{cwd:d,encoding:"utf8",timeout:20000});
  let gcc,campus;if(g.status!==0)gcc={refus:true,detail:g.stderr.slice(0,400)};else{const r=spawnSync(join(d,"programme"),[],{cwd:d,input:p.stdin,encoding:"utf8",timeout:5000});gcc=["ETIMEDOUT","ENOBUFS"].includes(r.error?.code)?{sansFin:true}:{sortie:net(r.stdout),code:r.status};}
  try{const r=await executer(p.sources,{stdin:p.stdin});campus=r.ok?{sortie:net(r.stdout),code:r.exitCode}:/ne s’arrête peut-être jamais/.test(r.erreur)?{sansFin:true}:{arret:r.erreur};}catch(e){if(!(e instanceof CampusC.ErreurC))throw e;campus={refus:true,detail:e.message};}
  const pareil=gcc.refus?campus.refus:gcc.sansFin?campus.sansFin===true:gcc.sortie===campus.sortie&&gcc.code===campus.code,juste=p.attendu===undefined||gcc.sortie===p.attendu;
  if(pareil&&juste)egaux++;else{ecarts++;console.log("ÉCART",p.nom,"\n gcc   ",JSON.stringify(gcc),"\n campus",JSON.stringify(campus),juste?"":"\n attendu "+JSON.stringify(p.attendu));}
 }
}finally{rmSync(dir,{recursive:true,force:true});}
console.log((ecarts?"ÉCHEC":"PASS")+" "+egaux+" programmes identiques à GCC, "+ecarts+" écart(s)");process.exitCode=ecarts?1:0;
