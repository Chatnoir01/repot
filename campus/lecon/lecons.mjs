// Leçons jouables : données et logique pures, sans DOM. Les traces sont calculées à partir
// des valeurs choisies par l'élève ; seules les scènes « executer », « completer » et
// « ecrire » passent par les vrais moteurs et peuvent affirmer un résultat d'exécution.
import {L,debutC,finC} from "./outils.mjs";
import {conditions,tantQue,fonctions} from "./lecons-suite.mjs";
import {combiner} from "./lecons-logique.mjs";
import {sql,web} from "./lecons-donnees.mjs";
import {texteLecon,listes,objetsLecon} from "./lecons-structures.mjs";
import {pileAppels,pointeurs} from "./lecons-memoire.mjs";
export const langages=Object.freeze([["js","JavaScript"],["python","Python"],["c","C"]]);
// Certaines leçons n’existent que dans un langage : elles ne changent pas le choix de l’élève.
export const nomsLangages=Object.freeze({...Object.fromEntries(langages),sql:"SQL",web:"HTML et CSS"});
export const languesDe=lecon=>lecon.langues||langages.map(l=>l[0]);
export const cleLecons="devlab-lecon-v1";

/* ---------- Leçon 1 : instructions et variables ---------- */
const afficher={js:m=>`console.log("${m}");`,python:m=>`print("${m}")`,c:m=>`  printf("${m}\\n");`};
const troisMots=lang=>{
 const lignes=["Bonjour","Nox","Miaou"].map((m,i)=>L("m"+i,afficher[lang](m)));
 return lang==="c"?[...debutC,...lignes,...finC]:lignes;
};
const billets=lang=>([a,b])=>({
 js:[L("creer",`let billets = ${a};`),L("changer",`billets = billets + ${b};`),L("sortie","console.log(billets);")],
 python:[L("creer",`billets = ${a}`),L("changer",`billets = billets + ${b}`),L("sortie","print(billets)")],
 c:[...debutC,L("creer",`  int billets = ${a};`),L("changer",`  billets = billets + ${b};`),L("sortie",'  printf("%d\\n", billets);'),...finC]
})[lang];
export function traceBillets([a,b]){
 return [
  {cle:"creer",variables:{billets:a},change:["billets"],note:`On crée une boîte nommée billets et on y range ${a}.`},
  {cle:"changer",variables:{billets:a+b},change:["billets"],note:`À droite du = : ${a} + ${b} donne ${a+b}. Ce résultat remplace l’ancienne valeur.`},
  {cle:"sortie",variables:{billets:a+b},change:[],sortie:String(a+b),note:`On affiche ce que contient la boîte maintenant : ${a+b}.`}
 ];
}
const retrait=lang=>({
 js:[L("","let points = 10;"),L("","points = points - 4;"),L("","points = points + 1;"),L("","console.log(points);")],
 python:[L("","points = 10"),L("","points = points - 4"),L("","points = points + 1"),L("","print(points)")],
 c:[...debutC,L("","  int points = 10;"),L("","  points = points - 4;"),L("","  points = points + 1;"),L("",'  printf("%d\\n", points);'),...finC]
})[lang];
const fauteNom=lang=>({
 js:[L("a","let score = 5;"),L("b","score = score + 1;"),L("bug","console.log(scor);")],
 python:[L("a","score = 5"),L("b","score = score + 1"),L("bug","print(scor)")],
 c:[...debutC,L("a","  int score = 5;"),L("b","  score = score + 1;"),L("bug",'  printf("%d\\n", scor);'),...finC]
})[lang];

/* ---------- Leçon 2 : boucles et tableaux ---------- */
const liste=v=>v.join(", ");
export const programmeTotal=(lang,v,{borne=v.length,signe="<"}={})=>({
 js:[L("tableau",`const dons = [${liste(v)}];`),L("depart","let total = 0;"),L("test",`for (let i = 0; i ${signe} ${borne}; i++) {`),L("ajout","  total = total + dons[i];"),L("","}"),L("sortie","console.log(total);")],
 python:[L("tableau",`dons = [${liste(v)}]`),L("depart","total = 0"),L("test",`for i in range(${signe==="<="?borne+1:borne}):`),L("ajout","    total = total + dons[i]"),L("sortie","print(total)")],
 c:[...debutC,L("tableau",`  int dons[${v.length}] = {${liste(v)}};`),L("depart","  int total = 0;"),L("","  int i;"),L("test",`  for (i = 0; i ${signe} ${borne}; i++) {`),L("ajout","    total = total + dons[i];"),L("","  }"),L("sortie",'  printf("%d\\n", total);'),...finC]
})[lang];
export function traceTotal(valeurs,lang="js"){
 const n=valeurs.length,pas=[{cle:"tableau",variables:{},change:[],lue:null,note:`Le tableau dons range ${n} valeurs côte à côte. La première case porte le numéro 0.`},
  {cle:"depart",variables:{total:0},change:["total"],lue:null,note:"Avant de compter, la cagnotte est vide : total vaut 0."}];
 let total=0;
 for(let i=0;i<n;i++){
  pas.push({cle:"test",variables:{i,total},change:["i"],lue:i,note:lang==="python"?`range(${n}) fournit le numéro ${i}. On entre dans la boucle.`:`i vaut ${i}. ${i} < ${n} est vrai : on fait un tour.`});
  const avant=total;total+=valeurs[i];
  pas.push({cle:"ajout",variables:{i,total},change:["total"],lue:i,note:`dons[${i}] vaut ${valeurs[i]}. Donc total passe de ${avant} à ${avant} + ${valeurs[i]} = ${total}.`});
 }
 pas.push({cle:"test",variables:{i:lang==="python"?n-1:n,total},change:lang==="python"?[]:["i"],lue:null,note:lang==="python"?`range(${n}) n’a plus de numéro à fournir. La boucle s’arrête.`:`i vaut ${n}. ${n} < ${n} est faux : la boucle s’arrête.`});
 pas.push({cle:"sortie",variables:{i:lang==="python"?n-1:n,total},change:[],lue:null,sortie:String(total),note:`On affiche la cagnotte : ${total}.`});
 return pas;
}

/* ---------- Programmes à écrire : données imposées, corps libre ---------- */
const enveloppe=(lang,avant,corps,apres)=>[...avant,corps,...apres].join("\n");
const assembleTotal=(lang,v,corps)=>lang==="js"?enveloppe(lang,[`const notes = [${liste(v)}];`,"let total = 0;"],corps,["console.log(total);"])
 :lang==="python"?enveloppe(lang,[`notes = [${liste(v)}]`,"total = 0"],corps,["print(total)"])
 :enveloppe(lang,["#include <stdio.h>","int main(void) {",`  int notes[${v.length}] = {${liste(v)}};`,"  int total = 0;","  int i;"],corps,['  printf("%d\\n", total);',"  return 0;","}"]);
const assembleRecord=(lang,v,corps)=>lang==="js"?enveloppe(lang,[`const dons = [${liste(v)}];`,"let record = dons[0];"],corps,["console.log(record);"])
 :lang==="python"?enveloppe(lang,[`dons = [${liste(v)}]`,"record = dons[0]"],corps,["print(record)"])
 :enveloppe(lang,["#include <stdio.h>","int main(void) {",`  int dons[${v.length}] = {${liste(v)}};`,"  int record = dons[0];","  int i;"],corps,['  printf("%d\\n", record);',"  return 0;","}"]);
const assemblePrix=(lang,[p,q],corps)=>lang==="js"?enveloppe(lang,[`const prix = ${p};`,`const quantite = ${q};`],corps,["console.log(total);"])
 :lang==="python"?enveloppe(lang,[`prix = ${p}`,`quantite = ${q}`],corps,["print(total)"])
 :enveloppe(lang,["#include <stdio.h>","int main(void) {",`  int prix = ${p};`,`  int quantite = ${q};`],corps,['  printf("%d\\n", total);',"  return 0;","}"]);
const somme=v=>v.reduce((s,x)=>s+x,0);

// Un écart fréquent et reconnaissable est nommé ; sinon on montre seulement les faits.
export function diagnostic(scene,valeurs,obtenu){
 const n=Number(obtenu),t=String(obtenu).trim();
 if(t===""&&scene.vide)return scene.vide;
 if(t==="")return "Rien ne s’est affiché. Vérifie que ta ligne donne bien une valeur à la variable affichée.";
 if(scene.id==="seul-total"){
  if(/NaN|undefined/.test(t))return "Ta boucle a lu une case qui n’existe pas. Le dernier numéro est la taille moins 1.";
  if(n===0)return "total est resté à 0. La ligne qui ajoute est-elle bien dans la boucle, et range-t-elle le résultat dans total ?";
  if(n===valeurs.at(-1))return "Tu obtiens seulement la dernière note : total est remplacé à chaque tour au lieu d’être augmenté.";
  if(n===somme(valeurs.slice(0,-1)))return "Il manque la dernière note : ta boucle s’arrête un tour trop tôt.";
  if(n===somme(valeurs.slice(1)))return "Il manque la première note : le numéro de départ est 0, pas 1.";
  if(n===somme(valeurs.map((_,i)=>i)))return "Tu additionnes les numéros des cases. Pour lire la valeur, écris notes[i].";
 }
 if(scene.id==="seul-prix"&&n===valeurs[0]+valeurs[1])return "Tu as additionné le prix et la quantité. Pour payer plusieurs fois le même prix, on multiplie avec *.";
 const ecart=scene.ecart?.(valeurs,n,t);if(ecart)return ecart;
 return "Compare les deux valeurs, puis suis ton programme ligne par ligne avec ces données.";
}

export const lecons=Object.freeze({
 "premiers-pas":{
  titre:"Donner des ordres à un ordinateur",resume:"Lire un programme, suivre une variable, écrire ta première ligne.",duree:6,suite:"conditions",
  acquis:["Lire un programme dans l’ordre","Suivre la valeur d’une variable","Repérer un nom mal écrit","Écrire un calcul qui marche avec d’autres données"],
  scenes:[
   {id:"ordre",type:"choix",titre:"Quel mot s’affiche en deuxième ?",texte:"Un programme est une liste d’ordres. L’ordinateur les suit de haut en bas, un par un.",code:troisMots,
    choix:["Bonjour","Nox","Miaou"],bonne:1,juste:"Oui. Il lit la première ligne, puis la deuxième : Nox.",faux:"L’ordinateur part du haut et ne saute aucune ligne. Le deuxième ordre affiche Nox."},
   {id:"premier-lancement",type:"executer",titre:"Lance ton premier programme",texte:"C’est le même programme, avec le vrai moteur. Lance-le, puis remplace Nox par ton prénom et relance.",code:troisMots,attendu:"Bonjour\nNox\nMiaou",bravo:"Les trois ordres se sont suivis, de haut en bas. Tu viens de lancer un vrai programme."},
   {id:"boite",type:"expliquer",titre:"Une variable garde une valeur",visuel:{nom:"billets",valeur:3},
    facons:[["Au quotidien","Imagine une boîte avec une étiquette. Sur l’étiquette : billets. Dans la boîte : 3. Le programme ouvre la boîte quand il a besoin du nombre."],["En schéma","Le nom reste le même, le contenu peut changer. billets contient 3, puis plus tard 5. L’ancien contenu n’est pas conservé."],["Précisément","Une variable associe un nom à une valeur en mémoire. Le signe = calcule d’abord ce qui est à droite, puis range le résultat dans le nom à gauche. Ce n’est pas l’égalité des maths."]]},
   {id:"suivre-billets",type:"trace",titre:"Fais avancer le programme",texte:"Change les nombres si tu veux, puis avance ligne par ligne. Le jaune montre ce qui vient de changer.",valeurs:[3,2],etiquettes:["Au départ","Ajoutés"],min:0,max:20,code:billets,trace:traceBillets},
   {id:"retrait",type:"choix",titre:"Que va-t-il afficher ?",texte:"Suis la boîte points, une ligne après l’autre.",code:retrait,choix:["10","7","6","11"],bonne:1,juste:"Exact : 10, puis 6, puis 7.",faux:"points commence à 10. On retire 4 : il reste 6. On ajoute 1 : cela fait 7. Chaque ligne repart de la valeur précédente."},
   {id:"nom",type:"bug",titre:"Touche la ligne qui va échouer",texte:"Ce programme contient une seule erreur.",code:fauteNom,juste:"Bien vu : la boîte s’appelle score, pas scor. Pour l’ordinateur, une lettre de différence suffit à faire un autre nom.",faux:"Compare les noms lettre par lettre. La boîte s’appelle score, mais la dernière ligne demande scor, qui n’existe pas."},
   {id:"ranger-billets",type:"ordre",titre:"Remets les ordres en place",texte:"Le programme doit afficher 5.",cles:["creer","changer","sortie"],code:lang=>billets(lang)([3,2]),juste:"On crée la boîte, on la modifie, puis on montre le résultat.",faux:"On ne peut pas modifier une boîte qui n’existe pas encore, et on affiche en dernier pour voir la valeur finale."},
   {id:"vrai-billets",type:"executer",titre:"Lance le vrai programme",texte:"Tu as prévu 5. Vérifie avec le vrai moteur, puis change un nombre et relance.",code:lang=>billets(lang)([3,2]),attendu:"5"},
   {id:"seul-prix",type:"ecrire",titre:"À toi, sans aide",texte:"Crée une variable total qui contient le prix multiplié par la quantité.",depart:{js:"",python:"",c:"  "},assemble:assemblePrix,cas:[[12,3],[7,5]],attendu:([p,q])=>String(p*q),symboles:["=","*","+","(",")",";"],
    indice:{js:"Commence par let total = puis écris le calcul avec *.",python:"Commence par total = puis écris le calcul avec *.",c:"Commence par int total = puis écris le calcul avec *, et termine par ;"}}
  ]},
 conditions,
 combiner,
 boucles:{
  titre:"Boucles et tableaux",resume:"Répéter un geste sans recopier le code, et comprendre chaque tour.",duree:12,suite:"tant-que",
  acquis:["Lire une case d’un tableau par son numéro","Prévoir la valeur de total à chaque tour","Expliquer pourquoi la boucle s’arrête","Corriger une boucle qui va trop loin","Écrire une boucle sur de nouvelles données"],
  scenes:[
   {id:"main",type:"cagnotte",titre:"Compte la cagnotte à la main",texte:"Quatre amis ont donné de l’argent. Touche chaque don pour l’ajouter.",valeurs:[12,5,8,3],fin:"Tu as fait quatre fois le même geste : prendre le don suivant, l’ajouter au total. C’est exactement ce qu’est une boucle."},
   {id:"idee",type:"expliquer",titre:"Une boucle répète un geste",visuel:{tableau:[12,5,8,3]},
    facons:[["Au quotidien","À la caisse, on passe un article, puis le suivant, jusqu’au bout du tapis. Le geste ne change pas, seul l’article change. Avec 4 ou 4 000 articles, la règle est la même."],["En schéma","Un tableau est une rangée de cases numérotées à partir de 0. La variable i est un doigt posé sur une case. À chaque tour, le doigt avance d’une case."],["Précisément","La boucle a trois éléments : un départ (i vaut 0), une condition testée avant chaque tour, et une avancée (i augmente de 1). dons[i] lit la valeur rangée à l’indice i."]]},
   {id:"case",type:"case",titre:"Touche la case dons[2]",texte:"Attention, la première case porte le numéro 0.",valeurs:[12,5,8,3],bonne:2,juste:"Oui : les numéros sont 0, 1, 2. dons[2] contient 8.",faux:"On compte à partir de 0 : dons[0] vaut 12, dons[1] vaut 5, donc dons[2] vaut 8."},
   {id:"deux-tours",type:"choix",titre:"Combien vaut total après deux tours ?",texte:"La boucle a traité les cases 0 et 1.",code:lang=>programmeTotal(lang,[12,5,8,3]),choix:["5","12","17","28"],bonne:2,juste:"Exact : 0 + 12, puis 12 + 5. total garde ce qu’il avait et on ajoute.",faux:"total part de 0. Premier tour : 0 + 12 = 12. Deuxième tour : 12 + 5 = 17. La boucle n’est pas encore finie, donc pas 28."},
   {id:"suivre-boucle",type:"trace",titre:"Regarde la boucle tourner",texte:"Change les dons, puis avance. Observe i et total.",valeurs:[12,5,8,3],etiquettes:["dons[0]","dons[1]","dons[2]","dons[3]"],min:0,max:50,tableau:"dons",code:lang=>v=>programmeTotal(lang,v),trace:traceTotal},
   {id:"arret",type:"choix",titre:"Combien de fois la ligne du milieu s’exécute-t-elle ?",texte:"Il y a 4 cases dans le tableau.",code:lang=>programmeTotal(lang,[12,5,8,3]),choix:["3 fois","4 fois","5 fois"],bonne:1,juste:"Oui : pour i = 0, 1, 2 et 3. Cela fait bien quatre tours.",faux:"i prend les valeurs 0, 1, 2 et 3. Quatre valeurs, donc quatre tours. Le numéro 4 n’est jamais utilisé."},
   {id:"vraie-boucle",type:"executer",titre:"Lance la vraie boucle",texte:"À la main, tu avais trouvé 28. Que dit le vrai moteur ? Ajoute ensuite un don et relance.",code:lang=>programmeTotal(lang,[12,5,8,3]),attendu:"28"},
   {id:"trop-loin",type:"bug",titre:"Touche la ligne qui va trop loin",texte:"Ce programme essaie de lire une case qui n’existe pas.",cle:"test",code:lang=>programmeTotal(lang,[12,5,8,3],{signe:"<="}),
    juste:{js:"Oui : i <= 4 autorise i = 4. Or les cases vont de 0 à 3 : dons[4] donne undefined et le total devient NaN.",python:"Oui : range(5) fournit aussi le numéro 4. Or les cases vont de 0 à 3 : Python s’arrête avec IndexError.",c:"Oui : i <= 4 autorise i = 4. Or les cases vont de 0 à 3 : le C lit une zone mémoire étrangère au tableau, sans forcément prévenir."},
    faux:"Regarde la ligne qui décide du nombre de tours. Elle laisse i atteindre 4, alors que la dernière case est dons[3]."},
   {id:"ranger-boucle",type:"ordre",titre:"Reconstruis la boucle",texte:"Le programme doit afficher le total des dons.",cles:["tableau","depart","test","ajout","sortie"],libres:[["tableau","depart"]],code:lang=>programmeTotal(lang,[12,5,8,3]),juste:"Tout est là : les données, le départ à 0, la répétition, l’ajout, puis l’affichage.",faux:"total doit valoir 0 avant la boucle, l’ajout se fait dans la boucle, et l’affichage vient après le dernier tour."},
   {id:"seul-total",type:"ecrire",titre:"À toi, sans aide",texte:"Écris la boucle qui additionne toutes les notes dans total. Il y a 5 notes.",depart:{js:"",python:"",c:"  "},assemble:assembleTotal,cas:[[4,9,7,2,6],[10,0,3,8,1]],attendu:v=>String(somme(v)),symboles:["(",")","[","]","{","}","=","+","<",";",":"],
    indice:{js:"La structure est for (let i = 0; i < 5; i++) { … }. Dans les accolades, ajoute notes[i] à total.",python:"La structure est for i in range(5): puis une ligne décalée de 4 espaces qui ajoute notes[i] à total.",c:"La structure est for (i = 0; i < 5; i++) { … }. Dans les accolades, ajoute notes[i] à total."}},
   {id:"record",type:"completer",titre:"Même boucle, nouveau problème",texte:"Cette fois, on cherche le plus gros don. Remplis les deux trous.",assemble:assembleRecord,cas:[[12,5,28,3],[4,9,7,31]],attendu:v=>String(Math.max(...v)),
    gabarit:{js:["for (let i = 0; i < 4; i++) {\n  if (",0,") {\n    record = ",1,";\n  }\n}"],python:["for i in range(4):\n    if ",0,":\n        record = ",1],c:["  for (i = 0; i < 4; i++) {\n    if (",0,") {\n      record = ",1,";\n    }\n  }"]},
    jetons:["dons[i] > record","dons[i] < record","dons[i]","i"],solution:[0,2],
    juste:"La boucle est la même que pour la cagnotte. Seul le geste change : au lieu d’ajouter, on compare et on garde le plus grand.",
    faux:"Pour garder le plus gros don, on remplace record seulement quand la case lue est plus grande. Et on range la valeur de la case, pas son numéro."}
  ]},
 "tant-que":tantQue,
 fonctions,
 pile:pileAppels,
 texte:texteLecon,
 listes,
 objets:objetsLecon,
 pointeurs,
 sql,
 web
});

// Les chapitres du parcours qui ont une leçon pas à pas, par langage.
const parChapitre={c:{first:["premiers-pas"],logic:["conditions","combiner"],repeat:["boucles","tant-que"],functions:["fonctions","pile"],collections:["texte","listes","objets"],memory:["pointeurs"]},python:{functions:["premiers-pas","fonctions","pile"],logic:["conditions","combiner","boucles"],text:["texte"],compare:["listes","objets"]},js:{functions:["premiers-pas","fonctions","pile"],decisions:["conditions","combiner"],data:["listes","objets"],advanced:["boucles","tant-que","texte"]},sql:{queries:["sql"]},web:{structure:["web"]}};
export const leconsDuChapitre=(langage,chapitre)=>(parChapitre[langage]?.[chapitre]||[]).map(id=>({id,titre:lecons[id].titre,href:"lecon/index.html?l="+id+"&lang="+langage}));

// Deux lignes indépendantes peuvent s’échanger : ne jamais refuser un programme correct.
export const ordreJuste=(scene,places)=>scene.cles.map((cle,i)=>places[i]===cle||Boolean(scene.libres?.some(g=>g.includes(cle)&&g.includes(places[i]))));

/* ---------- Déroulé : une scène à la fois, les erreurs reviennent avant la fin ---------- */
export const reessayables=new Set(["choix","case","bug","ordre","tri","lignes"]);
export function nouvelEtat(id){return {file:lecons[id].scenes.map(s=>s.id),position:0,premiers:{},revus:[],aides:[],passes:[],termine:false};}
export function etatValide(id,brut){
 const ids=new Set(lecons[id].scenes.map(s=>s.id)),garder=v=>Array.isArray(v)?v.filter(x=>ids.has(x)):[];
 if(!brut||!Array.isArray(brut.file)||!brut.file.length||!brut.file.every(x=>ids.has(x))||!Number.isInteger(brut.position)||brut.position<0||brut.position>brut.file.length)return null;
 const premiers={};for(const [k,v] of Object.entries(brut.premiers||{}))if(ids.has(k)&&typeof v==="boolean")premiers[k]=v;
 return {file:brut.file,position:brut.position,premiers,revus:garder(brut.revus),aides:garder(brut.aides),passes:garder(brut.passes),termine:brut.termine===true};
}
export function noter(etat,scene,reussi){
 if(!Object.hasOwn(etat.premiers,scene.id))etat.premiers[scene.id]=reussi;
 if(!reussi&&reessayables.has(scene.type)&&!etat.revus.includes(scene.id)){etat.revus.push(scene.id);etat.file.push(scene.id);}
}
export function avancer(etat){etat.position=Math.min(etat.file.length,etat.position+1);if(etat.position===etat.file.length)etat.termine=true;}
const sansNote=new Set(["expliquer","trace","cagnotte","executer","tantque","machine","atelier","essai","regler","empiler","partage"]);
export function bilan(id,etat){
 const notes=lecons[id].scenes.filter(s=>!sansNote.has(s.type));
 const seul=notes.filter(s=>etat.premiers[s.id]===true&&!etat.aides.includes(s.id)&&!etat.passes.includes(s.id));
 return {total:notes.length,seul:seul.length,aRevoir:notes.filter(s=>!seul.includes(s)).map(s=>s.titre)};
}
export function lireLecons(stockage){
 let brut={};try{brut=JSON.parse(stockage?.getItem(cleLecons)||"{}")||{};}catch{}
 const etats={};for(const id of Object.keys(lecons)){const e=etatValide(id,brut.lecons?.[id]);if(e)etats[id]=e;}
 return {langage:langages.some(l=>l[0]===brut.langage)?brut.langage:"js",lecons:etats};
}
export function ecrireLecons(stockage,donnees){try{stockage.setItem(cleLecons,JSON.stringify(donnees));return true;}catch{return false;}}
export function prochaineLecon(donnees){
 for(const id of Object.keys(lecons)){const e=donnees.lecons[id];if(!e?.termine)return {id,titre:lecons[id].titre,resume:lecons[id].resume,duree:lecons[id].duree,commencee:Boolean(e&&e.position>0),suivie:Object.keys(donnees.lecons).length>0};}
 return null;
}
