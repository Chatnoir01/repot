import test from "node:test";
import assert from "node:assert/strict";
import {CampusC,executer} from "../scripts/moteur-c.mjs";
import {corpus,plusieursFichiers} from "./corpus-c.mjs";

const net=t=>t.split("\n").map(l=>l.trimEnd()).join("\n").trim();
for(const p of corpus)test("C : "+p.nom,async()=>{
 const r=await executer(p.source,{stdin:p.stdin});assert.equal(r.erreur,null);assert.equal(net(r.stdout),p.attendu);assert.equal(r.exitCode,p.code);
});
test("C : le pas à pas donne le même résultat que l'exécution normale",async()=>{
 for(const p of corpus){let pas=0;const r=await executer(p.source,{stdin:p.stdin,trace:true,pas:()=>{pas++;}});assert.equal(net(r.stdout),p.attendu,p.nom);assert.ok(pas>0,p.nom);}
});
test("C : plusieurs fichiers reliés",async()=>{
 const r=await executer(plusieursFichiers.sources);assert.equal(net(r.stdout),plusieursFichiers.attendu);
 assert.throws(()=>CampusC.compiler({"a.c":"int f(void);int main(void){return f();}"}),/undefined reference to 'f'/);
 assert.throws(()=>CampusC.compiler({"a.c":"int f(void){return 1;}int main(void){return f();}","b.c":"int f(void){return 2;}"}),/multiple definition of 'f'/);
});

const M=corps=>"#include <stdio.h>\n#include <stdlib.h>\nint main(void) {\n"+corps+"\nreturn 0;\n}\n";
const refuse=(nom,source,motif,ligne)=>test("C refusé : "+nom,()=>assert.throws(()=>CampusC.compiler(source),e=>{assert.ok(e instanceof CampusC.ErreurC,String(e.stack));assert.match(e.message,motif);if(ligne)assert.equal(e.ligne,ligne,e.message);return true;}));
refuse("point-virgule oublié",M("int x = 5\nx++;"),/expected ';'/);
refuse("nom inconnu",M("x = 5;"),/'x' undeclared/,4);
refuse("fonction mal écrite",M('prinft("a");'),/voulais-tu écrire « printf »/,4);
refuse("accolade manquante","int main(void) {\n if (1) {\n return 0;\n",/expected '\}'/);
refuse("trop peu d'arguments","int f(int a, int b) { return a + b; }\nint main(void) { return f(1); }",/too few arguments/,2);
refuse("trop d'arguments","int f(int a) { return a; }\nint main(void) { return f(1, 2); }",/too many arguments/,2);
refuse("types incompatibles",M("struct A { int a; } s; int x; x = s;"),/incompatible/,4);
refuse("goto annoncé comme une limite",M("goto fin; fin: ;"),/Limite de Campus/);
refuse("champ inconnu",M("struct P { int age; } p; p.agee = 1;"),/Voulais-tu écrire « age »/,4);

const arrete=(nom,corps,motif,ligne)=>test("C arrêté : "+nom,async()=>{const r=await executer(M(corps));assert.equal(r.ok,false,r.stdout);assert.match(r.erreur,motif);if(ligne)assert.equal(r.ligne,ligne,r.erreur);});
arrete("adresse nulle",'int *p = NULL;\nprintf("a");\n*p = 3;',/segmentation/,6);
arrete("case hors du tableau","int t[3] = {1, 2, 3}, i = 3;\nt[i] = 4;",/case 3, mais ce tableau a 3 cases/,5);
arrete("division par zéro",'int a = 0;\nprintf("%d", 4 / a);',/division par zéro/i,5);
arrete("texte constant modifié",'char *s = "abc";\ns[0] = 65;',/guillemets/,5);
arrete("double libération","int *p = malloc(4);\nfree(p);\nfree(p);",/déjà rendu/);
arrete("adresse libérée invalide","int x;\nfree(&x);",/invalid pointer/);
arrete("fichier non ouvert",'FILE *f = fopen("absent", "r");\nfgetc(f);',/fopen a rendu NULL/);
arrete("impression sans fin",'for (;;) printf("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa");',/beaucoup trop de texte/);
test("C arrêté : appels sans fin",async()=>{for(const s of ["int f(int n) { return f(n + 1) + 1; }\nint main(void) { return f(0); }","int f(int n) { int t[100]; t[0] = n; return f(n + 1) + t[0]; }\nint main(void) { return f(0); }"]){const r=await executer(s);assert.equal(r.ok,false);assert.match(r.erreur,/stack overflow/);}});
test("C : la mémoire demandée est bornée et les oublis de free sont comptés",async()=>{
 let r=await executer(M('int n = 0; while (n < 5000 && malloc(1 << 20)) n++; printf("%d", n < 5000);'));assert.equal(r.erreur,null);assert.equal(r.stdout,"1");
 r=await executer(M("malloc(12); free(malloc(5));"));assert.deepEqual(r.fuites,{blocs:1,octets:12});
});
test("C : les fichiers donnés sont lus, ceux créés sont rendus",async()=>{
 const r=await executer(M('int a, b; FILE *f = fopen("e.txt", "r"); fscanf(f, "%d %d", &a, &b); fclose(f); f = fopen("s.txt", "w"); fprintf(f, "%d", a * b); fclose(f);'),{fichiers:{"e.txt":"6 7"}});
 assert.equal(r.erreur,null);assert.equal(new TextDecoder().decode(r.fichiers["s.txt"]),"42");
});
test("C : scanf sans & prévient",()=>assert.match(CampusC.compiler(M('int x; scanf("%d", x);')).avertissements.join(),/ajoute & devant/));
