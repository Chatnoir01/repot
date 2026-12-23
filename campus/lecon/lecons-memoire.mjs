// La pile d'appels, puis les pointeurs. Même règle que lecons.mjs : une trace se calcule, seul un moteur réel exécute.
// Le compilateur C embarqué refuse &x et se trompe sur p + 1. Ce qui s'exécute ici n'utilise que *p, p[i] et des tableaux
// passés à une fonction ; les scènes qui montrent & sont des schémas et portent un avis.
import {L} from "./outils.mjs";

/* ---------- Écrire un programme à fonctions dans trois langages ---------- */
const choisir=(x,lang)=>x&&typeof x==="object"?x[lang]:x;
const dit=m=>({js:`console.log("${m}")`,python:`print("${m}")`,c:`printf("${m}\\n")`});
const montre=x=>({js:`console.log(${x})`,python:`print(${x})`,c:`printf("%d\\n", ${x})`});
const range=(n,x)=>({js:`let ${n} = ${x}`,python:`${n} = ${x}`,c:`int ${n} = ${x}`});
const nul=n=>({js:`${n} === 0`,python:`${n} == 0`,c:`${n} == 0`});
export function ecrireProgramme(lang,fonctions,principal){
 const py=lang==="python",pas=py?"    ":"  ",r=[];
 const bloc=(liste,d)=>{for(const x of liste){
  if(x.si){r.push(L(x.cle,d+(py?`if ${choisir(x.si,lang)}:`:`if (${choisir(x.si,lang)}) {`)));bloc(x.alors,d+pas);if(!py)r.push(L("",d+"}"));}
  else r.push(L(x.cle,d+choisir(x.x,lang)+(py?"":";")));}};
 if(lang==="c")r.push(L("","#include <stdio.h>"));
 for(const f of fonctions){
  r.push(L(f.cle||"",py?`def ${f.nom}(${f.p.join(", ")}):`:lang==="c"?`${f.rend===false?"void":"int"} ${f.nom}(${f.p.map(p=>"int "+p).join(", ")||"void"}) {`:`function ${f.nom}(${f.p.join(", ")}) {`));
  bloc(f.corps,pas);if(!py)r.push(L("","}"));
 }
 if(lang==="c"){r.push(L("","int main(void) {"));bloc(principal,"  ");r.push(L("","  return 0;"),L("","}"));}else bloc(principal,"");
 return r;
}
const i=(cle,x)=>({cle,x}),socle=lang=>lang==="c"?"main":"programme",texteDe=l=>l.map(x=>x.texte).join("\n");
const rendA=(lang,corps,appel)=>lang==="c"?`#include <stdio.h>\n${corps}\nint main(void) {\n  printf("%d\\n", ${appel});\n  return 0;\n}`:corps+"\n"+(lang==="python"?`print(${appel})`:`console.log(${appel});`);

/* ---------- La pile d'appels ---------- */
const cuisine=lang=>ecrireProgramme(lang,[
 {nom:"laver",p:[],rend:false,corps:[i("l1",dit("eau")),i("l2",dit("savon"))]},
 {nom:"cuisiner",p:[],rend:false,corps:[i("c1","laver()"),i("c2",dit("feu"))]}
],[i("p1","cuisiner()"),i("p2",dit("table"))]);
export const etapesCuisine=lang=>{const b=socle(lang),cadres=(...n)=>[b,...n].map(nom=>({nom,vars:{}}));return [
 {cle:"p1",pile:cadres(),geste:"entrer",aide:"La ligne contient des parenthèses après un nom : elle appelle cuisiner.",fait:"cuisiner est posée sur la pile. Le reste du programme attend."},
 {cle:"c1",pile:cadres("cuisiner"),geste:"entrer",aide:"Cette ligne appelle encore une fonction : laver.",fait:"laver est posée au-dessus. cuisiner attend, elle n’est pas finie."},
 {cle:"l1",pile:cadres("cuisiner","laver"),geste:"suivre",sortie:"eau",aide:"Rien n’est appelé ici, et laver a encore une ligne.",fait:"On reste dans laver : c’est elle qui est en haut."},
 {cle:"l2",pile:cadres("cuisiner","laver"),geste:"finir",sortie:"savon",aide:"C’est la dernière ligne de laver. Que fait-on quand une fonction est finie ?",fait:"laver quitte la pile. cuisiner reprend juste après son appel."},
 {cle:"c2",pile:cadres("cuisiner"),geste:"finir",sortie:"feu",aide:"C’est la dernière ligne de cuisiner.",fait:"cuisiner quitte la pile. Le programme reprend après son appel."},
 {cle:"p2",pile:cadres(),geste:"finir",sortie:"table",aide:"C’est la dernière ligne du programme : il n’y a rien après.",fait:"La pile est vide : le programme est terminé."}
];};
export const programmeFacture=lang=>([n])=>ecrireProgramme(lang,[
 {nom:"livraison",p:["n"],corps:[i("livraison","return n * 2")]},
 {nom:"facture",p:["n"],corps:[i("frais",range("frais","livraison(n - 1)")),i("retour","return n * 10 + frais")]}
],[i("sortie",montre(`facture(${n})`))]);
export function traceFacture([n],lang){
 const b={nom:socle(lang),vars:{}},f=v=>({nom:"facture",vars:v}),frais=(n-1)*2,total=n*10+frais,pas=(cle,pile,change,note,plus={})=>({cle,variables:{},pile,change,note,...plus});
 return [
  pas("sortie",[b],[],`Pour afficher, il faut connaître facture(${n}). Le programme s’arrête ici et attend.`),
  pas("frais",[b,f({n})],["n"],`facture est posée sur la pile avec sa boîte n, qui vaut ${n}. Elle a besoin de livraison(${n-1}).`),
  pas("livraison",[b,f({n}),{nom:"livraison",vars:{n:n-1}}],["n"],`livraison a sa propre boîte n : ${n-1}. Celle de facture vaut toujours ${n}. Elle renvoie ${n-1} * 2 = ${frais}.`),
  pas("frais",[b,f({n,frais})],["frais"],`livraison est finie : elle quitte la pile avec son n. facture reprend et range ${frais} dans frais.`),
  pas("retour",[b,f({n,frais})],[],`${n} * 10 + ${frais} = ${total}. facture renvoie ${total} à celui qui l’attendait.`),
  pas("sortie",[b],[],`facture a quitté la pile. On peut enfin afficher ${total}.`,{sortie:String(total)})
 ];
}
export const programmeSomme=lang=>([n])=>ecrireProgramme(lang,[
 {cle:"def",nom:"somme",p:["n"],corps:[{cle:"test",si:nul("n"),alors:[i("stop","return 0")]},i("suite","return n + somme(n - 1)")]}
],[i("sortie",montre(`somme(${n})`))]);
export function traceSomme([n],lang){
 const pile=[{nom:socle(lang),vars:{}}],pas=[],noter=(cle,change,note,plus={})=>pas.push({cle,variables:{},pile:pile.map(c=>({nom:c.nom,vars:{...c.vars}})),change,note,...plus});
 noter("sortie",[],`Pour afficher, il faut connaître somme(${n}).`);
 const appeler=k=>{
  pile.push({nom:"somme",vars:{n:k}});noter("test",["n"],k===0?"n vaut 0 : c’est la condition d’arrêt.":`Un nouvel appel est posé, avec sa boîte n = ${k}. Ce n’est pas 0, on continue.`);
  let r=0;
  if(k===0)noter("stop",[],"Plus besoin de rappeler somme. Cet appel renvoie 0 tout de suite.");
  else{noter("suite",[],`Il faut somme(${k-1}) pour calculer ${k} + … : cet appel attend.`);const recu=appeler(k-1);pile.at(-1).vars["reçu"]=recu;r=k+recu;noter("suite",["reçu"],`somme(${k-1}) a renvoyé ${recu}. On reprend : ${k} + ${recu} = ${r}, renvoyé.`);}
  pile.pop();return r;
 };
 const total=appeler(n);noter("sortie",[],`Tous les appels sont finis. On affiche ${total}.`,{sortie:String(total)});return pas;
}
const nIntact=lang=>ecrireProgramme(lang,[{nom:"changer",p:["n"],rend:false,corps:[i("","n = 0")]}],[i("",range("n",5)),i("","changer(n)"),i("",montre("n"))]);
const boiteDisparue=lang=>ecrireProgramme(lang,[{cle:"a",nom:"calculer",p:[],rend:false,corps:[i("b",range("total",12))]}],[i("c","calculer()"),i("bug",montre("total"))]);
const recursif=(nom,arret,suite)=>lang=>texteDe(ecrireProgramme(lang,[{nom,p:["n"],corps:[{cle:"",si:nul("n"),alors:[i("",arret)]},i("",suite)]}],[])).replace("#include <stdio.h>\n","").replace(/\nint main\(void\) \{\n {2}return 0;\n\}$/,"");
const pierres=n=>n*(n+1)*(2*n+1)/6;
const troue=lang=>{const t=recursif("produit","return @0","return n * produit(@1)")(lang).split(/@(\d)/);return t.map((x,k)=>k%2?Number(x):x);};

export const pileAppels={
 titre:"La pile d’appels",resume:"Voir qui attend qui quand une fonction en appelle une autre, ou s’appelle elle-même.",duree:13,suite:"texte",
 acquis:["Suivre l’ordre des appels et des retours","Distinguer deux boîtes qui portent le même nom","Savoir quand une variable disparaît","Suivre une fonction qui s’appelle elle-même","Écrire une fonction récursive avec son arrêt"],
 scenes:[
  {id:"joue-pile",type:"empiler",titre:"À toi d’être l’ordinateur",texte:"Regarde la ligne en vert. Que faut-il faire ensuite ?",code:cuisine,etapes:etapesCuisine,gestes:[["entrer","Entrer dans l’appel"],["suivre","Ligne suivante"],["finir","Finir et revenir"]],
   fin:"La dernière fonction posée est toujours la première finie. L’ordinateur range les appels comme une pile d’assiettes."},
  {id:"ordre-messages",type:"choix",titre:"Qui finit en premier ?",texte:"Le programme appelle cuisiner, qui appelle laver.",code:cuisine,choix:["Le programme","cuisiner","laver","Les trois en même temps"],bonne:2,juste:"Oui : laver est posée en dernier, donc elle finit en premier. Les deux autres l’attendent.",faux:"cuisiner ne peut pas finir tant que laver travaille, et le programme attend cuisiner. La dernière posée, laver, finit donc en premier."},
  {id:"idee-pile",type:"expliquer",titre:"Un appel met les autres en attente",visuel:{pile:[{nom:"programme",vars:{}},{nom:"facture",vars:{n:3}},{nom:"livraison",vars:{n:2}}]},
   facons:[["Au quotidien","Tu cuisines, le téléphone sonne, et pendant l’appel on frappe à la porte. Tu ouvres la porte, puis tu finis l’appel, puis tu reprends la cuisine là où tu en étais. La dernière interruption se termine en premier."],["En schéma","Chaque appel pose un cadre sur la pile, avec ses propres boîtes. Seul le cadre du haut travaille. Quand il a fini, il est retiré, et celui du dessous reprend."],["Précisément","Un appel crée un cadre qui contient les paramètres, les variables locales et l’endroit où revenir. Au return, le cadre est supprimé et l’exécution reprend juste après l’appel, avec la valeur renvoyée."]]},
  {id:"suivre-pile",type:"trace",titre:"Deux boîtes n en même temps",texte:"Une facture : 10 € par article, et 2 € de livraison par article sauf le premier.",valeurs:[3],etiquettes:["Articles"],min:1,max:9,code:programmeFacture,trace:traceFacture},
  {id:"n-intact",type:"choix",titre:"Que va-t-il afficher ?",texte:"La fonction changer met n à 0.",code:nIntact,choix:["0","5","Rien","Une erreur"],bonne:1,juste:"Exact. changer a reçu une copie de 5 dans sa propre boîte n. Cette boîte a disparu avec elle.",faux:"changer travaille sur sa propre boîte n, une copie. Quand elle finit, cette boîte disparaît. Le n du programme vaut toujours 5."},
  {id:"boite-disparue",type:"bug",titre:"Touche la ligne qui échoue",texte:"On attend 12, mais on obtient une erreur.",code:boiteDisparue,juste:"Oui : total vivait dans le cadre de calculer. Ce cadre a été retiré, total aussi. Il faudrait que calculer renvoie sa valeur avec return.",faux:"calculer fonctionne : elle range bien 12 dans total. Mais total n’existe que pendant l’appel. La ligne qui le lit après échoue."},
  {id:"idee-recursion",type:"expliquer",titre:"Une fonction peut s’appeler elle-même",visuel:{pile:[{nom:"somme",vars:{n:2}},{nom:"somme",vars:{n:1}},{nom:"somme",vars:{n:0}}]},
   facons:[["Au quotidien","Dans une file, tu veux connaître ta place. Tu demandes à la personne devant, qui demande à celle de devant, jusqu’à la première, qui répond « 1 ». Chacun ajoute 1 à la réponse reçue."],["En schéma","Chaque appel pose un nouveau cadre, avec un n plus petit. Le cadre où n vaut 0 répond sans rappeler personne. Ensuite, les cadres se retirent un par un en complétant le calcul."],["Précisément","Une fonction récursive a deux parties : un cas d’arrêt, qui renvoie une valeur sans nouvel appel, et un cas général, qui s’appelle avec une valeur plus proche de l’arrêt. Sans arrêt, la pile déborde."]]},
  {id:"suivre-somme",type:"trace",titre:"La pile monte, puis redescend",texte:"somme(3) veut dire 3 + 2 + 1. Regarde les cadres s’empiler, puis se retirer.",valeurs:[3],etiquettes:["n"],min:0,max:4,code:programmeSomme,trace:traceSomme},
  {id:"combien-appels",type:"choix",titre:"Combien d’appels en tout ?",texte:"On lance somme(3). Compte aussi le premier appel et celui qui s’arrête.",code:lang=>programmeSomme(lang)([3]),choix:["1","3","4","6"],bonne:2,juste:"Oui : somme(3), somme(2), somme(1) et somme(0). Le dernier est celui qui arrête tout.",faux:"Compte les cadres : somme(3), somme(2), somme(1), puis somme(0), qui s’arrête. Cela fait 4 appels. 6 est le résultat, pas le nombre d’appels."},
  {id:"ranger-somme",type:"ordre",titre:"Reconstruis la fonction",texte:"Elle doit s’arrêter à 0, et le programme affiche somme(4).",cles:["def","test","stop","suite","sortie"],code:lang=>programmeSomme(lang)([4]),juste:"L’arrêt est vérifié avant tout nouvel appel. C’est lui qui empêche la pile de grandir sans fin.",faux:"Dans la fonction, on teste d’abord si n vaut 0, et on renvoie 0. Sinon, on rappelle somme. L’affichage vient après la fonction."},
  {id:"vraie-somme",type:"executer",titre:"Lance le vrai programme",texte:"4 + 3 + 2 + 1. Vérifie, puis essaie un autre nombre. Et si tu retirais l’arrêt ?",code:lang=>programmeSomme(lang)([4]),attendu:"10",symboles:["=","+","-","*","(",")","{","}",";"]},
  {id:"produit",type:"completer",titre:"Même forme, autre calcul",texte:"produit(4) doit valoir 4 × 3 × 2 × 1. Remplis les deux trous.",cas:[[3],[5]],attendu:([n])=>String(Array.from({length:n},(_,k)=>k+1).reduce((a,b)=>a*b,1)),assemble:(lang,[n],corps)=>rendA(lang,corps,`produit(${n})`),
   gabarit:{js:troue("js"),python:troue("python"),c:troue("c")},jetons:["1","0","n - 1","n + 1"],solution:[0,2],juste:"L’arrêt renvoie 1, car multiplier par 1 ne change rien. Et n - 1 se rapproche de l’arrêt à chaque appel.",faux:"Si l’arrêt renvoie 0, tout le produit devient 0. Et chaque nouvel appel doit se rapprocher de 0."},
  {id:"seul-pyramide",type:"ecrire",titre:"À toi, sans aide",texte:"Écris la fonction pierres(n). L’étage du bas compte n * n pierres. Au-dessus, il y a une pyramide de n - 1 étages. Avec 0 étage, il n’y a aucune pierre.",depart:{js:"",python:"",c:""},cas:[[3],[1],[0],[5]],libelle:([n])=>n+" étage"+(n>1?"s":""),attendu:([n])=>String(pierres(n)),assemble:(lang,[n],corps)=>rendA(lang,corps,`pierres(${n})`),symboles:["(",")","{","}","=","*","+","-",";",":"],
   indice:{js:"D’abord if (n === 0) { return 0; }. Ensuite, renvoie n * n plus pierres(n - 1).",python:"D’abord if n == 0: puis return 0, décalé de 8 espaces. Ensuite, renvoie n * n plus pierres(n - 1).",c:"D’abord if (n == 0) { return 0; }. Ensuite, renvoie n * n plus pierres(n - 1)."},
   solution:Object.fromEntries(["js","python","c"].map(l=>[l,recursif("pierres","return 0","return n * n + pierres(n - 1)")(l)])),
   ecart:([v],n,t)=>/^(undefined|None|NaN)$/.test(t)?"Un des appels ne renvoie rien. Il faut return dans l’arrêt et dans le calcul.":v>1&&n===v*v?"Tu comptes seulement l’étage du bas. Ajoute la pyramide du dessus : pierres(n - 1).":v>1&&n===v*(v+1)/2?"Chaque étage compte n * n pierres, pas n.":v===0&&n!==0?"Avec 0 étage, il faut renvoyer 0.":null}
 ]};

/* ---------- Les pointeurs, en C ---------- */
const enC=(lignes,fonctions=[])=>[L("","#include <stdio.h>"),...fonctions,L("","int main(void) {"),...lignes,L("","  return 0;"),L("","}")];
const voir=(cle,x)=>L(cle,`  printf("%d\\n", ${x});`);
export const programmeFleche=()=>([v])=>enC([L("t",`  int t[2] = {${v}, 2};`),L("p","  int *p = t;"),L("ecrit","  *p = *p + 1;"),voir("sortie","t[0]")]);
export const traceFleche=([v])=>{const p="→ t[0]",pas=(cle,rangee,lue,variables,change,note,plus={})=>({cle,rangee,lue,variables,change,fleches:variables.p?{p:0}:{},note,...plus});return [
 pas("t",[v,2],null,{},[],`t contient deux cases côte à côte : ${v} et 2.`),
 pas("p",[v,2],null,{p},["p"],"p ne contient pas une valeur de t. Il contient l’endroit où se trouve la première case : une adresse."),
 pas("ecrit",[v,2],0,{p},[],`À droite du signe =, *p veut dire « la case que p vise ». On y lit ${v}, et on ajoute 1.`),
 pas("ecrit",[v+1,2],0,{p},[],`À gauche, *p désigne la même case. On y range ${v+1}. p, lui, n’a pas bougé.`),
 pas("sortie",[v+1,2],0,{p},[],`On lit t[0] : ${v+1}. La case a changé sans qu’on écrive son nom.`,{sortie:String(v+1)})];};
const fonctionAjouter=[L("","void ajouter(int *n) {"),L("corps","  *n = *n + 1;"),L("","}")];
export const programmeAdresse=()=>([v])=>enC([L("score",`  int score = ${v};`),L("appel","  ajouter(&score);"),voir("sortie","score")],fonctionAjouter);
export const traceAdresse=([v])=>{const m=x=>({nom:"main",vars:{score:x}}),a={nom:"ajouter",vars:{n:"→ score"}},pas=(cle,pile,change,note,plus={})=>({cle,variables:{},pile,change,note,...plus});return [
 pas("score",[m(v)],["score"],`score vit dans le cadre de main. Il vaut ${v}.`),
 pas("appel",[m(v)],[],"&score se lit « l’adresse de score ». C’est cet endroit qu’on donne à ajouter, pas la valeur."),
 pas("corps",[m(v),a],["n"],"ajouter a son propre cadre. Sa boîte n contient une flèche vers le score de main."),
 pas("corps",[m(v+1),a],[],`*n suit la flèche. On lit ${v}, on ajoute 1, et on range ${v+1} dans le score de main.`),
 pas("sortie",[m(v+1)],[],`ajouter a disparu avec sa flèche. Mais score a bien changé : ${v+1}.`,{sortie:String(v+1)})];};
const parTableau=enC([L("score","  int score[1] = {5};"),L("appel","  ajouter(score);"),voir("sortie","score[0]")],fonctionAjouter);

export const pointeurs={
 titre:"Les pointeurs",resume:"Donner l’endroit d’une valeur au lieu d’une copie, et la changer à distance.",duree:14,suite:"sql",langues:["c"],
 acquis:["Distinguer copier une valeur et partager une case","Lire et écrire avec *p","Éviter la confusion entre p et *p","Savoir à quoi sert &","Écrire une fonction qui change les cases d’un tableau"],
 scenes:[
  {id:"copie-valeur",type:"choix",titre:"Que va-t-il afficher ?",texte:"b reçoit la valeur de a, puis b change.",code:()=>enC([L("","  int a = 5;"),L("","  int b = a;"),L("","  b = 9;"),voir("","a")]),choix:["5","9","14","Une erreur"],bonne:0,juste:"Oui : b a reçu une copie. Changer la copie ne change pas l’original.",faux:"int b = a copie la valeur 5 dans une nouvelle boîte. Ensuite, seule la boîte b change. a vaut toujours 5."},
  {id:"partager",type:"partage",titre:"Copie ou même case ?",texte:"Le but : t doit contenir 8 et 4. Lance des lignes et regarde ce qui bouge.",depart:[5,2],but:[8,4],actions:[{code:"copie[0] = 8;",sur:"copie",case:0,valeur:8},{code:"p[0] = 8;",sur:"t",case:0,valeur:8},{code:"t[1] = 4;",sur:"t",case:1,valeur:4}],solution:[1,2],
   fin:"p et t désignent les mêmes cases : écrire par l’un se voit par l’autre. copie a ses propres cases."},
  {id:"idee-pointeur",type:"expliquer",titre:"Un pointeur contient un endroit",visuel:{tableau:[5,2],nom:"t",fleches:{p:0}},
   facons:[["Au quotidien","Donner la photo d’une maison ne permet pas de repeindre ses murs. Donner son adresse, oui : la personne s’y rend et change la vraie maison. Un pointeur est une adresse, pas une photo."],["En schéma","p est une petite boîte qui contient une flèche. Écrire *p, c’est suivre la flèche et arriver à la case visée. Écrire p tout seul, c’est parler de la flèche."],["Précisément","int *p déclare une variable qui contient l’adresse d’un entier. Avec int *p = t, p reçoit l’adresse de la première case de t. *p lit ou modifie l’entier rangé à cette adresse. p[0] désigne la même case."]]},
  {id:"suivre-fleche",type:"trace",titre:"Suis la flèche",texte:"p vise la première case de t. Regarde quelle boîte change.",valeurs:[5],etiquettes:["Première case"],min:0,max:20,tableau:"t",code:programmeFleche,trace:traceFleche},
  {id:"deux-fleches",type:"choix",titre:"Et avec deux flèches ?",texte:"q reçoit la même flèche que p.",code:()=>enC([L("","  int t[2] = {5, 2};"),L("","  int *p = t;"),L("","  int *q = p;"),L("","  *q = 4;"),voir("","*p")]),choix:["5","2","4","9"],bonne:2,juste:"Exact. int *q = p copie la flèche, pas la case. Il y a deux flèches vers une seule case.",faux:"q et p visent la même case, t[0]. En écrivant 4 par q, on change cette case. *p la relit : 4."},
  {id:"oubli-etoile",type:"bug",titre:"Touche la ligne à corriger",texte:"On veut ranger 9 dans la case visée. Le programme ne le fait pas.",code:()=>enC([L("a","  int t[1] = {5};"),L("b","  int *p = t;"),L("bug","  p = 9;"),voir("c","t[0]")]),juste:"Oui : p = 9 remplace la flèche par n’importe quoi. Pour changer la case visée, il faut *p = 9.",faux:"La case, la flèche et l’affichage sont bons. Mais p = 9 change la flèche elle-même. La case visée s’écrit *p."},
  {id:"ranger-fleche",type:"ordre",titre:"Reconstruis le programme",texte:"Il doit afficher 6.",cles:["t","p","ecrit","sortie"],code:()=>programmeFleche()([5]),juste:"La case existe d’abord, puis la flèche la vise, puis on écrit à travers elle.",faux:"Une flèche doit viser quelque chose qui existe déjà. On crée t, puis p, puis on utilise *p, et on affiche en dernier."},
  {id:"idee-adresse",type:"expliquer",titre:"& donne l’adresse d’une variable",visuel:{code:{c:"ajouter(&score);"}},
   facons:[["Au quotidien","Tu demandes à quelqu’un d’arroser tes plantes. Lui décrire les plantes ne sert à rien : il lui faut ton adresse. &score, c’est donner l’adresse de score pour qu’on puisse agir dessus."],["En schéma","Deux cadres sont sur la pile. La boîte n du cadre du haut contient une flèche qui descend jusqu’à score, dans le cadre du dessous."],["Précisément","&x a pour valeur l’adresse de la variable x. Une fonction qui reçoit int *n peut modifier x avec *n. Le nom d’un tableau donne déjà l’adresse de sa première case : on n’y met pas de &."]]},
  {id:"suivre-adresse",type:"trace",titre:"Changer la variable d’un autre cadre",texte:"Tu connais la pile. Voici une flèche qui passe d’un cadre à l’autre.",avis:"Schéma calculé par la leçon, pas une exécution. Le petit moteur C de Campus ne sait pas encore lancer &. Un compilateur C habituel accepte ce programme.",valeurs:[5],etiquettes:["score"],min:0,max:20,code:programmeAdresse,trace:traceAdresse},
  {id:"valeur-ou-adresse",type:"choix",titre:"Quelle ligne change vraiment score ?",texte:"La fonction ajouter attend une adresse. score est une variable simple.",code:()=>fonctionAjouter,choix:["ajouter(score);","ajouter(&score);","ajouter(*score);"],bonne:1,juste:"Oui : &score donne l’adresse de score. La fonction peut suivre cette flèche.",faux:"score donne une valeur, et *score suivrait une flèche qui n’existe pas. Pour donner l’endroit, on écrit &score."},
  {id:"vrai-ajouter",type:"executer",titre:"Lance le vrai programme",texte:"Ici, score est un tableau d’une case. Son nom est déjà une adresse : pas besoin de &.",code:()=>parTableau,attendu:"6",bravo:"La fonction ne renvoie rien, et pourtant score a changé.",symboles:["*","[","]","=","+","(",")",";"]},
  {id:"copier-case",type:"completer",titre:"D’une case à l’autre",texte:"La fonction copie la case visée par de dans la case visée par vers.",cas:[[7],[3]],attendu:([v])=>String(v),assemble:(l,[v],corps)=>`#include <stdio.h>\n${corps}\nint main(void) {\n  int a[1] = {${v}};\n  int b[1] = {0};\n  met(a, b);\n  printf("%d\\n", b[0]);\n  return 0;\n}`,
   gabarit:{c:["void met(int *de, int *vers) {\n  ",0," = ",1,";\n}"]},jetons:["*vers","*de","vers","de"],solution:[0,1],juste:"Les deux étoiles suivent les deux flèches : on lit dans une case, on écrit dans l’autre.",faux:"La case qui reçoit est à gauche du signe =. Sans étoile, on change la flèche, pas la case."},
  {id:"seul-remise",type:"ecrire",titre:"À toi, sans aide",texte:"Écris la fonction remise, qui reçoit int *prix et enlève 2 à chacune des 3 cases. Elle ne renvoie rien.",depart:{c:""},cas:[[10,5,8],[2,30,4]],libelle:v=>"Prix "+v.join(", "),attendu:v=>v.map(x=>x-2).join("\n"),symboles:["(",")","{","}","*","[","]","=","-","<","+",";"],
   assemble:(l,v,corps)=>`#include <stdio.h>\n${corps}\nint main(void) {\n  int prix[3] = {${v.join(", ")}};\n  remise(prix);\n  printf("%d\\n%d\\n%d\\n", prix[0], prix[1], prix[2]);\n  return 0;\n}`,
   indice:{c:"La structure est void remise(int *prix) { … }. Dedans, crée int i; puis une boucle de 0 à 3, et change prix[i]."},
   solution:{c:"void remise(int *prix) {\n  int i;\n  for (i = 0; i < 3; i++) {\n    prix[i] = prix[i] - 2;\n  }\n}"},
   ecart:(v,n,t)=>{const o=t.split("\n").map(Number);return t===v.join("\n")?"Les prix n’ont pas changé. Écris-tu bien dans prix[i], et pas dans une copie ?":o[0]===v[0]-2&&o[1]===v[1]&&o[2]===v[2]?"Seule la première case a changé. *prix désigne une seule case : il faut les parcourir toutes.":o[2]===v[2]&&o[1]===v[1]-2?"La dernière case n’a pas changé. La boucle doit faire 3 tours.":null;}}
 ]};
