// Conditions, « tant que » et fonctions. Même règle que lecons.mjs : une trace se calcule
// à partir des valeurs choisies, seul un moteur réel annonce un résultat d'exécution.
import {L,enC,enveloppe,enveloppeC} from "./outils.mjs";

/* ---------- Conditions ---------- */
export const programmeTarif=lang=>([age])=>({
 js:[L("age",`let age = ${age};`),L("prix","let prix = 10;"),L("test","if (age < 12) {"),L("reduc","  prix = 6;"),L("","}"),L("sortie","console.log(prix);")],
 python:[L("age",`age = ${age}`),L("prix","prix = 10"),L("test","if age < 12:"),L("reduc","    prix = 6"),L("sortie","print(prix)")],
 c:enC(L("age",`  int age = ${age};`),L("prix","  int prix = 10;"),L("test","  if (age < 12) {"),L("reduc","    prix = 6;"),L("","  }"),L("sortie",'  printf("%d\\n", prix);'))
})[lang];
export function traceTarif([age]){
 const enfant=age<12,prix=enfant?6:10,pas=[
  {cle:"age",variables:{age},change:["age"],note:`On range ${age} dans la boîte age.`},
  {cle:"prix",variables:{age,prix:10},change:["prix"],note:"Le prix normal est 10."},
  {cle:"test",variables:{age,prix:10},change:[],note:enfant?`${age} < 12 est vrai : on entre dans le bloc.`:`${age} < 12 est faux : on saute le bloc, sans exécuter la ligne du milieu.`}];
 if(enfant)pas.push({cle:"reduc",variables:{age,prix:6},change:["prix"],note:"On est dans le bloc : 6 remplace 10 dans prix."});
 pas.push({cle:"sortie",variables:{age,prix},change:[],sortie:String(prix),note:`On affiche le prix : ${prix}.`});
 return pas;
}
const meteo=lang=>({
 js:[L("","let degres = 3;"),L("","if (degres > 15) {"),L("",'  console.log("veste");'),L("","} else {"),L("",'  console.log("manteau");'),L("","}")],
 python:[L("","degres = 3"),L("","if degres > 15:"),L("",'    print("veste")'),L("","else:"),L("",'    print("manteau")')],
 c:enC(L("","  int degres = 3;"),L("","  if (degres > 15) {"),L("",'    printf("veste\\n");'),L("","  } else {"),L("",'    printf("manteau\\n");'),L("","  }"))
})[lang];
const entree=lang=>({
 js:[L("age","let age = 18;"),L("test","if (age > 18) {"),L("oui",'  console.log("entre");'),L("sinon","} else {"),L("non",'  console.log("refus");'),L("","}")],
 python:[L("age","age = 18"),L("test","if age > 18:"),L("oui",'    print("entre")'),L("sinon","else:"),L("non",'    print("refus")')],
 c:enC(L("age","  int age = 18;"),L("test","  if (age > 18) {"),L("oui",'    printf("entre\\n");'),L("sinon","  } else {"),L("non",'    printf("refus\\n");'),L("","  }"))
})[lang];
const assembleLivraison=(lang,[p],corps)=>lang==="js"?enveloppe([`const panier = ${p};`,"let livraison = 5;"],corps,["console.log(livraison);"])
 :lang==="python"?enveloppe([`panier = ${p}`,"livraison = 5"],corps,["print(livraison)"])
 :enveloppeC([`  int panier = ${p};`,"  int livraison = 5;"],corps,['  printf("%d\\n", livraison);']);
const assembleGrand=(lang,[a,b],corps)=>lang==="js"?enveloppe([`const a = ${a};`,`const b = ${b};`,"let grand;"],corps,["console.log(grand);"])
 :lang==="python"?enveloppe([`a = ${a}`,`b = ${b}`],corps,["print(grand)"])
 :enveloppeC([`  int a = ${a};`,`  int b = ${b};`,"  int grand;"],corps,['  printf("%d\\n", grand);']);

export const conditions={
 titre:"Choisir avec une condition",resume:"Faire agir le programme différemment selon la situation.",duree:9,suite:"boucles",
 acquis:["Dire si une condition est vraie ou fausse","Suivre un programme qui saute des lignes","Choisir entre < et <=","Écrire une règle avec if"],
 scenes:[
  {id:"tri-tarif",type:"tri",titre:"Qui paie le tarif enfant ?",texte:"Règle du cinéma : moins de 12 ans. Range chaque âge.",valeurs:[8,15,12,30],unite:" ans",portes:["Tarif enfant","Plein tarif"],vrai:v=>v<12,
   juste:"Pour chaque personne, tu as posé une question à laquelle on répond par oui ou non. C’est exactement ce qu’est une condition.",faux:"Moins de 12 ans, cela veut dire 11 ou plus jeune. Celui qui a exactement 12 ans paie donc le plein tarif."},
  {id:"idee-condition",type:"expliquer",titre:"Une condition ouvre ou saute un passage",visuel:{nom:"age",valeur:8},
   facons:[["Au quotidien","S’il pleut, je prends un parapluie. S’il ne pleut pas, je sors sans rien faire de plus. La journée continue dans les deux cas."],["En schéma","Le programme arrive devant une porte. La condition est vraie : il passe par le bloc. Elle est fausse : il contourne le bloc et reprend juste après."],["Précisément","if évalue une comparaison qui vaut vrai ou faux. Le bloc ne s’exécute que si elle est vraie. < veut dire « plus petit que », <= « plus petit ou égal »."]]},
  {id:"suivre-tarif",type:"trace",titre:"Fais passer un spectateur",texte:"Avance ligne par ligne, puis essaie un âge de 12 ou plus.",valeurs:[8],etiquettes:["age"],min:0,max:20,code:programmeTarif,trace:traceTarif},
  {id:"quinze-ans",type:"choix",titre:"Que va-t-il afficher ?",texte:"Cette fois, le spectateur a 15 ans.",code:lang=>programmeTarif(lang)([15]),choix:["6","10","15","Rien"],bonne:1,juste:"Oui : 15 < 12 est faux, la ligne prix = 6 est sautée. prix vaut toujours 10.",faux:"15 < 12 est faux, donc prix = 6 ne s’exécute pas. L’affichage est après le bloc : il a lieu dans tous les cas, et montre 10."},
  {id:"sinon",type:"choix",titre:"Et avec un « sinon » ?",texte:"else veut dire « sinon » : son bloc sert quand la condition est fausse.",code:meteo,choix:["veste","manteau","veste, puis manteau"],bonne:1,juste:"Exact : 3 > 15 est faux, on prend le chemin du sinon.",faux:"Un seul des deux blocs s’exécute, jamais les deux. Comme 3 > 15 est faux, c’est celui du sinon : manteau."},
  {id:"limite",type:"bug",titre:"Touche la ligne qui ne respecte pas la règle",texte:"Règle : on entre à partir de 18 ans. Ce programme refuse une personne de 18 ans.",cle:"test",code:entree,juste:"Oui : age > 18 exclut 18. « À partir de » inclut la limite, il faut écrire age >= 18.",faux:"Cherche la ligne qui décide. 18 > 18 est faux, donc la personne est refusée. Pour inclure 18, on écrit >=."},
  {id:"ranger-tarif",type:"ordre",titre:"Reconstruis la règle",texte:"Le programme doit afficher 6 pour un enfant de 8 ans.",cles:["age","prix","test","reduc","sortie"],libres:[["age","prix"]],code:lang=>programmeTarif(lang)([8]),juste:"Les données d’abord, puis la question, la réduction à l’intérieur, et l’affichage à la fin.",faux:"La condition a besoin de age, et la réduction se place dans le bloc. Le prix normal doit être posé avant, sinon il écraserait la réduction."},
  {id:"vrai-tarif",type:"executer",titre:"Lance le vrai programme",texte:"Avec 8 ans, le prix devrait être 6. Vérifie, puis change l’âge pour obtenir 10.",code:lang=>programmeTarif(lang)([8]),attendu:"6"},
  {id:"seul-livraison",type:"ecrire",titre:"À toi, sans aide",texte:"La livraison coûte 5. Si panier vaut 50 ou plus, mets livraison à 0.",depart:{js:"",python:"",c:"  "},assemble:assembleLivraison,cas:[[80],[20],[50]],attendu:([p])=>p>=50?"0":"5",symboles:["(",")","{","}",">","<","=",";",":"],
   indice:{js:"La structure est if (…) { … }. Entre parenthèses : panier >= 50.",python:"La structure est if … : puis une ligne décalée de 4 espaces. La condition est panier >= 50.",c:"La structure est if (…) { … }. Entre parenthèses : panier >= 50."},
   solution:{js:"if (panier >= 50) {\n  livraison = 0;\n}",python:"if panier >= 50:\n    livraison = 0",c:"  if (panier >= 50) {\n    livraison = 0;\n  }"},
   ecart:([p],n)=>p===50&&n===5?"Avec exactement 50, la livraison devrait être offerte. « 50 ou plus » s’écrit >= et non >.":p>50&&n===5?"livraison est restée à 5 alors que le panier dépasse 50. Le bloc s’exécute-t-il, et change-t-il bien livraison ?":p<50&&n===0?"La livraison est offerte même pour un petit panier. Vérifie le sens de la comparaison.":null},
  {id:"plus-grand",type:"completer",titre:"Même outil, nouveau problème",texte:"On veut garder le plus grand de deux nombres. Remplis les deux trous.",assemble:assembleGrand,cas:[[4,9],[12,5]],attendu:([a,b])=>String(Math.max(a,b)),
   gabarit:{js:["if (",0,") {\n  grand = a;\n} else {\n  grand = ",1,";\n}"],python:["if ",0,":\n    grand = a\nelse:\n    grand = ",1],c:["  if (",0,") {\n    grand = a;\n  } else {\n    grand = ",1,";\n  }"]},
   jetons:["a > b","a < b","a","b"],solution:[0,3],juste:"Si a gagne, on le garde. Sinon, c’est forcément b, ou les deux sont égaux.",faux:"Lis le premier bloc : il garde a. Il ne doit donc s’exécuter que si a est le plus grand. Dans le sinon, que reste-t-il ?"}
 ]};

/* ---------- Tant que ---------- */
export const programmeEpargne=(lang,{signe="+"}={})=>([depart,ajout])=>({
 js:[L("argent",`let argent = ${depart};`),L("semaines","let semaines = 0;"),L("test","while (argent < 20) {"),L("ajout",`  argent = argent ${signe} ${ajout};`),L("compte","  semaines = semaines + 1;"),L("","}"),L("sortie","console.log(semaines);")],
 python:[L("argent",`argent = ${depart}`),L("semaines","semaines = 0"),L("test","while argent < 20:"),L("ajout",`    argent = argent ${signe} ${ajout}`),L("compte","    semaines = semaines + 1"),L("sortie","print(semaines)")],
 c:enC(L("argent",`  int argent = ${depart};`),L("semaines","  int semaines = 0;"),L("test","  while (argent < 20) {"),L("ajout",`    argent = argent ${signe} ${ajout};`),L("compte","    semaines = semaines + 1;"),L("","  }"),L("sortie",'  printf("%d\\n", semaines);'))
})[lang];
export function traceEpargne([depart,ajout]){
 let argent=depart,semaines=0;
 const pas=[{cle:"argent",variables:{argent},change:["argent"],note:`Tu as ${argent} € au départ.`},{cle:"semaines",variables:{argent,semaines},change:["semaines"],note:"Aucune semaine n’est encore passée."}];
 if(ajout<1)throw Error("La trace doit pouvoir se terminer.");
 while(argent<20){
  pas.push({cle:"test",variables:{argent,semaines},change:[],note:`${argent} < 20 est vrai : on fait un tour.`});
  const avant=argent;argent+=ajout;pas.push({cle:"ajout",variables:{argent,semaines},change:["argent"],note:`${avant} + ${ajout} = ${argent}. La valeur testée se rapproche de 20.`});
  semaines++;pas.push({cle:"compte",variables:{argent,semaines},change:["semaines"],note:`Une semaine de plus : ${semaines}. On remonte tester la condition.`});
 }
 pas.push({cle:"test",variables:{argent,semaines},change:[],note:`${argent} < 20 est faux : on sort de la boucle.`},{cle:"sortie",variables:{argent,semaines},change:[],sortie:String(semaines),note:`Il a fallu ${semaines} semaine${semaines>1?"s":""}.`});
 return pas;
}
const doublements=n=>{let f=0;while(n<100){n*=2;f++;}return f;};
const assembleDoubler=(lang,[n],corps)=>lang==="js"?enveloppe([`let nombre = ${n};`,"let fois = 0;"],corps,["console.log(fois);"])
 :lang==="python"?enveloppe([`nombre = ${n}`,"fois = 0"],corps,["print(fois)"])
 :enveloppeC([`  int nombre = ${n};`,"  int fois = 0;"],corps,['  printf("%d\\n", fois);']);
const assembleSomme=(lang,[n],corps)=>lang==="js"?enveloppe([`let n = ${n};`,"let total = 0;"],corps,["console.log(total);"])
 :lang==="python"?enveloppe([`n = ${n}`,"total = 0"],corps,["print(total)"])
 :enveloppeC([`  int n = ${n};`,"  int total = 0;"],corps,['  printf("%d\\n", total);']);

export const tantQue={
 titre:"Répéter tant que",resume:"Répéter sans savoir d’avance combien de fois, et s’arrêter au bon moment.",duree:10,suite:"fonctions",
 acquis:["Tester une condition avant chaque tour","Compter les tours d’une boucle while","Repérer une boucle qui ne s’arrête jamais","Écrire une boucle qui atteint un objectif"],
 scenes:[
  {id:"epargner",type:"tantque",titre:"Économise pour un jeu à 20 €",texte:"Tu as 2 € et tu gagnes 6 € par semaine. Avant chaque semaine, décide : faut-il encore attendre ?",depart:2,ajout:6,but:20,fin:"Avant chaque semaine, tu as posé la même question : est-ce que j’ai moins de 20 € ? Tu as arrêté dès que la réponse était non. C’est une boucle « tant que »."},
  {id:"idee-tantque",type:"expliquer",titre:"while : tant que c’est vrai, recommence",visuel:{nom:"argent",valeur:2},
   facons:[["Au quotidien","Tant que le verre n’est pas plein, je verse. Je regarde le niveau avant chaque geste. Si le verre est déjà plein, je ne verse rien du tout."],["En schéma","Le programme teste, fait un tour, puis remonte tester. C’est un chemin en rond, avec une seule sortie : la condition devenue fausse."],["Précisément","while évalue sa condition avant chaque tour. Le bloc doit modifier au moins une valeur de la condition, sinon elle reste vraie et la boucle ne finit jamais. Quand on connaît le nombre de tours, for est souvent plus clair."]]},
  {id:"suivre-epargne",type:"trace",titre:"Regarde les semaines passer",texte:"Change le départ ou le gain, puis avance. Surveille argent.",valeurs:[2,6],etiquettes:["Au départ","Par semaine"],min:2,max:20,code:programmeEpargne,trace:traceEpargne},
  {id:"deux-semaines",type:"choix",titre:"Quel nombre va-t-il afficher ?",texte:"Départ : 10 €. Gain : 5 € par semaine.",code:lang=>programmeEpargne(lang)([10,5]),choix:["1","2","3","20"],bonne:1,juste:"Oui : 10, puis 15, puis 20. À 20, la condition 20 < 20 est fausse.",faux:"argent passe de 10 à 15, puis à 20. Cela fait deux tours. À 20, la condition 20 < 20 est fausse, donc pas de troisième tour. On affiche les semaines, pas l’argent."},
  {id:"deja-riche",type:"choix",titre:"Et si on a déjà assez ?",texte:"Départ : 25 €.",code:lang=>programmeEpargne(lang)([25,5]),choix:["0","1","La boucle ne finit jamais"],bonne:0,juste:"Exact : le test a lieu avant le premier tour. 25 < 20 est faux, on n’entre jamais.",faux:"La condition est testée avant le premier tour. 25 < 20 est faux dès le début : zéro tour, et semaines reste à 0."},
  {id:"sans-fin",type:"bug",titre:"Touche la ligne qui rend la boucle sans fin",texte:"argent n’atteindra jamais 20.",cle:"ajout",code:lang=>programmeEpargne(lang,{signe:"-"})([2,6]),juste:"Oui : on retire 6 au lieu de les ajouter. argent s’éloigne de 20, la condition reste vraie.",faux:"La condition dépend de argent. Cherche la ligne qui change argent : va-t-elle vers 20, ou dans l’autre sens ?"},
  {id:"ranger-epargne",type:"ordre",titre:"Reconstruis la boucle",texte:"Le programme doit afficher 3 semaines.",cles:["argent","semaines","test","ajout","compte","sortie"],libres:[["argent","semaines"],["ajout","compte"]],code:lang=>programmeEpargne(lang)([2,6]),juste:"Les départs avant la boucle, les changements dedans, le résultat après.",faux:"Ce qui ne se fait qu’une fois va avant ou après la boucle. Ce qui se répète chaque semaine va dedans."},
  {id:"vraie-epargne",type:"executer",titre:"Lance la vraie boucle",texte:"À la main, tu as attendu 3 semaines. Que dit le vrai moteur ? Change ensuite l’objectif.",code:lang=>programmeEpargne(lang)([2,6]),attendu:"3"},
  {id:"seul-doubler",type:"ecrire",titre:"À toi, sans aide",texte:"Double nombre jusqu’à atteindre au moins 100. Compte dans fois combien de doublements il a fallu.",depart:{js:"",python:"",c:"  "},assemble:assembleDoubler,cas:[[5],[30],[100]],attendu:([n])=>String(doublements(n)),symboles:["(",")","{","}","<","=","*","+",";",":"],
   indice:{js:"La structure est while (nombre < 100) { … }. Dans les accolades, deux lignes : une pour nombre, une pour fois.",python:"La structure est while nombre < 100: puis deux lignes décalées de 4 espaces : une pour nombre, une pour fois.",c:"La structure est while (nombre < 100) { … }. Dans les accolades, deux lignes : une pour nombre, une pour fois."},
   solution:{js:"while (nombre < 100) {\n  nombre = nombre * 2;\n  fois = fois + 1;\n}",python:"while nombre < 100:\n    nombre = nombre * 2\n    fois = fois + 1",c:"  while (nombre < 100) {\n    nombre = nombre * 2;\n    fois = fois + 1;\n  }"},
   ecart:([v],n)=>{const bon=doublements(v);return v===100&&n===1?"100 atteint déjà l’objectif : il ne faut aucun doublement. La condition doit être fausse quand nombre vaut 100.":bon>0&&n===0?"fois est resté à 0. Augmente-t-il de 1 dans la boucle ?":bon>1&&n===1?"Un seul doublement a été compté. fois augmente-t-il bien à chaque tour, dans la boucle ?":null;}},
  {id:"compte-a-rebours",type:"completer",titre:"Même boucle, en descendant",texte:"On additionne n, puis n moins 1, et ainsi de suite jusqu’à 1. Remplis les deux trous.",assemble:assembleSomme,cas:[[4],[10]],attendu:([n])=>String(n*(n+1)/2),
   gabarit:{js:["while (",0,") {\n  total = total + n;\n  n = ",1,";\n}"],python:["while ",0,":\n    total = total + n\n    n = ",1],c:["  while (",0,") {\n    total = total + n;\n    n = ",1,";\n  }"]},
   jetons:["n > 0","n < 0","n - 1","n + 1"],solution:[0,2],juste:"n descend vers 0 et la condition finit par devenir fausse. Pour 4 : 4 + 3 + 2 + 1 = 10.",faux:"Au départ, n est positif : la condition doit être vraie. Ensuite, n doit se rapprocher de 0 à chaque tour."}
 ]};

/* ---------- Fonctions ---------- */
export const programmeTriple=lang=>([v])=>({
 js:[L("def","function triple(n) {"),L("retour","  return n * 3;"),L("","}"),L("appel",`let resultat = triple(${v});`),L("sortie","console.log(resultat);")],
 python:[L("def","def triple(n):"),L("retour","    return n * 3"),L("appel",`resultat = triple(${v})`),L("sortie","print(resultat)")],
 c:[L("","#include <stdio.h>"),L("def","int triple(int n) {"),L("retour","  return n * 3;"),L("","}"),L("","int main(void) {"),L("appel",`  int resultat = triple(${v});`),L("sortie",'  printf("%d\\n", resultat);'),L("","  return 0;"),L("","}")]
})[lang];
export function traceTriple([v],lang="js"){
 return [
  {cle:"def",variables:{},change:[],note:lang==="c"?"La recette triple est définie, mais pas lancée. Un programme C démarre toujours dans main.":"L’ordinateur retient la recette triple. Il ne calcule encore rien."},
  {cle:"appel",variables:{},change:[],note:`triple(${v}) lance la recette, avec ${v} comme ingrédient.`},
  {cle:"def",variables:{n:v},change:["n"],note:`On entre dans la fonction. La boîte n reçoit ${v}.`},
  {cle:"retour",variables:{n:v},change:[],note:`${v} * 3 = ${v*3}. return renvoie ${v*3} à l’endroit de l’appel.`},
  {cle:"appel",variables:{resultat:v*3},change:["resultat"],note:`L’appel est remplacé par ${v*3}, rangé dans resultat. La boîte n n’existe plus.`},
  {cle:"sortie",variables:{resultat:v*3},change:[],sortie:String(v*3),note:`On affiche resultat : ${v*3}.`}
 ];
}
const deuxAires=lang=>({
 js:[L("","function aire(l, h) {"),L("","  return l * h;"),L("","}"),L("","console.log(aire(3, 4) + aire(2, 5));")],
 python:[L("","def aire(l, h):"),L("","    return l * h"),L("","print(aire(3, 4) + aire(2, 5))")],
 c:[L("","#include <stdio.h>"),L("","int aire(int l, int h) {"),L("","  return l * h;"),L("","}"),L("","int main(void) {"),L("",'  printf("%d\\n", aire(3, 4) + aire(2, 5));'),L("","  return 0;"),L("","}")]
})[lang];
const sansRetour=lang=>({
 js:[L("a","function doubler(n) {"),L("bug","  n * 2;"),L("","}"),L("b","console.log(doubler(5));")],
 python:[L("a","def doubler(n):"),L("bug","    n * 2"),L("b","print(doubler(5))")],
 c:[L("","#include <stdio.h>"),L("a","int doubler(int n) {"),L("bug","  n * 2;"),L("","}"),L("","int main(void) {"),L("b",'  printf("%d\\n", doubler(5));'),L("","  return 0;"),L("","}")]
})[lang];
const appelPuisAffiche=(lang,corps,expression)=>lang==="js"?corps+`\nconsole.log(${expression});`:lang==="python"?corps+`\nprint(${expression})`
 :"#include <stdio.h>\n"+corps+`\nint main(void) {\n  printf("%d\\n", ${expression});\n  return 0;\n}`;

export const fonctions={
 titre:"Créer ses propres fonctions",resume:"Donner un nom à un calcul, puis le réutiliser autant de fois que tu veux.",duree:11,suite:"texte",
 acquis:["Distinguer définir et appeler une fonction","Suivre une valeur qui entre et une valeur qui sort","Repérer un return oublié","Écrire une fonction avec deux paramètres","Construire une fonction avec une autre"],
 scenes:[
  {id:"machine",type:"machine",titre:"Découvre ce que fait la machine",texte:"Donne-lui au moins trois nombres et regarde ce qui sort.",entrees:[1,2,5,10],regle:n=>n*3,fin:"La machine applique toujours la même règle à ce que tu lui donnes. En programmation, on l’appelle une fonction."},
  {id:"deviner",type:"choix",titre:"Tu lui donnes 7. Que sort-il ?",texte:"Sers-toi de ce que tu viens d’observer : 1 donne 3, 2 donne 6, 5 donne 15.",choix:["10","14","21","37"],bonne:2,juste:"Oui : elle multiplie par 3. Tu as trouvé la règle sans voir le code.",faux:"1 donne 3, 2 donne 6, 5 donne 15 : le nombre est toujours multiplié par 3. Donc 7 donne 21."},
  {id:"idee-fonction",type:"expliquer",titre:"Une fonction est une recette avec un nom",visuel:{machine:["4","triple","12"]},
   facons:[["Au quotidien","Une recette de crêpes s’écrit une fois. On la suit ensuite avec 4 personnes, puis avec 10, sans la réécrire. Écrire la recette ne fait pas les crêpes : il faut la lancer."],["En schéma","Une valeur entre, la fonction travaille, une valeur sort. Ce qui se passe à l’intérieur reste à l’intérieur."],["Précisément","Définir une fonction associe un nom à des instructions. L’appeler, avec des parenthèses, donne une valeur à chaque paramètre et exécute le corps. return arrête la fonction et fournit la valeur de l’appel."]]},
  {id:"suivre-triple",type:"trace",titre:"Suis la valeur à l’aller et au retour",texte:"Regarde l’ordre des lignes : il saute dans la fonction, puis revient.",valeurs:[4],etiquettes:["Donné"],min:0,max:20,code:programmeTriple,trace:traceTriple},
  {id:"deux-appels",type:"choix",titre:"Que va-t-il afficher ?",texte:"La même fonction est appelée deux fois.",code:deuxAires,choix:["12","22","14","120"],bonne:1,juste:"Exact : 12 + 10. Chaque appel est remplacé par la valeur qu’il renvoie.",faux:"aire(3, 4) vaut 12 et aire(2, 5) vaut 10. Chaque appel est remplacé par sa valeur, puis on additionne : 22."},
  {id:"oubli-retour",type:"bug",titre:"Touche la ligne à corriger",texte:"On attend 10, mais la fonction ne renvoie pas son calcul.",code:sansRetour,
   juste:{js:"Oui : le calcul est fait, puis perdu. Il faut return n * 2. Sans return, l’appel vaut undefined.",python:"Oui : le calcul est fait, puis perdu. Il faut return n * 2. Sans return, l’appel vaut None.",c:"Oui : le calcul est fait, puis perdu. Il faut return n * 2. Sans return, la valeur obtenue en C n’est pas définie : elle peut être n’importe quoi."},faux:"L’appel et l’affichage sont bons. Dans la fonction, le calcul n * 2 est fait, mais rien ne le renvoie : il manque return."},
  {id:"ranger-triple",type:"ordre",titre:"Reconstruis le programme",texte:"Il doit afficher 12.",cles:["def","retour","appel","sortie"],code:lang=>programmeTriple(lang)([4]),juste:"On écrit la recette, on la lance, puis on montre le résultat.",faux:"La ligne return appartient à la fonction, juste sous son nom. On appelle ensuite la fonction, et on affiche en dernier."},
  {id:"vrai-triple",type:"executer",titre:"Lance le vrai programme",texte:"Tu as suivi 4 jusqu’à 12. Vérifie, puis change la recette ou l’ingrédient.",code:lang=>programmeTriple(lang)([4]),attendu:"12"},
  {id:"seul-perimetre",type:"ecrire",titre:"À toi, sans aide",texte:"Écris la fonction perimetre, qui reçoit l et h et renvoie le tour du rectangle : deux largeurs et deux hauteurs.",depart:{js:"",python:"",c:""},assemble:(lang,[l,h],corps)=>appelPuisAffiche(lang,corps,`perimetre(${l}, ${h})`),cas:[[3,4],[10,2]],attendu:([l,h])=>String(2*(l+h)),symboles:["(",")","{","}",",","*","+",";",":"],
   indice:{js:"La structure est function perimetre(l, h) { return … ; }.",python:"La structure est def perimetre(l, h): puis une ligne décalée de 4 espaces qui commence par return.",c:"La structure est int perimetre(int l, int h) { return … ; }."},
   solution:{js:"function perimetre(l, h) {\n  return 2 * (l + h);\n}",python:"def perimetre(l, h):\n    return 2 * (l + h)",c:"int perimetre(int l, int h) {\n  return 2 * (l + h);\n}"},
   ecart:([l,h],n,t)=>/^(undefined|None)$/.test(t)?"La fonction ne renvoie rien. Commence la ligne du calcul par return.":n===l*h?"Tu as calculé l’aire. Le périmètre est le tour : on additionne les quatre côtés.":n===l+h?"Tu as additionné une largeur et une hauteur. Un rectangle en a deux de chaque.":n===2*l+h?"Seule la largeur est doublée. Mets l + h entre parenthèses avant de multiplier par 2.":null},
  {id:"composer",type:"completer",titre:"Une fonction peut en utiliser une autre",texte:"doubler existe déjà. Appuie-toi dessus pour multiplier un nombre par 4.",cas:[[3],[10]],attendu:([n])=>String(n*4),
   assemble:(lang,[v],corps)=>appelPuisAffiche(lang,({js:"function doubler(n) {\n  return n * 2;\n}\n",python:"def doubler(n):\n    return n * 2\n",c:"int doubler(int n) {\n  return n * 2;\n}\n"})[lang]+corps,`quadruple(${v})`),
   gabarit:{js:["function quadruple(n) {\n  return doubler(",0,") ",1,";\n}"],python:["def quadruple(n):\n    return doubler(",0,") ",1],c:["int quadruple(int n) {\n  return doubler(",0,") ",1,";\n}"]},
   jetons:["n","4","+ n","* 2"],solution:[0,3],juste:"Le résultat de doubler sert de point de départ au calcul suivant. On construit du plus gros avec du plus petit.",faux:"Ce qui entre dans la fonction doit être le nombre reçu, n. Une fois doublé, que reste-t-il à faire pour obtenir quatre fois n ?"}
 ]};
