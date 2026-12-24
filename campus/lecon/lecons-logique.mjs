// Combiner des conditions avec « et », « ou », puis se servir du reste d'une division.
import {L,enC,enveloppe,enveloppeC} from "./outils.mjs";

/* ---------- Et, ou ---------- */
export const programmeManege=lang=>([age,billets])=>({
 js:[L("age",`let age = ${age};`),L("billets",`let billets = ${billets};`),L("acces","let acces = 0;"),L("test","if (age >= 8 && billets > 0) {"),L("oui","  acces = 1;"),L("","}"),L("sortie","console.log(acces);")],
 python:[L("age",`age = ${age}`),L("billets",`billets = ${billets}`),L("acces","acces = 0"),L("test","if age >= 8 and billets > 0:"),L("oui","    acces = 1"),L("sortie","print(acces)")],
 c:enC(L("age",`  int age = ${age};`),L("billets",`  int billets = ${billets};`),L("acces","  int acces = 0;"),L("test","  if (age >= 8 && billets > 0) {"),L("oui","    acces = 1;"),L("","  }"),L("sortie",'  printf("%d\\n", acces);'))
})[lang];
export function traceManege([age,billets]){
 const a=age>=8,b=billets>0,oui=a&&b,vrai=x=>x?"vrai":"faux",pas=[
  {cle:"age",variables:{age},change:["age"],note:`On range ${age} dans age.`},
  {cle:"billets",variables:{age,billets},change:["billets"],note:`On range ${billets} dans billets.`},
  {cle:"acces",variables:{age,billets,acces:0},change:["acces"],note:"Au départ, l’accès est fermé : 0."},
  {cle:"test",variables:{age,billets,acces:0},change:[],note:a?`${age} >= 8 est vrai. ${billets} > 0 est ${vrai(b)}. Ensemble : ${vrai(oui)}.`:`${age} >= 8 est faux. Avec « et », c’est déjà perdu : l’ordinateur ne regarde pas la suite.`}];
 if(oui)pas.push({cle:"oui",variables:{age,billets,acces:1},change:["acces"],note:"Les deux conditions sont vraies : on ouvre l’accès."});
 pas.push({cle:"sortie",variables:{age,billets,acces:oui?1:0},change:[],sortie:oui?"1":"0",note:oui?"1 veut dire : il monte.":"0 veut dire : il reste en bas."});
 return pas;
}
const reduction=(age,lien)=>lang=>{const t=`age < 12 ${lang==="python"?{ou:"or",et:"and"}[lien]:{ou:"||",et:"&&"}[lien]} age > 64`;return ({
 js:[L("age",`let age = ${age};`),L("prix","let prix = 10;"),L("test",`if (${t}) {`),L("reduc","  prix = 6;"),L("","}"),L("sortie","console.log(prix);")],
 python:[L("age",`age = ${age}`),L("prix","prix = 10"),L("test",`if ${t}:`),L("reduc","    prix = 6"),L("sortie","print(prix)")],
 c:enC(L("age",`  int age = ${age};`),L("prix","  int prix = 10;"),L("test",`  if (${t}) {`),L("reduc","    prix = 6;"),L("","  }"),L("sortie",'  printf("%d\\n", prix);'))
})[lang];};
const assembleOfferte=(lang,[p,d],corps)=>lang==="js"?enveloppe([`const panier = ${p};`,`const distance = ${d};`,"let livraison = 5;"],corps,["console.log(livraison);"])
 :lang==="python"?enveloppe([`panier = ${p}`,`distance = ${d}`,"livraison = 5"],corps,["print(livraison)"])
 :enveloppeC([`  int panier = ${p};`,`  int distance = ${d};`,"  int livraison = 5;"],corps,['  printf("%d\\n", livraison);']);

/* ---------- Reste d'une division ---------- */
const partage=lang=>({
 js:[L("","let bonbons = 17;"),L("","let enfants = 5;"),L("","console.log(bonbons % enfants);")],
 python:[L("","bonbons = 17"),L("","enfants = 5"),L("","print(bonbons % enfants)")],
 c:enC(L("","  int bonbons = 17;"),L("","  int enfants = 5;"),L("",'  printf("%d\\n", bonbons % enfants);'))
})[lang];
const parite=lang=>({
 js:[L("","let nombre = 14;"),L("","if (nombre % 2 === 0) {"),L("",'  console.log("pair");'),L("","} else {"),L("",'  console.log("impair");'),L("","}")],
 python:[L("","nombre = 14"),L("","if nombre % 2 == 0:"),L("",'    print("pair")'),L("","else:"),L("",'    print("impair")')],
 c:enC(L("","  int nombre = 14;"),L("","  if (nombre % 2 == 0) {"),L("",'    printf("pair\\n");'),L("","  } else {"),L("",'    printf("impair\\n");'),L("","  }"))
})[lang];
const assemblePause=(lang,[n],corps)=>lang==="js"?enveloppe([`let parties = ${n};`,"let pause = 0;"],corps,["console.log(pause);"])
 :lang==="python"?enveloppe([`parties = ${n}`,"pause = 0"],corps,["print(pause)"])
 :enveloppeC([`  int parties = ${n};`,"  int pause = 0;"],corps,['  printf("%d\\n", pause);']);
const symboles=(...plus)=>["(",")","{","}",">","<","=",...plus,";"];

export const combiner={
 titre:"Combiner des conditions",resume:"Poser deux questions à la fois, et repérer ce qui revient régulièrement.",duree:13,suite:"boucles",
 acquis:["Distinguer « et » et « ou »","Traduire une règle à deux conditions","Trouver le reste d’une division","Reconnaître un nombre pair ou un multiple","Écrire une règle avec deux conditions"],
 scenes:[
  {id:"tri-manege",type:"tri",titre:"Qui monte dans le manège ?",texte:"Règle : avoir 8 ans ou plus, et un billet.",valeurs:["10 ans, avec billet","10 ans, sans billet","6 ans, avec billet","6 ans, sans billet"],unite:"",portes:["Monte","Reste"],vrai:v=>v==="10 ans, avec billet",
   juste:"Un seul cas sur quatre passe. Avec « et », il suffit qu’une condition manque pour rester en bas.",faux:"Il faut les deux à la fois : l’âge et le billet. Une seule des deux ne suffit pas."},
  {id:"idee-logique",type:"expliquer",titre:"« et » veut tout, « ou » veut au moins un",visuel:{machine:["vrai, faux","et","faux"]},
   facons:[["Au quotidien","Pour entrer dans l’immeuble, il faut le code et la clé : les deux. Pour payer, carte ou espèces : une seule suffit, et avoir les deux ne gêne pas."],["En schéma","« et », ce sont deux portes l’une derrière l’autre : il faut passer les deux. « ou », ce sont deux portes côte à côte : une ouverte suffit."],["Précisément",{js:"&& est vrai seulement si les deux côtés sont vrais. || est faux seulement si les deux côtés sont faux. Chaque côté est une condition complète : on écrit age > 8 && age < 12, jamais 8 < age < 12.",python:"and est vrai seulement si les deux côtés sont vrais. or est faux seulement si les deux côtés sont faux. Chaque côté est une condition complète : age > 8 and age < 12.",c:"&& est vrai seulement si les deux côtés sont vrais. || est faux seulement si les deux côtés sont faux. Chaque côté est une condition complète : on écrit age > 8 && age < 12, jamais 8 < age < 12."}]]},
  {id:"suivre-manege",type:"trace",titre:"Fais passer un visiteur",texte:"Avance ligne par ligne. Essaie ensuite sans billet, ou avec un âge plus petit.",valeurs:[10,1],etiquettes:["Âge","Billets"],min:0,max:20,code:programmeManege,trace:traceManege},
  {id:"un-sur-deux",type:"choix",titre:"Que va-t-il afficher ?",texte:"Ce visiteur a 12 ans, mais aucun billet.",code:lang=>programmeManege(lang)([12,0]),choix:["1","0","12","Rien"],bonne:1,juste:"Oui : 12 >= 8 est vrai, mais 0 > 0 est faux. Avec « et », l’ensemble est faux.",faux:"L’âge convient, mais 0 > 0 est faux. Il faut les deux : la ligne du bloc est sautée, et acces reste à 0."},
  {id:"ou-reduction",type:"choix",titre:"Et avec « ou » ?",texte:"Réduction pour les moins de 12 ans, ou pour les plus de 64 ans. Cette personne a 70 ans.",code:reduction(70,"ou"),choix:["10","6","4","70"],bonne:1,juste:"Exact : 70 < 12 est faux, mais 70 > 64 est vrai. Une seule condition vraie suffit.",faux:"70 > 64 est vrai. Avec « ou », une seule condition vraie suffit : le prix devient 6."},
  {id:"mauvais-lien",type:"bug",titre:"Touche la ligne qui prive tout le monde de réduction",texte:"Elle est prévue pour les moins de 12 ans et pour les plus de 64 ans. Personne ne l’obtient.",cle:"test",code:reduction(70,"et"),juste:"Oui : personne n’a à la fois moins de 12 ans et plus de 64 ans. En français on dit « et », mais ici chaque personne remplit une seule condition : il faut « ou ».",faux:"Prends une personne de 70 ans et teste chaque ligne. Laquelle exige deux choses impossibles en même temps ?"},
  {id:"ranger-manege",type:"ordre",titre:"Reconstruis la règle du manège",texte:"Le programme doit afficher 1.",cles:["age","billets","acces","test","oui","sortie"],libres:[["age","billets","acces"]],code:lang=>programmeManege(lang)([10,1]),juste:"Les données d’abord, puis la double question, l’action dans le bloc, et l’affichage.",faux:"La question a besoin de age et de billets : ils viennent avant. L’accès s’ouvre dans le bloc, et on affiche à la fin."},
  {id:"vrai-manege",type:"executer",titre:"Lance la vraie règle",texte:"Vérifie que ce visiteur monte. Puis remplace « et » par « ou », et cherche qui passe en trop.",code:lang=>programmeManege(lang)([10,1]),attendu:"1"},
  {id:"seul-offerte",type:"ecrire",titre:"À toi, sans aide",texte:"La livraison coûte 5. Mets-la à 0 si panier vaut 50 ou plus et si distance est plus petite que 10.",depart:{js:"",python:"",c:"  "},assemble:assembleOfferte,cas:[[80,3],[80,15],[20,3],[50,9]],attendu:([p,d])=>p>=50&&d<10?"0":"5",symboles:{js:symboles("&&"),python:["and","(",")",">","<","=",":"],c:symboles("&&")},
   indice:{js:"La structure est if (… && …) { … }. À gauche : panier >= 50. À droite : distance < 10.",python:"La structure est if … and … : puis une ligne décalée de 4 espaces. À gauche : panier >= 50. À droite : distance < 10.",c:"La structure est if (… && …) { … }. À gauche : panier >= 50. À droite : distance < 10."},
   solution:{js:"if (panier >= 50 && distance < 10) {\n  livraison = 0;\n}",python:"if panier >= 50 and distance < 10:\n    livraison = 0",c:"  if (panier >= 50 && distance < 10) {\n    livraison = 0;\n  }"},
   ecart:([p,d],n)=>n===0&&p>=50&&d>=10?"Le panier suffit, mais c’est trop loin. Il faut les deux conditions à la fois : relie-les avec « et ».":n===0&&p<50&&d<10?"C’est tout près, mais le panier est trop petit. Il faut les deux conditions à la fois : relie-les avec « et ».":n===5&&p===50&&d<10?"Avec exactement 50, la livraison devrait être offerte. « 50 ou plus » s’écrit >= et non >.":n===5&&p>=50&&d<10?"Les deux conditions sont remplies, pourtant livraison est restée à 5. Le bloc la change-t-il bien ?":null},
  {id:"machine-reste",type:"machine",titre:"Une nouvelle machine",texte:"Donne-lui trois nombres. Que fait-elle quand tu avances de un en un ?",entrees:[6,7,8,9,10,11],regle:n=>n%3,fin:"Elle ne sort que 0, 1 ou 2. Elle partage en groupes de 3 et te donne ce qui reste, trop petit pour faire un groupe."},
  {id:"idee-reste",type:"expliquer",titre:"% donne ce qui reste",visuel:{machine:["17","% 5","2"]},
   facons:[["Au quotidien","Tu partages 17 bonbons entre 5 enfants. Chacun en reçoit 3, et il en reste 2 dans la boîte. 17 % 5 vaut 2 : on garde le reste, pas la part."],["En schéma","17, c’est 5 + 5 + 5, puis 2 tout seul. Avec 15, il n’y a rien tout seul : le reste est 0."],["Précisément",{js:"a % b donne le reste de la division de a par b. Pour des nombres positifs, il est toujours plus petit que b. Un reste égal à 0 veut dire que b divise a : on le teste avec a % b === 0. Rien à voir avec un pourcentage.",python:"a % b donne le reste de la division de a par b. Pour des nombres positifs, il est toujours plus petit que b. Un reste égal à 0 veut dire que b divise a : on le teste avec a % b == 0. Rien à voir avec un pourcentage.",c:"a % b donne le reste de la division de a par b. Pour des nombres positifs, il est toujours plus petit que b. Un reste égal à 0 veut dire que b divise a : on le teste avec a % b == 0. Rien à voir avec un pourcentage."}]]},
  {id:"combien-reste",type:"choix",titre:"Combien de bonbons restent ?",texte:"Le programme affiche le reste, pas la part de chacun.",code:partage,choix:["3","2","12","0"],bonne:1,juste:"Oui : 5 fois 3 font 15, et de 15 à 17 il reste 2.",faux:"Chaque enfant reçoit 3 bonbons, ce qui en utilise 15. De 15 à 17, il en reste 2. C’est ce nombre que donne %."},
  {id:"pair-impair",type:"choix",titre:"Pair ou impair ?",texte:"Plusieurs signes = à la suite demandent si deux valeurs sont égales. Un seul = range une valeur.",code:parite,choix:["pair","impair","0"],bonne:0,juste:"Exact : 14 se partage en deux sans reste. C’est la définition d’un nombre pair.",faux:"14 partagé en deux fait 7 et 7, il ne reste rien. 14 % 2 vaut 0, la condition est vraie : on affiche pair."},
  {id:"toutes-les-cinq",type:"completer",titre:"Même outil, nouveau problème",texte:"Le jeu propose une pause toutes les 5 parties : à la 5e, à la 10e, à la 15e. Remplis les deux trous.",assemble:assemblePause,cas:[[10],[12],[15]],attendu:([n])=>n%5===0?"1":"0",
   gabarit:{js:["if (parties ",0," ",1,") {\n  pause = 1;\n}"],python:["if parties ",0," ",1,":\n    pause = 1"],c:["  if (parties ",0," ",1,") {\n    pause = 1;\n  }"]},
   jetons:{js:["% 5","/ 5","=== 0","=== 5"],python:["% 5","/ 5","== 0","== 5"],c:["% 5","/ 5","== 0","== 5"]},solution:[0,2],juste:"Toutes les 5 parties, le reste retombe à 0. Cet outil sert dès que quelque chose revient régulièrement.",faux:"À la 10e partie, 10 se partage en groupes de 5 sans rien laisser. Quel calcul donne ce qui reste, et combien doit-il valoir ?"}
 ]};
