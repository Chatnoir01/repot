import test from "node:test";import assert from "node:assert/strict";
import {placeDe,placees,missionsDe,languesMissions,doublons,nouveautes,outils} from "../campus/learning-engine/cartes.mjs";
import {carte,listeMissions,compteMissions,hrefMission} from "../campus/learning-engine/missions.mjs";
import {activities,activity} from "../campus/learning-engine/orchestrator.mjs";
import {lecons,languesDe} from "../campus/lecon/lecons.mjs";
import {foundationLessons} from "../campus/play/adventure-catalog.mjs";
import {practiceList} from "../campus/labs/practice.mjs";
import {modeleChemin} from "../campus/play/chemin.mjs";

test("every activity has one place in the path, or a named twin",()=>{
 const toutes=activities().map(a=>a.id);assert.equal(toutes.length,95);
 for(const id of toutes)assert.ok(Boolean(placeDe(id))!==Object.hasOwn(doublons,id),id);
 for(const id of placees())assert.ok(activity(id),id);
 for(const [id,jumeau] of Object.entries(doublons)){assert.ok(placeDe(jumeau),id);assert.ok(!placeDe(id));}
});
test("no activity is offered without a complete identity card",()=>{
 for(const id of placees()){const c=carte(id);for(const k of ["titre","consigne","notion","etape","erreur","preuve","aide","prerequis"])assert.ok(c[k]&&typeof c[k]==="string",id+" sans "+k);assert.ok(hrefMission(id).includes("&chemin="+c.lecon+"#")||hrefMission(id).includes("&chemin="+c.lecon),id);}
});
test("each lesson suggests five missions at most, in a language it teaches",()=>{
 for(const id of Object.keys(lecons))for(const l of languesMissions(id)){assert.ok(languesDe(lecons[id]).includes(l),id+" "+l);const n=missionsDe(id,l).missions.length;assert.ok(n>=1&&n<=5,id+" "+l+" "+n);}
 assert.equal(missionsDe("conditions","js").missions.length,0);assert.equal(missionsDe("sql","js").missions.length,5);assert.equal(missionsDe("inconnue","c").missions.length,0);
});
test("no C mission needs something from a later lesson",()=>{
 const rang=Object.keys(lecons),besoins=[[/\bif \(/,"conditions"],[/\bfor \(/,"boucles"],[/\bwhile \(/,"tant-que"],[/^(?:int|void) (?!main)\w+\(/m,"fonctions"],[/\*p\b|\*a = /,"pointeurs"]];
 for(const l of foundationLessons)for(const [motif,lecon] of besoins)if(motif.test(l.solution))assert.ok(rang.indexOf(placeDe(l.id).lecon)>=rang.indexOf(lecon),l.id+" demande « "+lecon+" »");
});
test("a tool no lesson teaches is announced on the card",()=>{
 // Les corrigés de Fondations C et les indices des autres exercices disent ce qu'il faut employer.
 const sources=new Map([...foundationLessons.map(l=>[l.id,l.solution.replace(/"(?:[^"\\]|\\.)*"/g,"")]),...practiceList().map(p=>[p.id,p.hints.join(" ")])]);
 // LIKE a son propre %, et Armstrong s'écrit aussi en passant par le texte, ce que sa carte explique.
 const regles=[[/%(?! remplace|a%)/,/% donne le reste/],[/&&/,/«.et.»/],[/\|\|/,/«.ou.»/],[/\bMAX\(/,/MAX/],[/\bMIN\(/,/MIN/],[/\bAVG\(/,/AVG/],[/\bLIKE\b/,/LIKE/],[/\bBETWEEN\b/,/BETWEEN/],[/\bCASE\b/,/CASE/]];
 for(const id of placees()){const s=sources.get(id);if(!s)continue;for(const [besoin,dit] of regles)if(besoin.test(s)&&!(besoin.source.startsWith("%")&&["sql-like","python-armstrong"].includes(id)))assert.match(nouveautes(id).join(" "),dit,id);}
 for(const t of Object.values(outils))assert.ok(t.length<130,t);
});
test("missions count only real results, and follow the learner language",()=>{
 const e=(activity,passed)=>({activity,kind:"test",passed});
 assert.deepEqual(compteMissions("fonctions","js",[]),{total:5,faites:0});
 const h=[e("js-first",true),e("js-access",true),e("js-access",false)];
 const m=listeMissions("fonctions","js",h);assert.equal(m.faites,1);assert.equal(m.suivante.id,"js-access");assert.equal(m.suivante.statut,"retry");
 const donnees={langage:"js",lecons:{fonctions:{termine:true}}},c=modeleChemin(donnees,undefined,1,{},{},h);
 assert.deepEqual(c.etapes.find(x=>x.id==="fonctions").missions,{total:5,faites:1});assert.equal(c.etapes[0].missions,null);
});
