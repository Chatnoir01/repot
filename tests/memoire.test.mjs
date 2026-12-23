import test from "node:test";import assert from "node:assert/strict";import vm from "node:vm";
import {lecons} from "../campus/lecon/lecons.mjs";import {pointeurDecale,expliquerErreur,executer} from "../campus/lecon/moteurs.mjs";
import {problemes} from "../campus/lecon/epreuves.mjs";import {diagnostic} from "../campus/lecon/lecons.mjs";
const js=source=>{const s=[];vm.runInNewContext(source,{console:{log:v=>s.push(String(v))}});return s.join("\n");},texte=l=>l.map(x=>x.texte).join("\n");
const scene=(l,id)=>lecons[l].scenes.find(s=>s.id===id);

test("the played stack follows the real order of the program",()=>{
 const s=scene("pile","joue-pile");
 for(const lang of ["js","python","c"]){
  const e=s.etapes(lang),cles=new Set(s.code(lang).map(l=>l.cle));assert.ok(e.every(x=>cles.has(x.cle)),lang);
  for(let i=1;i<e.length;i++){const d=e[i].pile.length-e[i-1].pile.length;assert.equal(d,{entrer:1,suivre:0,finir:-1}[e[i-1].geste],lang+i);}
  assert.equal(e.at(-1).pile.length,1);assert.ok(e.every(x=>s.gestes.some(g=>g[0]===x.geste)&&x.aide&&x.fait));
  assert.equal(js(texte(s.code("js"))),e.map(x=>x.sortie).filter(Boolean).join("\n"));
 }
});
test("stack traces agree with real execution and never lose a frame",()=>{
 for(const id of ["suivre-pile","suivre-somme"]){const s=scene("pile",id);
  for(let v=s.min;v<=s.max;v++)for(const lang of ["js","python","c"]){const t=s.trace([v],lang),cles=new Set(s.code(lang)([v]).map(l=>l.cle));
   assert.equal(t.at(-1).sortie,js(texte(s.code("js")([v]))),id+v);for(const p of t){assert.ok(cles.has(p.cle),id+p.cle);assert.equal(p.pile[0].nom,lang==="c"?"main":"programme");}assert.equal(t.at(-1).pile.length,1);
   for(let i=1;i<t.length;i++)assert.ok(Math.abs(t[i].pile.length-t[i-1].pile.length)<=1,id+v+" "+i);}
 }
 const appels=scene("pile","suivre-somme").trace([3],"js").filter(p=>p.cle==="test").length;assert.equal(String(appels),scene("pile","combien-appels").choix[scene("pile","combien-appels").bonne]);
 assert.throws(()=>js(texte(scene("pile","boite-disparue").code("js"))),/total is not defined/);
});
test("the shared-cells scene behaves like a real shared array",()=>{
 const s=scene("pointeurs","partager"),jouer=l=>js(`const t=${JSON.stringify(s.depart)},copie=[...t],p=t;${l.map(i=>s.actions[i].code).join("")}console.log(t.join()+"|"+copie.join())`);
 assert.equal(jouer(s.solution),s.but.join()+"|"+s.depart.join());assert.equal(jouer([0]),"5,2|8,2");for(const a of s.actions)assert.equal(a.code.startsWith("copie"),a.sur==="copie");
});
test("scenes using & are marked as diagrams, and nothing executable uses it",()=>{
 for(const s of lecons.pointeurs.scenes){
  if(s.type==="trace"&&/&\w/.test(texte(s.code("c")([1]))))assert.match(s.avis,/pas une exécution/);
  const sources=s.type==="executer"?[texte(s.code("c"))]:s.type==="ecrire"?[s.assemble("c",s.cas[0],s.solution.c)]:s.type==="completer"?s.jetons:[];
  for(const x of sources){assert.doesNotMatch(x,/&\w/,s.id);assert.equal(pointeurDecale(x),null,s.id);}
 }
});
test("moving an int pointer is refused instead of showing a wrong result",async()=>{
 for(const [source,nom] of [["int *p = t;\n p++;","p"],["int *p; x = *(p + 1);","p"],["int *p; *p++;","p"],["int t[3]; int *p = t + 2;","t"],["int *p; p += 2;","p"],["int *a; q = 1 + a;","a"]])assert.equal(pointeurDecale(source),nom,source);
 for(const source of ["int *p; y = *p + 1;","int *p; (*p)++;","int *p; *p += 2;","int t[3]; t[1] = t[0] + 1; i++;","void f(int *n) {\n *n = *n - 1;\n}\nint main(void) {\n int n = 3; n = n - 1;\n}",'int *p; printf("p + 1"); // p + 1',"int *prix; ++prix[0];"])assert.equal(pointeurDecale(source),null,source);
 const r=await executer(null,"c",["int *p; p++;"]);assert.equal(r.ok,true);assert.equal(r.resultats[0].ok,false);assert.match(expliquerErreur(r.resultats[0].erreur),/p\[i\]/);
 assert.match(expliquerErreur("4:21: error: cannot take address of this expression"),/vrai C/);
});
test("recursion problems refuse a loop before counting anything",()=>{
 for(const id of ["descendre","remonter"])for(const v of problemes[id].variantes)for(const l of ["js","python","c"]){assert.ok(v.exige.ok(v.solution[l]),v.titre);assert.equal(v.exige.ok(v.solution[l].split("\n")[0]+" // "+v.solution[l].split("\n")[0]),false,"un commentaire ne suffit pas");}
});
test("each scene has its own title, so the summary names the right one",()=>{
 for(const [id,l] of Object.entries(lecons)){const t=l.scenes.map(s=>s.titre);assert.equal(new Set(t).size,t.length,id);}
});
test("known mistakes are named",()=>{
 const p=scene("pile","seul-pyramide"),r=scene("pointeurs","seul-remise");
 assert.match(diagnostic(p,[3],"9"),/étage du bas/);assert.match(diagnostic(p,[3],"NaN"),/return/);assert.match(diagnostic(p,[3],"6"),/n \* n/);
 assert.match(diagnostic(r,[10,5,8],"10\n5\n8"),/pas changé/);assert.match(diagnostic(r,[10,5,8],"8\n5\n8"),/une seule case/);assert.match(diagnostic(r,[10,5,8],"8\n3\n8"),/3 tours/);
});
