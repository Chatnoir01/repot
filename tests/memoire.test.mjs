import test from "node:test";import assert from "node:assert/strict";import vm from "node:vm";
import {lecons} from "../campus/lecon/lecons.mjs";import {expliquerErreur} from "../campus/lecon/moteurs.mjs";import {readFileSync} from "node:fs";
import {problemes} from "../campus/lecon/epreuves.mjs";import {diagnostic} from "../campus/lecon/lecons.mjs";
const js=source=>{const s=[];vm.runInNewContext(source,{console:{log:v=>s.push(String(v))}});return s.join("\n");},texte=l=>l.map(x=>x.texte).join("\n");
const garde=vm.createContext({});vm.runInContext(readFileSync("academy-v4/pointer-guard.js","utf8")+";this.limitePointeur=limitePointeur;",garde);const {pointeurDecale}=garde,dansMain=s=>"int main(void) {\n"+s+"\n}";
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
test("a moved pointer is refused, whatever its wide type",()=>{
 for(const [s,nom] of [["int *p = t;\n p++;","p"],["int *p; x = *(p + 1);","p"],["int *p; *p++;","p"],["int t[3]; int *p = t + 2;","t"],["int *p; p += 2;","p"],["int *a; q = 1 + a;","a"],["int *p; p = (p) + 1;","p"],["int a = 1, b = 2, *p; p--;","p"],["double t[3]; x = *(t + 1);","t"],["unsigned int *u; ++u;","u"],["short s[2]; f(s + 1);","s"],["char *mots[2]; x = *(mots + 1);","mots"],["for (int *p = t; p < f; p++) x = *p;","p"],["int *p; return *(p + 1);","p"]])assert.equal(pointeurDecale(dansMain(s)),nom,s);
 assert.equal(pointeurDecale("typedef int Entier;\n"+dansMain("Entier t[2]; x = *(t + 1);")),"t");
 assert.equal(pointeurDecale("int somme(int *t, int n) { return *(t + n); }\n"+dansMain("return 0;")),"t");
 assert.equal(pointeurDecale("int t[3];\n"+dansMain("x = *(t + 1);")),"t","un tableau global");
});
test("correct programs are never refused",()=>{
 for(const s of ["int *p; y = *p + 1;","int *p; (*p)++;","int *p; ++*p;","int *p; *p += 2;","int t[3]; t[1] = t[0] + 1; i++;","int t[3]; x = i + t[0]; t[0]++; ++t[1];",'int *p; printf("p + 1"); // p + 1',"int *p; int x = 2 * *p - 1;","int *p; return *p + 1;","int *p; if (x) y = 1; else *p = *p - 1;","char *s; s++; x = *(s + 1);","char s[4]; x = *(s + 1);","int a = 2 * b; a = a + 1; a++;","int n = 4; int t[4]; n = n - 1;","int *p; x = (int)p + 1;","int *p = malloc(3 * sizeof(int)); p[0] = 1;","int t[2] = {1 + 2, 3}; int x = 4, y = x + 1; y++;"])assert.equal(pointeurDecale(dansMain(s)),null,s);
 // Le même nom, pointeur ici, nombre là.
 for(const s of ["void f(int *n) {\n *n = *n - 1;\n}\nint main(void) {\n int n = 3; n = n - 1;\n}","void f(int *n);\nint main(void) { int n = 3; n++; return n; }","void f(int *n) { *n = 1; } int main(void) { int n = 3; n++; }","int n[2];\nint f(int n) { return n + 1; }"])assert.equal(pointeurDecale(s),null,s);
 for(const s of ["","{","int main(void) {","}}}","int *p","((((","int t[","for(;;){"])assert.doesNotThrow(()=>pointeurDecale(s),s);
});
test("every page that runs C goes through the guard and names a limit, not a fault",()=>{
 for(const [f,chemin] of [["academy-v4",'"./pointer-guard.js"'],["academy",'"../academy-v4/pointer-guard.js"']]){const w=readFileSync(f+"/compile-worker.js","utf8");assert.ok(w.includes(chemin),f);assert.ok(w.indexOf("pointeurDecale(item.source)")<w.indexOf("compileBinary(item.source)"),f);assert.match(w,/phase:"limit"/);}
 assert.match(garde.limitePointeur("p"),/^Limite de Campus.*p\[1\]/);assert.match(expliquerErreur(garde.limitePointeur("p")),/limite de Campus.*p\[i\]/);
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
