import test from "node:test";import assert from "node:assert/strict";import vm from "node:vm";
import {lecons} from "../campus/lecon/lecons.mjs";import {expliquerErreur} from "../campus/lecon/moteurs.mjs";import {readFileSync} from "node:fs";
import {problemes} from "../campus/lecon/epreuves.mjs";import {diagnostic} from "../campus/lecon/lecons.mjs";
const js=source=>{const s=[];vm.runInNewContext(source,{console:{log:v=>s.push(String(v))}});return s.join("\n");},texte=l=>l.map(x=>x.texte).join("\n");
import {executer} from "../scripts/moteur-c.mjs";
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
test("the pointer diagrams agree with the real C engine",async()=>{
 for(const id of ["suivre-fleche","suivre-adresse"]){const s=scene("pointeurs",id);assert.match(id==="suivre-adresse"?s.avis:"pas une exécution",/pas une exécution/);
  for(const v of [s.min,5,s.max]){const r=await executer(texte(s.code("c")([v])));assert.equal(r.erreur,null);assert.equal(r.stdout.trim(),s.trace([v],"c").at(-1).sortie,id+v);}}
});
test("every C program of the pointer lesson runs and gives what the lesson says",async()=>{
 let lances=0;for(const s of lecons.pointeurs.scenes){
  const attendre=async(source,attendu)=>{const r=await executer(source);assert.equal(r.erreur,null,s.id);assert.equal(r.stdout.trim(),String(attendu),s.id);lances++;};
  if(s.type==="choix"&&/int main/.test(texte(s.code("c"))))await attendre(texte(s.code("c")),s.choix[s.bonne]);
  if(s.type==="executer")await attendre(texte(s.code("c")),s.attendu);
  if(s.type==="ecrire")for(const c of s.cas)await attendre(s.assemble("c",c,s.solution.c),s.attendu(c));
 }
 assert.ok(lances>=5);
 const adresse=lecons.pointeurs.scenes.find(s=>s.id==="vrai-ajouter");assert.match(texte(adresse.code("c")),/ajouter\(&score\)/,"la leçon lance le vrai & qu’elle vient d’expliquer");
});
test("messages of the C engine are explained in plain words",()=>{
 assert.match(expliquerErreur("Limite de Campus : goto n’est pas pris en charge."),/limite de Campus, pas forcément une erreur/);
 assert.equal(expliquerErreur("4:17: error: 'x' undeclared — le nom « x » n’existe pas ici"),"Le nom « x » n’existe pas ici.");
 assert.match(expliquerErreur("Ligne 5 : case hors du tableau (index out of bounds). Tu demandes la case 3"),/taille moins 1/);
 assert.match(expliquerErreur("pile pleine (stack overflow)"),/sans jamais s’arrêter/);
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
