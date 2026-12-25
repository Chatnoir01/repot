// Entraînement : questions générées à l'infini, difficulté adaptée, retour espacé dans le temps.
// Logique pure, sans DOM. Un programme est décrit une fois puis rendu en JS, Python et C ;
// les tests exécutent ce code pour de vrai et comparent avec la réponse calculée ici.
import {L,debutC,finC} from "./outils.mjs";
import {preparer,formaterTable} from "./lecons-donnees.mjs";
import {competencesWeb} from "./entrainement-web.mjs";
export const cleEntrainement="devlab-entrainement-v1",LONGUEUR=8,JOUR=86400000;
const intervalles=[0,1,3,7,14,30];

/* ---------- Un programme, trois langages ---------- */
export const cree=(n,x)=>({t:"cree",n,x}),met=(n,x)=>({t:"met",n,x}),tableau=(n,v)=>({t:"tableau",n,v}),affiche=x=>({t:"affiche",x});
export const si=(c,oui,non)=>({t:"si",c,oui,non}),pour=(n,corps,de=0)=>({t:"pour",n,de,corps}),brut=x=>({t:"brut",x});
const tantQue=(c,corps)=>({t:"tq",c,corps}),fonction=(n,p,x)=>({t:"fonction",n,p,corps:[{t:"brut",x:"return "+x}]});
export const mot=(n,v)=>({t:"mot",n,v}),longueur=(n,de)=>({t:"longueur",n,de}),liste=(n,v)=>({t:"liste",n,v}),ajoute=(n,x)=>({t:"ajoute",n,x}),retire=n=>({t:"retire",n}),objet=(n,v)=>({t:"objet",n,v}),objets=(n,v)=>({t:"objets",n,v});
export const taille=n=>({js:n+".length",python:`len(${n})`,c:"n"}),egal=(a,l)=>({js:`${a} === "${l}"`,python:`${a} == "${l}"`,c:`${a} == '${l}'`});
// lampe.prix s'écrit lampe["prix"] en Python : un champ y est la clé d'un dictionnaire.
export const enPython=t=>t.replace(/\b(\w+(?:\[\w+\])?)\.(prix|stock|points|vies)\b/g,'$1["$2"]');
// Et, ou, égal : chaque question les écrit comme en JavaScript, l'affichage et l'exécution les traduisent.
export const ecriture=(lang,t)=>lang==="python"?enPython(t).replaceAll("&&","and").replaceAll("||","or").replaceAll("===","=="):lang==="c"?t.replaceAll("===","=="):t;
export function rendreProgramme(prog,lang){
 const py=lang==="python",c=lang==="c",fin=py?"":";",sortie=[],X=x=>x&&typeof x==="object"?x[lang]:x;
 // La clé d'une instruction va à sa première ligne : le C en demande parfois plusieurs.
 const dire=(d,t,cle="")=>{for(const [k,x] of [].concat(t).entries())sortie.push(L(k?"":cle,d+ecriture(lang,String(x))));};
 const ouvre=(d,tete,cle)=>dire(d,tete+(py?":":" {"),cle),ferme=d=>{if(!py)dire(d,"}");};
 // En C, le type d'une fiche se décrit une fois, avant main : la liste des champs et leur type.
 const genres=new Map(),genre=v=>{const cle=Object.keys(v).join();if(!genres.has(cle))genres.set(cle,{nom:"struct Fiche"+(genres.size?genres.size+1:""),v});return genres.get(cle).nom;};
 const fiche=v=>"{"+Object.entries(v).map(([k,x])=>(c?"":(py?`"${k}"`:k)+": ")+(typeof x==="string"?`"${x}"`:x)).join(", ")+"}";
 const bloc=(liste,p)=>{const d=" ".repeat(p),pas=py?4:2;for(const i of liste){const k=i.cle;
  if(i.t==="cree")dire(d,(py?"":c?"int ":"let ")+i.n+" = "+X(i.x)+fin,k);
  else if(i.t==="met")dire(d,i.n+" = "+X(i.x)+fin,k);
  else if(i.t==="texte")for(const t of i.x.split("\n"))sortie.push(L("",t));
  else if(i.t==="entier"){if(c)dire(d,"int "+i.n+";");}
  else if(i.t==="brut")dire(d,X(i.x)+fin,k);
  else if(i.t==="tableau")dire(d,(c?`int ${i.n}[${i.v.length}] = {${i.v.join(", ")}}`:(py?"":"const ")+`${i.n} = [${i.v.join(", ")}]`)+fin,k);
  else if(i.t==="mot")dire(d,(py?"":c?"char *":"const ")+`${i.n} = "${i.v}"`+fin,k);
  else if(i.t==="longueur")dire(d,py?`${i.n} = len(${i.de})`:c?`int ${i.n} = strlen(${i.de});`:`let ${i.n} = ${i.de}.length;`,k);
  else if(i.t==="liste")dire(d,c?[`int ${i.n}[10]${i.v.length?` = {${i.v.join(", ")}}`:""};`,`int n = ${i.v.length};`]:(py?"":"const ")+`${i.n} = [${i.v.join(", ")}]`+fin,k);
  else if(i.t==="ajoute")dire(d,c?[`${i.n}[n] = ${i.x};`,"n = n + 1;"]:`${i.n}.${py?"append":"push"}(${i.x})`+fin,k);
  else if(i.t==="retire")dire(d,c?"n = n - 1;":i.n+".pop()"+fin,k);
  else if(i.t==="objet")dire(d,(py?"":c?genre(i.v)+" ":"const ")+i.n+" = "+fiche(i.v)+fin,k);
  else if(i.t==="objets")dire(d,[c?`${genre(i.v[0])} ${i.n}[${i.v.length}] = {`:(py?"":"const ")+i.n+" = [",...i.v.map((v,j)=>(py?"    ":"  ")+fiche(v)+(j<i.v.length-1?",":"")),(c?"}":"]")+fin],k);
  else if(i.t==="affiche")dire(d,py?`print(${X(i.x)})`:c?`printf("${i.f||"%d"}\\n", ${X(i.x)});`:`console.log(${X(i.x)});`,k);
  else if(i.t==="si"){ouvre(d,py?"if "+X(i.c):`if (${X(i.c)})`,k);bloc(i.oui,p+pas);if(i.non){dire(d,py?"else:":"} else {");bloc(i.non,p+pas);}ferme(d);}
  else if(i.t==="pour"){ouvre(d,py?`for i in range(${i.de?i.de+", ":""}${X(i.n)})`:`for (${c?"":"let "}i = ${i.de}; i < ${X(i.n)}; i++)`,k);bloc(i.corps,p+pas);ferme(d);}
  else if(i.t==="tq"){ouvre(d,py?"while "+i.c:`while (${i.c})`,k);bloc(i.corps,p+pas);ferme(d);}
  else if(i.t==="fonction"){ouvre(d,py?`def ${i.n}(${i.p.join(", ")})`:c?`int ${i.n}(${i.p.map(x=>"int "+x).join(", ")})`:`function ${i.n}(${i.p.join(", ")})`,k);bloc(i.corps,p+pas);ferme(d);}
 }};
 const fonctions=prog.filter(i=>i.t==="fonction"),reste=prog.filter(i=>i.t!=="fonction");
 bloc(fonctions,0);
 if(!c){bloc(reste,0);return sortie;}
 const avant=sortie.splice(0);if(reste.some(i=>i.t==="pour"))dire("  ","int i;");bloc(reste,2);
 return [debutC[0],...(prog.some(i=>i.t==="longueur")?[L("","#include <string.h>")]:[]),...[...genres.values()].flatMap(g=>[L("",g.nom+" {"),...Object.entries(g.v).map(([k,x])=>L("","  "+(typeof x==="string"?"char *":"int ")+k+";")),L("","};")]),...avant,debutC[1],...sortie,...finC];
}

/* ---------- Programmes écrits seulement en C ---------- */
const voirC=x=>`printf("%d\\n", ${x});`,programmeC=(fonctions,lignes)=>[debutC[0],...fonctions.map(t=>L("",t)),debutC[1],...lignes.map(t=>L("","  "+t)),...finC];
function prevoirC(h,p,{fonctions=[],lignes,...x}){return {...prevoir(h,p,{...x,prog:[]}),code:()=>programmeC(fonctions,lignes)};}
function construireC(h,{fonction=null,avant,apres,...x}){return {...construire(h,{...x,prog:null}),langue:"c",assemble:(lang,v,corps)=>programmeC(fonction?[fonction[0],"  "+corps+";",fonction[1]]:[],[...avant(v),...(fonction?[]:[corps+";"]),...apres]).map(l=>l.texte).join("\n")};}

/* ---------- Hasard reproductible ---------- */
export function hasard(graine){
 let a=graine>>>0;const r=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};
 const entre=(x,y)=>x+Math.floor(r()*(y-x+1)),un=l=>l[Math.floor(r()*l.length)];
 const melange=l=>{const m=[...l];for(let i=m.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[m[i],m[j]]=[m[j],m[i]];}return m;};
 return {entre,un,melange,differents:(n,x,y)=>{const s=new Set();while(s.size<n)s.add(entre(x,y));return [...s];}};
}

/* ---------- Fabriques de questions ---------- */
// Reconnaître d'abord (palier 1), puis retrouver sans proposition (paliers 2 et 3).
function prevoir(h,palier,{texte="",prog,bonne,pieges,pas}){
 const utiles=[];for(const [v,pourquoi] of pieges)if(v!==bonne&&Number.isInteger(v)&&!utiles.some(x=>x[0]===v))utiles.push([v,pourquoi]);
 const commun={titre:"Que va-t-il afficher ?",texte,code:lang=>rendreProgramme(prog,lang),reponse:String(bonne),pas,pourquoi:v=>utiles.find(x=>String(x[0])===String(v).trim())?.[1]||""};
 if(palier>1)return {...commun,type:"saisie"};
 const valeurs=[bonne,...utiles.slice(0,3).map(x=>x[0])];for(let k=1;valeurs.length<4;k++)for(const v of [bonne+k,bonne-k])if(valeurs.length<4&&v>=0&&!valeurs.includes(v))valeurs.push(v);
 const choix=h.melange(valeurs).map(String);return {...commun,type:"choix",choix,bonne:choix.indexOf(String(bonne))};
}
function choisir(h,{titre,texte="",code,bonne,autres,pas=[],table,langue}){
 const choix=h.melange([bonne,...autres.map(a=>a[0])]);
 return {type:"choix",titre,texte,...(code?{code:()=>code.map(t=>L("",t))}:{}),...(table?{table}:{}),...(langue?{langue}:{}),choix,bonne:choix.indexOf(bonne),reponse:bonne,pas,pourquoi:v=>autres.find(a=>a[0]===v)?.[1]||""};
}
function construire(h,{texte,prog,solution,leurres,cas,attendu,faux,juste="Ton code donne le bon résultat avec des données différentes."}){
 return {type:"construire",titre:"Assemble la ligne",texte,cas,attendu:v=>String(attendu(v)),assemble:(lang,v,corps)=>rendreProgramme(prog(v,corps),lang).map(l=>l.texte).join("\n"),solution,jetons:h.melange([...solution,...leurres]),faux,juste};
}
const noms=["points","score","argent","stock","vies"];
const articles=["Lampe","Cable","Sac","Tapis","Stylo","Casque","Souris","Montre","Verre","Table"];
const inventaire=(h,n=5)=>{const q=h.differents(n,0,20);return h.melange(articles).slice(0,n).map((o,i)=>[o,q[i]]);};

/* ---------- Compétences ---------- */
export const competences=Object.freeze({
 variable:{lecon:"premiers-pas",nom:"Suivre une variable",creer(h,p){
  const n=h.un(noms),[a,b,c]=h.differents(3,2,9);
  if(p===1)return prevoir(h,p,{prog:[cree(n,a),met(n,`${n} + ${b}`),affiche(n)],bonne:a+b,pieges:[[a,`${a} est la valeur de départ. La deuxième ligne la remplace.`],[b,`${b} est seulement ce qu’on ajoute. ${n} contenait déjà ${a}.`],[a*b,"On additionne ici, on ne multiplie pas."]],pas:[`${n} reçoit ${a}`,`${a} + ${b} = ${a+b}, rangé dans ${n}`,`on affiche ${a+b}`]});
  if(p===2){const d=a+10;return prevoir(h,p,{prog:[cree(n,d),met(n,`${n} - ${b}`),met(n,`${n} + ${c}`),affiche(n)],bonne:d-b+c,pieges:[[d-b,"Tu t’es arrêté une ligne trop tôt : il reste un ajout."],[d+c,`Tu as sauté la ligne qui retire ${b}.`],[d+b+c,`La deuxième ligne retire ${b}, elle ne l’ajoute pas.`],[d,"C’est la valeur de départ. Deux lignes la changent ensuite."]],pas:[`${n} reçoit ${d}`,`${d} - ${b} = ${d-b}`,`${d-b} + ${c} = ${d-b+c}`]});}
  if(h.un([true,false]))return prevoir(h,p,{texte:"Attention à qui change, et à qui ne change pas.",prog:[cree("a",a),cree("b","a"),met("a",`a + ${b}`),affiche("b")],bonne:a,pieges:[[a+b,"b a reçu une copie de a. Quand a change ensuite, b garde sa valeur."],[b,`${b} est seulement ajouté à a.`]],pas:[`a reçoit ${a}`,`b reçoit une copie : ${a}`,`a devient ${a+b}, b ne bouge pas`,`on affiche b : ${a}`]});
  return prevoir(h,p,{prog:[cree(n,a),met(n,`${n} * 2`),met(n,`${n} + ${b}`),affiche(n)],bonne:a*2+b,pieges:[[(a+b)*2,"L’ordre compte : on double d’abord, on ajoute ensuite."],[a*2,"Il reste la dernière ligne à appliquer."],[a+b,"La ligne qui multiplie par 2 compte aussi."]],pas:[`${n} reçoit ${a}`,`${a} * 2 = ${a*2}`,`${a*2} + ${b} = ${a*2+b}`]});
 }},
 "ecrire-calcul":{lecon:"premiers-pas",nom:"Écrire un calcul",creer(h,p){
  const [x,y,z]=h.differents(3,3,9),[u,v,w]=h.differents(3,10,19);
  const simple=(texte,[n1,n2,n3],op,cas,attendu,faux,leurres)=>construire(h,{texte,prog:([a,b],corps)=>[cree(n1,a),cree(n2,b),cree(n3,0),brut(corps),affiche(n3)],solution:[n3,"=",n1,op,n2],leurres,cas,attendu,faux});
  if(p===1)return h.un([
   ()=>simple("total doit contenir le prix multiplié par la quantité.",["prix","quantite","total"],"*",[[x,y],[u,z]],([a,b])=>a*b,"La boîte à remplir est à gauche du =. Le calcul est à droite.",["+"]),
   ()=>simple("aire doit contenir la largeur multipliée par la hauteur.",["largeur","hauteur","aire"],"*",[[x,y],[u,z]],([a,b])=>a*b,"La boîte à remplir est à gauche du =. On multiplie les deux côtés.",["+"]),
   ()=>simple("somme doit contenir le prix du pull plus celui du jean.",["pull","jean","somme"],"+",[[u,x],[v,y]],([a,b])=>a+b,"La boîte à remplir est à gauche du =. On additionne les deux prix.",["*"]),
   ()=>simple("secondes doit contenir le nombre de minutes multiplié par soixante.",["minutes","soixante","secondes"],"*",[[x,60],[y,60]],([a,b])=>a*b,"La boîte à remplir est à gauche du =. Chaque minute compte soixante secondes.",["+"])
  ])();
  if(p===2)return h.un([
   ()=>simple("reste doit contenir ce qu’il te reste après l’achat.",["argent","prix","reste"],"-",[[u+10,x],[v+10,y]],([a,b])=>a-b,"On part de l’argent, et on enlève le prix. Dans une soustraction, l’ordre compte.",["+","0"]),
   ()=>simple("ecart doit dire combien de points le premier a de plus que le deuxième.",["premier","deuxieme","ecart"],"-",[[u+10,x],[v+10,y]],([a,b])=>a-b,"On part du plus grand score, et on enlève l’autre.",["+","0"]),
   ()=>construire(h,{texte:"Fais perdre au joueur autant de vies que de degats.",prog:([a,b],corps)=>[cree("vies",a),cree("degats",b),brut(corps),affiche("vies")],solution:["vies","=","vies","-","degats"],leurres:["+"],cas:[[u,x],[v,y]],attendu:([a,b])=>a-b,faux:"La nouvelle valeur de vies est l’ancienne, moins les dégâts. vies apparaît donc deux fois."})
  ])();
  return construire(h,{texte:"total : le prix multiplié par la quantité, plus la livraison.",prog:([a,b,c],corps)=>[cree("prix",a),cree("quantite",b),cree("livraison",c),cree("total",0),brut(corps),affiche("total")],solution:["total","=","prix","*","quantite","+","livraison"],leurres:["-"],cas:[[x,y,z],[u,x,w]],attendu:([a,b,c])=>a*b+c,faux:"La livraison se paie une seule fois : elle ne doit pas être multipliée."});
 }},
 condition:{lecon:"conditions",nom:"Suivre un if",creer(h,p){
  const lim=h.entre(10,18),[bas,haut]=h.differents(2,2,9).sort((a,b)=>a-b),normal=haut+10;
  if(p===1){const age=h.un([lim-3,lim+4]),vrai=age<lim,bonne=vrai?haut:normal;return prevoir(h,p,{prog:[cree("age",age),cree("prix",normal),si(`age < ${lim}`,[met("prix",haut)]),affiche("prix")],bonne,pieges:[[vrai?normal:haut,vrai?`${age} < ${lim} est vrai : la ligne du bloc s’exécute et remplace le prix.`:`${age} < ${lim} est faux : la ligne du bloc est sautée.`],[age,"On affiche prix, pas age."],[normal+haut,"prix est remplacé, pas augmenté."]],pas:[`age vaut ${age}, prix vaut ${normal}`,`${age} < ${lim} est ${vrai?"vrai : prix devient "+haut:"faux : on saute le bloc"}`,`on affiche ${bonne}`]});}
  if(p===2){const large=h.un([true,false]),signe=large?">=":">",bonne=large?haut:bas;return prevoir(h,p,{texte:"Regarde bien la valeur limite.",prog:[cree("age",lim),si(`age ${signe} ${lim}`,[affiche(haut)],[affiche(bas)])],bonne,pieges:[[large?bas:haut,large?`>= accepte l’égalité : ${lim} >= ${lim} est vrai.`:`> refuse l’égalité : ${lim} > ${lim} est faux, donc on prend le sinon.`],[lim,"Un des deux blocs affiche un nombre, mais age n’est jamais affiché."]],pas:[`age vaut ${lim}`,`${lim} ${signe} ${lim} est ${large?"vrai":"faux"}`,`on prend le ${large?"premier bloc":"sinon"} : ${bonne}`]});}
  const n=lim+h.entre(-4,12),s2=lim+6,un=n>lim,deux=n>s2,bonne=(un?bas:0)+(deux?haut:0);
  return prevoir(h,p,{texte:"Deux conditions se suivent. Chacune est testée.",prog:[cree("note",n),cree("bonus",0),si(`note > ${lim}`,[met("bonus",`bonus + ${bas}`)]),si(`note > ${s2}`,[met("bonus",`bonus + ${haut}`)]),affiche("bonus")],bonne,pieges:[[bas,deux?"La deuxième condition est testée aussi, même si la première était vraie.":`${n} > ${lim} est faux : rien n’est ajouté.`],[haut,"Le bonus s’ajoute à ce qu’il contenait déjà."],[bas+haut,"Vérifie chaque comparaison : elles ne sont pas toutes les deux vraies."],[0,`${n} > ${lim} est vrai : le bonus augmente.`]],pas:[`${n} > ${lim} est ${un?"vrai : bonus = "+bas:"faux"}`,`${n} > ${s2} est ${deux?"vrai : bonus = "+bonne:"faux"}`,`on affiche ${bonne}`]});
 }},
 comparer:{lecon:"conditions",nom:"Choisir la bonne comparaison",creer(h,p){
  const n=h.entre(8,30),[mot,quoi]=h.un([["age","ans"],["points","points"],["panier","euros"]]);
  const regles=[[">=",`à partir de ${n} ${quoi}`,true],[">",`plus de ${n} ${quoi}`,false],["<",`moins de ${n} ${quoi}`,false],["<=",`${n} ${quoi} ou moins`,true]];
  if(p===3){const signe=h.un(["<","<=",">",">="]),vrai=v=>({"<":v<n,"<=":v<=n,">":v>n,">=":v>=n})[signe];return {type:"tri",titre:"Vrai ou faux ?",texte:`Condition : ${mot} ${signe} ${n}. Range chaque valeur de ${mot}.`,condition:[signe,n],valeurs:h.melange([n-1,n,n+1]),unite:"",portes:["Vrai","Faux"],vrai,juste:"La valeur limite est le vrai test, et tu l’as bien traitée.",faux:`Le signe = dans <= ou >= fait accepter la limite. Ici, ${n} ${signe} ${n} est ${vrai(n)?"vrai":"faux"}.`};}
  const [signe,phrase,inclus]=h.un(p===1?[regles[1],regles[2]]:[regles[0],regles[3]]);
  const pourquoi=s=>(s[0]!==signe[0]?"Le sens est inversé : la pointe du signe montre le plus petit côté.":inclus?`« ${phrase} » accepte ${n} lui-même. Il faut le signe = en plus.`:`« ${phrase} » n’accepte pas ${n}. Le signe = est en trop.`);
  return {...choisir(h,{titre:"Quelle condition respecte la règle ?",texte:`Règle : ${phrase}.`,bonne:`${mot} ${signe} ${n}`,autres:["<","<=",">",">="].filter(s=>s!==signe).map(s=>[`${mot} ${s} ${n}`,pourquoi(s)]),pas:[`avec ${n-1} : ${n-1} ${signe} ${n} est ${signe[0]==="<"?"vrai":"faux"}`,`avec ${n} : ${n} ${signe} ${n} est ${inclus?"vrai":"faux"}`,`avec ${n+1} : ${n+1} ${signe} ${n} est ${signe[0]===">"?"vrai":"faux"}`]}),condition:[signe,n],inclus};
 }},
 logique:{lecon:"combiner",nom:"Suivre « et » et « ou »",creer(h,p){
  const [oui,non]=h.differents(2,2,9),et=h.un([true,false]),signe=et?"&&":"||",mot=et?"« et »":"« ou »",dit=v=>v?"vrai":"faux";
  // Un seul côté vrai : c'est là que « et » et « ou » donnent deux réponses différentes.
  if(p===1){const lim=h.entre(10,18),premier=h.un([true,false]),age=premier?lim+3:lim-3,billets=premier?0:2,vrai=!et;return prevoir(h,p,{prog:[cree("age",age),cree("billets",billets),si(`age > ${lim} ${signe} billets > 0`,[affiche(oui)],[affiche(non)])],bonne:vrai?oui:non,pieges:[[vrai?non:oui,et?"Une des deux conditions est fausse. Avec « et », l’ensemble est faux.":"Une des deux conditions est vraie. Avec « ou », cela suffit."]],pas:[`${age} > ${lim} est ${dit(premier)}`,`${billets} > 0 est ${dit(!premier)}`,`avec ${mot} : ${dit(vrai)}, on affiche ${vrai?oui:non}`]});}
  if(p===2){const bas=h.entre(10,14),haut=bas+h.entre(5,8),n=h.un([bas,haut,bas+2,haut+3]),g=et?n>=bas:n<bas,d=et?n<haut:n>=haut,vrai=et?g&&d:g||d;return prevoir(h,p,{texte:"Regarde bien les valeurs limites.",prog:[cree("note",n),si(et?`note >= ${bas} && note < ${haut}`:`note < ${bas} || note >= ${haut}`,[affiche(oui)],[affiche(non)])],bonne:vrai?oui:non,pieges:[[vrai?non:oui,`Teste chaque côté avec ${n} : le premier est ${dit(g)}, le deuxième est ${dit(d)}.`]],pas:[`note vaut ${n}`,`${n} ${et?">=":"<"} ${bas} est ${dit(g)}`,`${n} ${et?"<":">="} ${haut} est ${dit(d)}`,`avec ${mot} : ${dit(vrai)}`]});}
  const a=h.un([3,12]),b=h.un([3,12]),x=a>5&&b>5,y=a>5||b>5;return prevoir(h,p,{texte:"Deux règles se suivent. Chacune est testée.",prog:[cree("a",a),cree("b",b),cree("bonus",0),si("a > 5 && b > 5",[met("bonus",`bonus + ${oui}`)]),si("a > 5 || b > 5",[met("bonus",`bonus + ${non}`)]),affiche("bonus")],bonne:(x?oui:0)+(y?non:0),pieges:[[oui,"Reprends la deuxième règle : avec « ou », une seule condition vraie suffit."],[non,x?"Les deux conditions sont vraies : la première règle s’applique aussi.":"Les deux conditions sont fausses : aucune règle ne s’applique."],[oui+non,"Avec « et », il faut a et b au-dessus de 5 en même temps."],[0,"Au moins une condition est vraie : la deuxième règle s’applique."]],pas:[`a > 5 est ${dit(a>5)}, b > 5 est ${dit(b>5)}`,`avec « et » : ${dit(x)}`,`avec « ou » : ${dit(y)}`,`bonus vaut ${(x?oui:0)+(y?non:0)}`]});
 }},
 reste:{lecon:"combiner",nom:"Calculer un reste",creer(h,p){
  const d=h.entre(3,6),q=h.entre(2,4),r=h.entre(1,d-1),n=d*q+r;
  if(p===1){const nul=h.entre(0,3)===0,v=nul?d*q:n,bon=nul?0:r;return prevoir(h,p,{prog:[cree("n",v),affiche(`n % ${d}`)],bonne:bon,pieges:[[q,`${q} est le nombre de groupes de ${d}. On demande ce qui reste.`],[v-d,`On retire ${d} autant de fois que possible, pas une seule fois.`],[d,`Un reste est toujours plus petit que ${d}.`]],pas:[`${q} groupes de ${d} font ${d*q}`,`de ${d*q} à ${v}, il reste ${bon}`]});}
  if(p===2){const pair=h.un([true,false]),v=h.entre(4,9)*2+(pair?0:1),[a,b]=h.differents(2,2,9);return prevoir(h,p,{prog:[cree("n",v),si("n % 2 === 0",[affiche(a)],[affiche(b)])],bonne:pair?a:b,pieges:[[pair?b:a,`${v} % 2 vaut ${v%2}. La condition est donc ${pair?"vraie":"fausse"}.`],[v%2,"Le reste sert à choisir le bloc. Il n’est pas affiché."]],pas:[`${v} % 2 = ${v%2}`,`0 attendu : ${pair?"vrai":"faux"}`,`on affiche ${pair?a:b}`]});}
  return prevoir(h,p,{texte:"Le reste est calculé d’abord, puis retiré.",prog:[cree("n",n),cree("reste",`n % ${d}`),met("n","n - reste"),affiche("n")],bonne:d*q,pieges:[[r,"C’est le reste. On affiche n, une fois le reste retiré."],[n,"n a changé avant l’affichage."],[q,`C’est le nombre de groupes de ${d}.`]],pas:[`${n} % ${d} = ${r}`,`${n} - ${r} = ${d*q}`]});
 }},
 "ecrire-logique":{lecon:"combiner",nom:"Écrire une double condition",creer(h,p){
  const [a,b]=h.differents(2,1,5),k=h.entre(3,7),lim=h.entre(5,9)*2;
  const regle=(texte,vars,solution,leurres,cas,vrai,faux)=>construire(h,{texte,prog:(v,corps)=>[...vars.map((n,i)=>cree(n,v[i])),cree("resultat",0),si(corps,[met("resultat",1)]),affiche("resultat")],solution,leurres,cas,attendu:v=>vrai(v)?1:0,faux});
  if(p===1&&h.un([true,false]))return regle("resultat passe à 1 pour les moins de 12 ans, et aussi pour les plus de 64 ans.",["age"],["age < 12","||","age > 64"],["&&"],[[5+a],[30+b],[70+a]],([x])=>x<12||x>64,"Personne n’a les deux âges à la fois. Une seule condition vraie doit suffire.");
  if(p===1)return regle("resultat passe à 1 si le joueur a au moins 10 points et une clé ou plus.",["points","cles"],["points >= 10","&&","cles > 0"],["||"],[[10+a,b],[10+b,0],[a,b]],([x,y])=>x>=10&&y>0,"Il faut les points et la clé en même temps : un seul des deux ne suffit pas.");
  if(p===2)return regle(`resultat passe à 1 toutes les ${k} parties.`,["parties"],["parties","%",String(k),"===","0"],["/"],[[k*(a+1)],[k*(b+1)+1]],([x])=>x%k===0,`Toutes les ${k} parties, le reste de la division par ${k} vaut 0.`);
  return regle(`resultat passe à 1 si n est pair et plus grand que ${lim}.`,["n"],["n % 2 === 0","&&",`n > ${lim}`],["||","n % 2 === 1"],[[lim+2*a],[lim+2*b+1],[lim-2]],([x])=>x%2===0&&x>lim,"Pair veut dire : reste 0 quand on divise par 2. Les deux conditions doivent être vraies ensemble.");
 }},
 case:{lecon:"boucles",nom:"Lire une case de tableau",creer(h,p){
  const v=h.differents(4,10,40),k=h.entre(1,2);
  if(p===1)return prevoir(h,p,{prog:[tableau("notes",v),affiche(`notes[${k}]`)],bonne:v[k],pieges:[[v[k-1],"La première case porte le numéro 0, pas 1."],[k,`${k} est le numéro de la case. On affiche ce qu’elle contient.`],[v[k+1],"Tu es allé une case trop loin. On compte 0, 1, 2…"]],pas:v.slice(0,k+1).map((x,i)=>`case ${i} : ${x}`)});
  if(p===2)return prevoir(h,p,{prog:[tableau("notes",v),affiche(`notes[0] + notes[${k+1}]`)],bonne:v[0]+v[k+1],pieges:[[k+1,"On additionne les valeurs contenues, pas les numéros."],[v[0]+v[k],"La première case porte le numéro 0 : la deuxième case lue est un cran plus loin."],[v[0],"Il faut ajouter la deuxième case."]],pas:[`notes[0] vaut ${v[0]}`,`notes[${k+1}] vaut ${v[k+1]}`,`${v[0]} + ${v[k+1]} = ${v[0]+v[k+1]}`]});
  return prevoir(h,p,{prog:[tableau("notes",v),cree("i",k),met("i","i + 1"),affiche("notes[i]")],bonne:v[k+1],pieges:[[v[k],`i a changé avant l’affichage : il vaut ${k+1}, plus ${k}.`],[k+1,"C’est le numéro de la case, pas son contenu."],[v[k]+1,"C’est i qui augmente de 1, pas la valeur de la case."]],pas:[`i vaut ${k}`,`i devient ${k+1}`,`notes[${k+1}] vaut ${v[k+1]}`]});
 }},
 boucle:{lecon:"boucles",nom:"Prévoir une boucle",creer(h,p){
  if(p===1){const n=h.entre(3,5),k=h.entre(2,6),d=h.un([0,10]);return prevoir(h,p,{prog:[cree("total",d),pour(n,[met("total",`total + ${k}`)]),affiche("total")],bonne:d+n*k,pieges:[[d+k,"La ligne du milieu est répétée à chaque tour, pas une seule fois."],[d+(n+1)*k,`i prend les valeurs 0 à ${n-1} : cela fait ${n} tours, pas ${n+1}.`],[d+(n-1)*k,`En partant de 0, on fait bien ${n} tours.`]],pas:[`départ : ${d}`,...Array.from({length:n},(_,i)=>`i = ${i} : ${d+i*k} + ${k} = ${d+(i+1)*k}`)]});}
  const v=h.differents(4,2,12),s=v.reduce((a,b)=>a+b,0);
  if(p===2)return prevoir(h,p,{prog:[tableau("dons",v),cree("total",0),pour(4,[met("total","total + dons[i]")]),affiche("total")],bonne:s,pieges:[[v[3],"total garde ce qu’il avait : on ajoute, on ne remplace pas."],[s-v[3],"Il manque le dernier tour, celui où i vaut 3."],[s-v[0],"Il manque le premier tour, celui où i vaut 0."],[6,"On additionne les valeurs des cases, pas leurs numéros."]],pas:v.map((x,i)=>{const t=v.slice(0,i).reduce((a,b)=>a+b,0);return `i = ${i} : ${t} + ${x} = ${t+x}`;})});
  const lim=[...v].sort((a,b)=>a-b)[1],n=v.filter(x=>x>lim).length;
  return prevoir(h,p,{texte:"Une condition dans une boucle : elle est testée à chaque tour.",prog:[tableau("notes",v),cree("total",0),pour(4,[si(`notes[i] > ${lim}`,[met("total","total + notes[i]")])]),affiche("total")],bonne:v.filter(x=>x>lim).reduce((a,b)=>a+b,0),pieges:[[s,"Seules les valeurs qui passent la condition sont ajoutées."],[n,"On additionne les valeurs, on ne les compte pas."],[v.filter(x=>x>=lim).reduce((a,b)=>a+b,0),`${lim} > ${lim} est faux : cette case n’est pas ajoutée.`]],pas:v.map(x=>`${x} > ${lim} : ${x>lim?"vrai, on ajoute "+x:"faux, on passe"}`)});
 }},
 "ecrire-boucle":{lecon:"boucles",nom:"Écrire dans une boucle",creer(h,p){
  const a=h.differents(4,2,20),b=h.differents(4,2,20),somme=v=>v.reduce((x,y)=>x+y,0);
  if(p===1&&h.un([true,false]))return construire(h,{texte:"À chaque tour, le joueur gagne le bonus.",prog:([d,q],corps)=>[cree("points",d),cree("bonus",q),pour(4,[brut(corps)]),affiche("points")],solution:["points","=","points","+","bonus"],leurres:["i"],cas:[[a[0],a[1]],[b[0],b[1]+20]],attendu:([d,q])=>d+4*q,faux:"Les nouveaux points sont les anciens, plus le bonus. Sans les anciens, on repart de zéro à chaque tour."});
  if(p===1)return construire(h,{texte:"À chaque tour, ajoute la note à total.",prog:(v,corps)=>[tableau("notes",v),cree("total",0),pour(4,[brut(corps)]),affiche("total")],solution:["total","=","total","+","notes[i]"],leurres:["i"],cas:[a,b],attendu:somme,faux:"Le nouveau total est l’ancien total, plus la case lue. i est seulement le numéro de la case."});
  if(p===2){const lim=10,x=[lim-3,lim+4,lim,lim+7],y=[lim+1,lim+2,lim+9,lim-5];return construire(h,{texte:"Compte combien de notes dépassent 10 : augmente nombre de 1.",prog:(v,corps)=>[tableau("notes",v),cree("nombre",0),pour(4,[si("notes[i] > 10",[brut(corps)])]),affiche("nombre")],solution:["nombre","=","nombre","+","1"],leurres:["notes[i]"],cas:[h.melange(x),h.melange(y)],attendu:v=>v.filter(n=>n>10).length,faux:"Pour compter, on ajoute 1 à chaque fois, quelle que soit la valeur de la note."});}
  const x=h.melange([3,8,15,6]),y=h.melange([9,21,4,12]);return construire(h,{texte:"Garde la plus petite note : quand faut-il remplacer mini ?",prog:(v,corps)=>[tableau("notes",v),cree("mini","notes[0]"),pour(4,[si(corps,[met("mini","notes[i]")])]),affiche("mini")],solution:["notes[i]","<","mini"],leurres:[">","i"],cas:[x,y],attendu:v=>Math.min(...v),faux:"On remplace mini quand la case lue est encore plus petite que lui."});
 }},
 tantque:{lecon:"tant-que",nom:"Prévoir un while",creer(h,p){
  const k=h.entre(3,6),d=h.entre(1,4),but=d+k*h.entre(2,3)+h.un([0,1]);let x=d,t=0;const pas=[];while(x<but){pas.push(`${x} < ${but} est vrai : on passe à ${x+k}`);x+=k;t++;}pas.push(`${x} < ${but} est faux : on sort`);
  if(p===1)return prevoir(h,p,{prog:[cree("argent",d),tantQue(`argent < ${but}`,[met("argent",`argent + ${k}`)]),affiche("argent")],bonne:x,pieges:[[x-k,"À cette valeur, la condition est encore vraie : il reste un tour."],[but,"La boucle s’arrête quand la condition est fausse. La valeur peut dépasser la limite."],[x+k,"La condition était déjà fausse : pas de tour en plus."]],pas});
  if(p===2)return prevoir(h,p,{texte:"On compte les tours.",prog:[cree("argent",d),cree("tours",0),tantQue(`argent < ${but}`,[met("argent",`argent + ${k}`),met("tours","tours + 1")]),affiche("tours")],bonne:t,pieges:[[x,"On affiche tours, pas argent."],[t+1,"Le dernier test est faux : il ne compte pas comme un tour."],[t-1,"Il manque un tour. Compte chaque fois que la condition est vraie."]],pas});
  const n=h.entre(3,5),q=h.entre(2,4);return prevoir(h,p,{texte:"Deux valeurs changent à chaque tour.",prog:[cree("n",n),cree("total",0),tantQue("n > 0",[met("total",`total + ${q}`),met("n","n - 1")]),affiche("total + n")],bonne:n*q,pieges:[[n*q+n,"À la fin, n vaut 0 : il a diminué à chaque tour."],[q,"La boucle tourne tant que n est plus grand que 0, pas une seule fois."],[(n+1)*q,"Quand n vaut 0, la condition est fausse : pas de tour en plus."],[n*q+1,"La boucle s’arrête quand n vaut 0, pas 1."]],pas:[...Array.from({length:n},(_,i)=>`n = ${n-i} : total = ${(i+1)*q}`),"n = 0 : on sort"]});
 }},
 "ecrire-tantque":{lecon:"tant-que",nom:"Écrire un while",creer(h,p){
  const [a,b]=h.differents(2,1,5),[g,k]=h.differents(2,3,7),but=h.entre(16,30),fin=(d,q)=>{while(d<but)d+=q;return d;};
  if(p===1)return construire(h,{texte:"Chaque semaine, ajoute le gain à argent.",prog:([d,q],corps)=>[cree("argent",d),cree("gain",q),tantQue(`argent < ${but}`,[brut(corps)]),affiche("argent")],solution:["argent","=","argent","+","gain"],leurres:["-"],cas:[[a,g],[b,k]],attendu:([d,q])=>fin(d,q),faux:"argent doit se rapprocher de la limite à chaque tour, sinon la boucle ne s’arrête jamais."});
  if(p===2)return construire(h,{texte:"Continue tant que argent n’a pas atteint but.",prog:([d,q],corps)=>[cree("argent",d),cree("but",but),tantQue(corps,[met("argent",`argent + ${q}`)]),affiche("argent")],solution:["argent","<","but"],leurres:[">","="],cas:[[a,g],[b,k]],attendu:([d,q])=>fin(d,q),faux:"La condition dit quand continuer, pas quand s’arrêter : on continue quand argent est encore plus petit que but."});
  return construire(h,{texte:"Compte à rebours : fais avancer la boucle vers sa fin.",prog:([n],corps)=>[cree("n",n),cree("total",0),tantQue("n > 0",[met("total","total + n"),brut(corps)]),affiche("total")],solution:["n","=","n","-","1"],leurres:["+","total"],cas:[[a+2],[b+8]],attendu:([n])=>n*(n+1)/2,faux:"La boucle s’arrête quand n n’est plus au-dessus de 0. À chaque tour, n doit donc diminuer."});
 }},
 fonction:{lecon:"fonctions",nom:"Suivre un appel de fonction",creer(h,p){
  const [k,b]=h.differents(2,2,6),x=h.entre(7,12);
  if(p===1)return prevoir(h,p,{prog:[fonction("calcul",["n"],`n * ${k}`),affiche(`calcul(${x}) + ${b}`)],bonne:x*k+b,pieges:[[x*k,`Il reste à ajouter ${b} au résultat de l’appel.`],[(x+b)*k,`${b} est ajouté après l’appel. La fonction reçoit seulement ${x}.`],[x+b,"La fonction multiplie d’abord."]],pas:[`calcul(${x}) : n reçoit ${x}`,`${x} * ${k} = ${x*k}, renvoyé`,`${x*k} + ${b} = ${x*k+b}`]});
  if(p===2)return prevoir(h,p,{texte:"L’ordre des valeurs compte.",prog:[fonction("ecart",["a","b"],"a - b"),cree("a",b),affiche(`ecart(${x+5}, a)`)],bonne:x+5-b,pieges:[[b-x-5,`La première valeur donnée va dans le premier paramètre : ${x+5}.`],[0,`Dans la fonction, a vaut la première valeur reçue : ${x+5}.`],[x+5+b,"La fonction soustrait."]],pas:[`premier paramètre : ${x+5}`,`deuxième paramètre : ${b}`,`${x+5} - ${b} = ${x+5-b}`]});
  const y=h.entre(3,6);return prevoir(h,p,{texte:"Commence par l’appel le plus à l’intérieur.",prog:[fonction("suite",["n"],`n * 2 + ${b}`),affiche(`suite(suite(${y}))`)],bonne:(y*2+b)*2+b,pieges:[[y*2+b,"C’est le résultat du premier appel. Il est redonné à la fonction."],[(y*2+b)*2,`Le deuxième appel ajoute aussi ${b}.`],[y*4+b,`Le premier appel ajoute déjà ${b}, qui est ensuite doublé.`]],pas:[`suite(${y}) = ${y*2+b}`,`suite(${y*2+b}) = ${(y*2+b)*2+b}`]});
 }},
 "ecrire-fonction":{lecon:"fonctions",nom:"Écrire le cœur d’une fonction",creer(h,p){
  const [a,b,c,d]=h.differents(4,2,12),def=(params,corps)=>({t:"fonction",n:"calcul",p:params,corps:[brut(corps)]});
  const autre=h.un([0,1,2]);
  if(p===1&&autre===1)return construire(h,{texte:"La fonction doit renvoyer n multiplié par lui-même.",prog:([v],corps)=>[def(["n"],corps),affiche(`calcul(${v})`)],solution:["return","n","*","n"],leurres:["+","2"],cas:[[a+2],[b+13]],attendu:([v])=>v*v,faux:"Multiplié par lui-même : n apparaît deux fois, et return donne le résultat."});
  if(p===1&&autre===2)return construire(h,{texte:"La fonction ajoute les frais au prix et renvoie le tout.",prog:([u,v],corps)=>[def(["prix","frais"],corps),affiche(`calcul(${u}, ${v})`)],solution:["return","prix","+","frais"],leurres:["*","="],cas:[[a+20,b],[c+40,d]],attendu:([u,v])=>u+v,faux:"Une fonction donne son résultat avec return, suivi du calcul."});
  if(p===1)return construire(h,{texte:"La fonction doit renvoyer le double de n.",prog:([v],corps)=>[def(["n"],corps),affiche(`calcul(${v})`)],solution:["return","n","*","2"],leurres:["+","="],cas:[[a+2],[b+13]],attendu:([v])=>v*2,faux:"Une fonction donne son résultat avec return, suivi du calcul."});
  if(p===2)return construire(h,{texte:"La fonction reçoit un total et un prix. Elle renvoie ce qui reste.",prog:([u,v],corps)=>[def(["total","prix"],corps),affiche(`calcul(${u}, ${v})`)],solution:["return","total","-","prix"],leurres:["+","="],cas:[[a+20,b],[c+20,d]],attendu:([u,v])=>u-v,faux:"On renvoie le total moins le prix. L’ordre compte dans une soustraction."});
  return construire(h,{texte:"doubler existe déjà. Renvoie le double de n, plus 1.",prog:([v],corps)=>[fonction("doubler",["x"],"x * 2"),def(["n"],corps),affiche(`calcul(${v})`)],solution:["return","doubler(n)","+","1"],leurres:["n","doubler"],cas:[[a+1],[b+14]],attendu:([v])=>v*2+1,faux:"doubler(n) est remplacé par sa valeur. Il reste à ajouter 1, puis à renvoyer le tout."});
 }},
 pile:{lecon:"pile",nom:"Suivre la pile d’appels",creer(h,p){
  const k=h.entre(1,4),x=h.entre(2,6);
  if(p===1){const recu=x*2+k;return prevoir(h,p,{texte:"Chaque fonction a sa propre boîte n.",prog:[fonction("plus",["n"],`n + ${k}`),{t:"fonction",n:"calcul",p:["n"],corps:[cree("r","plus(n * 2)"),brut("return r + n")]},affiche(`calcul(${x})`)],bonne:recu+x,pieges:[[recu,"C’est ce que plus renvoie. calcul ajoute encore son propre n."],[recu+x*2,`Le n de calcul vaut toujours ${x}. Le ${x*2} était dans la boîte de plus.`],[x*2+k+k,"L’appel à plus n’a lieu qu’une fois."]],pas:[`calcul(${x}) : sa boîte n vaut ${x}`,`plus(${x*2}) : sa boîte n vaut ${x*2}, elle renvoie ${recu}`,`retour dans calcul : ${recu} + ${x} = ${recu+x}`]});}
  const recursive=(arret,suite)=>({t:"fonction",n:"f",p:["n"],corps:[si("n < 1",[brut("return "+arret)]),brut("return "+suite)]});
  if(p===2){const n=h.entre(2,4),s=n*(n+1)/2;return prevoir(h,p,{texte:"La fonction s’appelle elle-même. Pense à l’appel qui l’arrête.",prog:[recursive(k,"n + f(n - 1)"),affiche(`f(${n})`)],bonne:s+k,pieges:[[s,`Le dernier appel, f(0), renvoie ${k}.`],[n+k,"f(n - 1) rappelle la fonction : il y a encore des appels en dessous."]],pas:[`f(0) = ${k}`,...Array.from({length:n},(_,i)=>`f(${i+1}) = ${i+1} + ${i*(i+1)/2+k} = ${(i+1)*(i+2)/2+k}`)]});}
  const n=h.entre(2,3),m=h.entre(2,3),d=h.entre(1,3);return prevoir(h,p,{texte:"Descends jusqu’à l’arrêt, puis remonte.",prog:[recursive(d,`f(n - 1) * ${m}`),affiche(`f(${n})`)],bonne:d*m**n,pieges:[[m**n,`Le dernier appel renvoie ${d}, pas 1.`],[n*m,"La multiplication se répète à chaque retour."]],pas:[`f(0) = ${d}`,...Array.from({length:n},(_,i)=>`f(${i+1}) = ${d*m**i} * ${m} = ${d*m**(i+1)}`)]});
 }},
 "ecrire-recursive":{lecon:"pile",nom:"Écrire une fonction récursive",creer(h,p){
  const [a,b]=h.differents(2,2,5),k=h.entre(2,4),def=(limite,arret)=>corps=>({t:"fonction",n:"f",p:["n"],corps:[si("n < "+limite,[brut("return "+arret)]),brut(corps)]}),prog=d=>([v],corps)=>[d(corps),affiche(`f(${v})`)];
  if(p===1&&h.un([true,false]))return construire(h,{texte:`Une tour de n étages. Chaque étage ajoute ${k} au total de la tour plus petite.`,prog:prog(def(1,"0")),solution:["return",String(k),"+","f(n - 1)"],leurres:["f(n)","*"],cas:[[a],[b]],attendu:([v])=>v*k,faux:"La tour plus petite, c’est f(n - 1). Avec f(n), la fonction se rappellerait sans fin."});
  if(p===1)return construire(h,{texte:"La fonction additionne n, puis n - 1, et ainsi de suite jusqu’à 1.",prog:prog(def(1,"0")),solution:["return","n","+","f(n - 1)"],leurres:["f(n)","*"],cas:[[a],[b]],attendu:([v])=>v*(v+1)/2,faux:"Ajoute n au résultat du problème plus petit : f(n - 1). Avec f(n), la fonction se rappellerait sans fin."});
  if(p===2)return construire(h,{texte:"La fonction multiplie n par n - 1, et ainsi de suite jusqu’à 1.",prog:prog(def(1,"1")),solution:["return","n","*","f(n - 1)"],leurres:["f(n)","+"],cas:[[a+1],[b+1]],attendu:([v])=>{let r=1;for(let i=2;i<=v;i++)r*=i;return r;},faux:"Multiplie n par le résultat du problème plus petit : f(n - 1)."});
  return construire(h,{texte:"Chaque valeur est la somme des deux précédentes : f(n - 1) et f(n - 2).",prog:prog(def(2,"n")),solution:["return","f(n - 1)","+","f(n - 2)"],leurres:["n","-"],cas:[[a+3],[b+3]],attendu:([v])=>{let x=0,y=1;for(let i=0;i<v;i++)[x,y]=[y,x+y];return x;},faux:"Il faut deux appels, un pour chaque valeur précédente, et leur somme."});
 }},
 pointeur:{lecon:"pointeurs",nom:"Suivre un pointeur",creer(h,p){
  const [a,b,c]=h.differents(3,1,9),k=h.entre(1,4),lire=x=>({...x,langue:"c"});
  if(p===1){const sorte=h.entre(0,2),debut=[`int t[2] = {${a}, ${b}};`,"int *p = t;"];
   if(sorte===0)return lire(prevoirC(h,p,{lignes:[...debut,`*p = ${c};`,voirC("t[0]")],bonne:c,pieges:[[a,"*p est la case t[0]. Écrire dans *p change donc t[0]."],[b,"p vise la première case, t[0]."]],pas:["p vise t[0]",`*p = ${c} range ${c} dans t[0]`]}));
   if(sorte===1)return lire(prevoirC(h,p,{lignes:[...debut,"int *q = p;",`*q = ${c};`,voirC("*p")],bonne:c,pieges:[[a,"q et p visent la même case : ce que q écrit, p le relit."],[b,"p et q visent la première case, t[0]."]],pas:["q reçoit la même flèche que p",`*q = ${c} change t[0]`,`*p relit t[0] : ${c}`]}));
   return lire(prevoirC(h,p,{lignes:[...debut,"int x = *p;",`x = ${c};`,voirC("t[0]")],bonne:a,pieges:[[c,"x a reçu une copie. Changer x ne change pas la case."],[b,"t[0] est la première case."]],pas:[`x reçoit une copie de t[0] : ${a}`,`x devient ${c}, t[0] reste ${a}`]}));}
  if(p===2)return lire(prevoirC(h,p,{lignes:[`int t[2] = {${a}, ${b}};`,"int *p = t;",`p[1] = p[0] + ${k};`,voirC("t[1]")],bonne:a+k,pieges:[[b,"p[1] est la case t[1] : elle vient de changer."],[b+k,"On lit p[0], la première case."],[a,`Il reste à ajouter ${k}.`]],pas:[`p[0] est t[0] : ${a}`,`${a} + ${k} = ${a+k}, rangé dans t[1]`]}));
  return lire(prevoirC(h,p,{fonctions:["void f(int *v) {",`  *v = *v + ${k};`,"}"],lignes:[`int t[1] = {${a}};`,"f(t);","f(t);",voirC("t[0]")],bonne:a+2*k,pieges:[[a,"f reçoit l’adresse de t : elle change la vraie case."],[a+k,"f est appelée deux fois."]],pas:[`premier appel : ${a} + ${k} = ${a+k}`,`deuxième appel : ${a+k} + ${k} = ${a+2*k}`]}));
 }},
 "ecrire-pointeur":{lecon:"pointeurs",nom:"Écrire à travers un pointeur",creer(h,p){
  const [a,b,c,d]=h.differents(4,2,12);
  if(p===1&&h.un([true,false]))return construireC(h,{texte:"Range v dans la case que p vise.",avant:([x])=>["int t[1] = {0};","int *p = t;",`int v = ${x};`],apres:[voirC("t[0]")],solution:["*p","=","v"],leurres:["p","*v"],cas:[[a],[b]],attendu:([x])=>x,faux:"La case visée s’écrit *p. Sans étoile, on remplace la flèche."});
  if(p===1)return construireC(h,{texte:"Double la case que p vise.",avant:([x])=>[`int t[1] = {${x}};`,"int *p = t;"],apres:[voirC("t[0]")],solution:["*p","=","*p","*","2"],leurres:["p","+"],cas:[[a+2],[b+2]],attendu:([x])=>x*2,faux:"On lit la case avec *p, on multiplie par 2, puis on range dans *p."});
  if(p===2)return construireC(h,{texte:"La fonction copie la case visée par a dans la case visée par b.",fonction:["void f(int *a, int *b) {","}"],avant:([x])=>[`int x[1] = {${x}};`,"int y[1] = {0};","f(x, y);"],apres:[voirC("y[0]")],solution:["*b","=","*a"],leurres:["a","b"],cas:[[a],[b]],attendu:([x])=>x,faux:"La case qui reçoit est à gauche. Il faut une étoile de chaque côté."});
  return construireC(h,{texte:"La fonction range dans la première case la somme des deux premières.",fonction:["void f(int *p) {","}"],avant:([x,y])=>[`int t[2] = {${x}, ${y}};`,"f(t);"],apres:[voirC("t[0]")],solution:["p[0]","=","p[0]","+","p[1]"],leurres:["p","-"],cas:[[a,b],[c+12,d]],attendu:([x,y])=>x+y,faux:"p[0] est la première case, p[1] la deuxième. On range la somme dans p[0]."});
 }},
 filtrer:{lecon:"sql",nom:"Filtrer des lignes",creer(h,p){
  const lignes=inventaire(h),tri=[...lignes].sort((a,b)=>a[1]-b[1]),lim=tri[2][1],signe=p===1?h.un(["<",">"]):p===2?h.un(["<=",">="]):"=",borne=p===3?tri[h.entre(0,4)][1]:lim;
  const vrai=([,q])=>({"<":q<borne,">":q>borne,"<=":q<=borne,">=":q>=borne,"=":q===borne})[signe];
  return {type:"lignes",langue:"sql",titre:"Quelles lignes sont gardées ?",texte:"Touche les lignes que la requête garde.",code:()=>["SELECT nom","FROM stock",`WHERE quantite ${signe} ${borne};`].map(t=>L("",t)),lignes,vrai,juste:"Tu as testé chaque ligne, comme le fait la base de données.",faux:signe==="="?`Le signe = garde seulement les quantités égales à ${borne}.`:`Teste chaque ligne : quantité ${signe} ${borne}. La ligne à ${borne} est ${signe.includes("=")?"gardée, à cause du signe =":"écartée"}.`};
 }},
 trier:{lecon:"sql",nom:"Trier et limiter",creer(h,p){
  const lignes=inventaire(h),tri=[...lignes].sort((a,b)=>a[1]-b[1]),desc=p===1?false:p===2||h.un([true,false]),lim=tri[desc?3:1][1],garde=p===3?tri.filter(([,q])=>desc?q<lim:q>lim):tri,bonne=desc?garde.at(-1):garde[0],inverse=desc?garde[0]:garde.at(-1),sansFiltre=desc?tri.at(-1):tri[0];
  const autres=[[inverse[0],desc?"DESC commence par la plus grande quantité.":"Sans DESC, on commence par la plus petite quantité."]];if(p===3)autres.push([sansFiltre[0],"WHERE écarte cette ligne avant le tri."]);
  for(const l of [lignes[0],...tri])if(autres.length<3&&l[0]!==bonne[0]&&!autres.some(a=>a[0]===l[0]))autres.push([l[0],"Le résultat est trié avant d’être coupé : LIMIT 1 garde la première ligne après le tri."]);
  return {...choisir(h,{langue:"sql",titre:"Quel nom sort ?",table:lignes,code:["SELECT nom","FROM stock",...(p===3?[`WHERE quantite ${desc?"<":">"} ${lim}`]:[]),"ORDER BY quantite"+(desc?" DESC":""),"LIMIT 1;"],bonne:bonne[0],autres,pas:[...(p===3?[`le filtre garde ${garde.length} lignes`]:[]),`en tête après le tri : ${bonne[0]} (${bonne[1]})`]}),lignes};
 }},
 "ecrire-sql":{lecon:"sql",nom:"Écrire une requête",creer(h,p){
  const A=inventaire(h),B=inventaire(h),lim=h.entre(6,12);A[0][1]=lim;B[1][1]=lim;const sql=(texte,solution,leurres,attendu,faux)=>({type:"construire",langue:"sql",nu:true,titre:"Assemble la requête",texte,table:A,cas:[A,B],libelle:v=>v===A?"Ce stock":"Un autre stock",attendu:v=>formaterTable({values:attendu(v)}),assemble:(l,v,corps)=>preparer(v)+corps+";",solution,jetons:h.melange([...solution,...leurres]),faux,juste:"La requête répond juste sur deux stocks différents."});
  if(p===1&&h.un([true,false]))return sql("Affiche le nom et la quantité de tous les produits.",["SELECT","nom",",","quantite","FROM","stock"],["WHERE"],v=>v,"Deux colonnes se séparent par une virgule. Vient ensuite FROM, avec la table.");
  if(p===1)return sql("Affiche le nom de tous les produits.",["SELECT","nom","FROM","stock"],["WHERE","quantite"],v=>v.map(l=>[l[0]]),"On dit d’abord quoi montrer, avec SELECT, puis où le chercher, avec FROM.");
  A[1][1]=lim-1;A[2][1]=lim+1;B[0][1]=lim-2;B[2][1]=lim+3;
  if(p===2)return sql(`Affiche le nom des produits à moins de ${lim}.`,["SELECT","nom","FROM","stock","WHERE",`quantite < ${lim}`],[`quantite <= ${lim}`,"ORDER BY"],v=>v.filter(l=>l[1]<lim).map(l=>[l[0]]),"WHERE vient après la table. « Moins de » n’accepte pas la limite.");
  for(const S of [A,B]){const q=h.differents(5,0,20);S.forEach((l,i)=>{l[1]=q[i];});}
  return sql("Affiche le nom du produit le plus nombreux.",["SELECT","nom","FROM","stock","ORDER BY","quantite","DESC","LIMIT 1"],["WHERE"],v=>[[[...v].sort((a,b)=>b[1]-a[1])[0][0]]],"Le plus nombreux doit arriver en premier : on trie en descendant, puis on garde une ligne.");
 }},
 balise:{lecon:"web",nom:"Choisir la bonne balise",creer(h,p){
  const B=[["h1","le titre principal de la page","Menu du jour"],["p","un paragraphe de texte","Ouvert tous les jours."],["button","un bouton à toucher","Réserver"],["li","un élément d’une liste","Thé"]];
  const role=Object.fromEntries(B.map(([t,r])=>[t,r])),[tag,quoi,mot]=h.un(B);
  if(p===1)return {...choisir(h,{langue:"web",titre:"Quelle ligne écrire ?",texte:`Tu veux ${quoi}.`,bonne:`<${tag}>${mot}</${tag}>`,autres:B.filter(x=>x[0]!==tag).map(x=>[`<${x[0]}>${mot}</${x[0]}>`,`<${x[0]}> sert pour ${role[x[0]]}.`])}),balise:tag};
  if(p===2)return {...choisir(h,{langue:"web",titre:"Quelle ligne est bien écrite ?",texte:`Tu veux ${quoi}.`,bonne:`<${tag}>${mot}</${tag}>`,autres:[[`<${tag}>${mot}<${tag}>`,"La balise de fin a besoin d’une barre : </…>."],[`</${tag}>${mot}<${tag}>`,"L’ouverture et la fermeture sont inversées."],[`<${tag}>${mot}`,"Il manque la balise de fin."]]}),balise:tag};
  const [a,b]=h.melange(["Thé","Café","Jus","Eau"]);return choisir(h,{langue:"web",titre:`Où se trouve « ${b} » dans la page ?`,code:h.un([true,false])?["<ul>",`  <li>${a}</li>`,`  <li>${b}</li>`,"</ul>"]:["<ul>",`  <li>${a}</li>`,"</ul>",`<p>${b}</p>`],bonne:"",autres:[]});
 }},
 selecteur:{lecon:"web",nom:"Viser avec le CSS",creer(h,p){
  const [a,b,c]=h.melange(["Thé","Café","Jus","Tarte","Soupe"]),cl=h.un(["prix","promo","note"]),regle=s=>["<style>",`  ${s} { color: green; }`,"</style>"];
  const cas=p===1?{sel:"."+cl,html:[`<p>${a}</p>`,`<p class="${cl}">${b}</p>`],bon:b,pieges:[[a,`Ce paragraphe n’a pas la classe ${cl}.`],["Les deux",`Le point vise une classe : seul l’élément qui porte class="${cl}" change.`],["Aucun",`Un élément porte bien la classe ${cl}.`]]}
   :p===2?{sel:"p",html:[`<h1>${a}</h1>`,`<p class="${cl}">${b}</p>`],bon:b,pieges:[[a,"C’est un h1, et la règle vise les p."],["Les deux","La règle vise les p. Le titre est un h1."],["Aucun","Le deuxième élément est bien un p. Avoir une classe n’y change rien."]]}
   :{sel:cl,html:[`<p>${a}</p>`,`<p class="${cl}">${b}</p>`],bon:"Aucun",pieges:[[b,`Pour viser une classe, il faut un point : .${cl}. Sans point, on cherche une balise <${cl}>, qui n’existe pas.`],[a,"Rien ne vise ce paragraphe."],["Les deux",`Sans point, ${cl} désigne une balise. Il n’y en a pas dans la page.`]]};
  return {...choisir(h,{langue:"web",titre:"Quel texte devient vert ?",code:[...regle(cas.sel),...cas.html],bonne:cas.bon,autres:cas.pieges}),page:[...regle(cas.sel),...cas.html].join("\n"),mots:[a,b,c]};
 }},
 lettre:{lecon:"texte",nom:"Lire une lettre",creer(h,p){
  if(p===3){const [m,l]=h.un([["banane","a"],["ananas","a"],["tomate","t"],["serrure","r"],["elephant","e"],["cerise","e"],["patate","a"],["pomme","m"]]),n=[...m].filter(x=>x===l).length;return prevoir(h,p,{texte:"Une question posée à chaque lettre.",prog:[mot("mot",m),cree("nombre",0),pour(m.length,[si(egal("mot[i]",l),[met("nombre","nombre + 1")])]),affiche("nombre")],bonne:n,pieges:[[m.length,`Seules les lettres ${l} sont comptées, pas toutes les lettres.`],[m.indexOf(l),`C’est le numéro de la première case qui contient ${l}. On compte combien il y en a.`]],pas:[...m].map((x,i)=>`case ${i} : ${x}, ${x===l?"oui, on ajoute 1":"non"}`)});}
  const m=h.un(["tigre","lapin","cheval","piano","rouge","jardin","monde","fleur"]),q=m.length,lettres=(prog,bonne,autres,pas,texte)=>({...choisir(h,{titre:"Quelle lettre s’affiche ?",texte,bonne,autres,pas}),code:lang=>rendreProgramme(prog,lang)}),voir=x=>({...affiche(x),f:"%c"});
  if(p===1){const k=h.entre(1,q-2);return lettres([mot("mot",m),voir(`mot[${k}]`)],m[k],[[m[k-1],"La première lettre porte le numéro 0, pas 1."],[m[k+1],"Tu es allé une case trop loin. On compte 0, 1, 2…"],[String(k),`${k} est le numéro de la case. On affiche la lettre qu’elle contient.`]],[...m.slice(0,k+1)].map((x,i)=>`case ${i} : ${x}`));}
  const d=h.entre(1,2);return lettres([mot("mot",m),longueur("n","mot"),voir(`mot[n - ${d}]`)],m[q-d],[d===1?[m[q-2],`n vaut ${q}, et la case ${q-1} est la dernière. Tu t’es arrêté une case trop tôt.`]:[m[q-1],"La dernière lettre est dans la case n - 1. Ici, on lit celle d’avant."],[m[0],"On part de la longueur, donc de la fin du mot."],[String(q-d),"C’est le numéro de la case, pas la lettre."]],[`n vaut ${q}`,`n - ${d} vaut ${q-d}`,`la case ${q-d} contient ${m[q-d]}`],"n contient le nombre de lettres.");
 }},
 "ecrire-texte":{lecon:"texte",nom:"Calculer dans un texte",creer(h,p){
  const [a,b]=h.melange(["tigre","lapin","cheval","jardin","ours"]).slice(0,2);
  if(p===1&&h.un([true,false]))return construire(h,{texte:"total doit contenir le nombre de lettres des deux mots réunis.",prog:([x,y],corps)=>[mot("mot",x),mot("autre",y),longueur("a","mot"),longueur("b","autre"),cree("total",0),brut(corps),affiche("total")],solution:["total","=","a","+","b"],leurres:["mot","*"],cas:[["chat","tigre"],["ours","cheval"]],attendu:([x,y])=>x.length+y.length,faux:"a et b contiennent déjà les deux longueurs. Il reste à les additionner dans total."});
  if(p===1)return construire(h,{texte:"rang doit contenir le numéro de la dernière lettre. n est la longueur.",prog:([x],corps)=>[mot("mot",x),longueur("n","mot"),cree("rang",0),brut(corps),{...affiche("mot[rang]"),f:"%c"}],solution:["rang","=","n","-","1"],leurres:["+","mot"],cas:[[a],[b]],attendu:([x])=>x.at(-1),faux:"Les cases commencent à 0. Avec n lettres, la dernière case porte donc le numéro juste avant n."});
  if(p===2)return construire(h,{texte:"Compte les lettres a : augmente nombre de 1.",prog:([x],corps)=>[mot("mot",x),longueur("n","mot"),cree("nombre",0),pour("n",[si(egal("mot[i]","a"),[brut(corps)])]),affiche("nombre")],solution:["nombre","=","nombre","+","1"],leurres:["mot[i]","i"],cas:[["banane"],["ananas"]],attendu:([x])=>[...x].filter(l=>l==="a").length,faux:"Pour compter, on ajoute 1 à l’ancien nombre. La lettre a déjà servi dans la condition."});
  return construire(h,{texte:"Affiche le mot à l’envers : quelle case lire au tour i ?",prog:([x],corps)=>[mot("mot",x),longueur("n","mot"),cree("rang",0),pour("n",[brut(corps),{...affiche("mot[rang]"),f:"%c"}])],solution:["rang","=","n","-","1","-","i"],leurres:["+","mot[i]"],cas:[[a],[b]],attendu:([x])=>[...x].reverse().join("\n"),faux:"Au premier tour, i vaut 0 et il faut la dernière case, n - 1. À chaque tour, on recule d’une case de plus."});
 }},
 "suivre-liste":{lecon:"listes",nom:"Suivre une liste",creer(h,p){
  const [a,b,c,x,y]=h.differents(5,5,40);
  if(p===1&&h.un([true,false])){const plus=h.un([true,false]);return prevoir(h,p,{texte:"On affiche le nombre de cases.",prog:[liste("panier",[a,b,c]),plus?ajoute("panier",x):retire("panier"),affiche(taille("panier"))],bonne:plus?4:2,pieges:[[3,plus?"La liste a gagné une case.":"La liste a perdu une case."],[plus?x:c,"C’est une valeur. On affiche combien il y a de cases."],[plus?2:4,plus?"On ajoute une case, on n’en retire pas.":"On retire une case, on n’en ajoute pas."]],pas:["au départ : 3 cases",plus?`on ajoute ${x} : 4 cases`:`on retire ${c} : 2 cases`]});}
  if(p===1)return prevoir(h,p,{prog:[liste("panier",[a,b]),ajoute("panier",x),ajoute("panier",y),affiche("panier[2]")],bonne:x,pieges:[[y,`${y} est ajouté en dernier : il prend la case 3.`],[b,`${b} est dans la case 1. On compte à partir de 0.`],[2,"2 est le numéro de la case, pas ce qu’elle contient."]],pas:[`cases 0 et 1 : ${a} et ${b}`,`${x} prend la case 2`,`${y} prend la case 3`]});
  if(p===2)return prevoir(h,p,{prog:[liste("panier",[a,b,c]),retire("panier"),ajoute("panier",x),met("panier[0]",y),affiche("panier[0] + panier[2]")],bonne:x+y,pieges:[[a+x,"La case 0 a été remplacée."],[c+y,"La dernière valeur a été retirée, puis une autre a pris sa place."]],pas:[`on retire ${c}`,`${x} prend la case 2`,`la case 0 reçoit ${y}`,`${y} + ${x} = ${x+y}`]});
  const k=h.entre(2,6),d=h.entre(1,9);return prevoir(h,p,{texte:"Chaque nouvelle valeur part de la précédente.",prog:[liste("suite",[d]),pour(3,[ajoute("suite",`suite[i] + ${k}`)]),affiche("suite[3]")],bonne:d+3*k,pieges:[[d+2*k,"Il reste un tour : i vaut 0, 1, puis 2."],[d+k,"La valeur ajoutée part de la dernière, pas toujours de la première."],[3,"C’est le numéro de la case."]],pas:[`case 0 : ${d}`,...[1,2,3].map(i=>`case ${i} : ${d+(i-1)*k} + ${k} = ${d+i*k}`)]});
 }},
 "ecrire-liste":{lecon:"listes",nom:"Modifier une liste",creer(h,p){
  const [a,b,c,d,e,f]=h.differents(6,2,30),k=h.entre(2,9);
  if(p===1&&h.un([true,false]))return construire(h,{texte:"Remplace la première valeur du tableau par nouveau.",prog:([x,y,z],corps)=>[tableau("scores",[x,y]),cree("nouveau",z),brut(corps),affiche("scores[0]")],solution:["scores[0]","=","nouveau"],leurres:["scores[1]","0"],cas:[[a,b,c],[d,e,f]],attendu:([,,z])=>z,faux:"La case à remplir est à gauche du =. La première case porte le numéro 0."});
  if(p===1)return construire(h,{texte:"Ajoute le bonus à la dernière des 3 notes.",prog:([x,y,z,q],corps)=>[tableau("notes",[x,y,z]),cree("bonus",q),brut(corps),affiche("notes[2]")],solution:["notes[2]","=","notes[2]","+","bonus"],leurres:["notes[3]"],cas:[[a,b,c,k],[d,e,f,k+1]].map((v,i)=>i&&v[2]+v[3]===c+k?[v[0],v[1],v[2],v[3]+1]:v),attendu:([,,z,q])=>z+q,faux:"Avec 3 notes, les cases sont 0, 1 et 2. La nouvelle valeur est l’ancienne, plus le bonus."});
  if(p===2)return construire(h,{texte:"Ajoute le bonus à chaque note du tableau.",prog:([x,y,z,q],corps)=>[tableau("notes",[x,y,z]),cree("bonus",q),pour(3,[brut(corps)]),affiche("notes[0]"),affiche("notes[2]")],solution:["notes[i]","=","notes[i]","+","bonus"],leurres:["i","notes[0]"],cas:[[a,b,c,k],[d,e,f,k+1]],attendu:([x,,z,q])=>(x+q)+"\n"+(z+q),faux:"À chaque tour, i désigne une autre case. C’est donc notes[i] qui reçoit sa propre valeur, plus le bonus."});
  return construire(h,{texte:"Termine l’échange des deux cases, sans perdre de valeur.",prog:([x,y],corps)=>[tableau("cases",[x,y]),cree("garde","cases[0]"),met("cases[0]","cases[1]"),brut(corps),affiche("cases[0]"),affiche("cases[1]")],solution:["cases[1]","=","garde"],leurres:["cases[0]","1"],cas:[[a,b],[c,d]],attendu:([x,y])=>y+"\n"+x,faux:"L’ancienne valeur de la case 0 a été mise à l’abri dans garde. C’est elle qui doit aller dans la case 1."});
 }},
 objet:{lecon:"objets",nom:"Lire un objet",creer(h,p){
  const [prix,stock,k]=h.differents(3,3,12),lampe=objet("lampe",{prix:prix+10,stock});
  if(p===1){const change=h.un(["prix","stock"]),vu=h.un(["prix","stock"]),v={prix:prix+10,stock},bonne=v[vu]+(change===vu?k:0);return prevoir(h,p,{prog:[lampe,met("lampe."+change,`lampe.${change} + ${k}`),affiche("lampe."+vu)],bonne,pieges:[[v[vu]+(change===vu?0:k),change===vu?`Le champ ${vu} a changé avant l’affichage.`:`C’est le champ ${change} qui change. On affiche ${vu}.`],[v[vu==="prix"?"stock":"prix"],`On affiche le champ ${vu}, pas l’autre.`]],pas:[`prix vaut ${v.prix}, stock vaut ${stock}`,`${change} devient ${v[change]+k}`,`on affiche ${vu} : ${bonne}`]});}
  if(p===2){const autre=stock+k;return prevoir(h,p,{texte:"Deux fiches, un seul changement.",prog:[lampe,objet("tapis",{prix:prix+20,stock:autre}),met("lampe.stock","lampe.stock - 1"),affiche("lampe.stock + tapis.stock")],bonne:stock-1+autre,pieges:[[stock+autre,"Une lampe a été vendue avant le calcul."],[stock+autre-2,"Seul le stock de la lampe diminue. Le tapis est une autre fiche."]],pas:[`stock de la lampe : ${stock} - 1 = ${stock-1}`,`stock du tapis : ${autre}`,`${stock-1} + ${autre} = ${stock-1+autre}`]});}
  const l=[{prix,stock},{prix:k,stock:stock+1}],i=h.un([0,1]);return prevoir(h,p,{texte:"Choisis d’abord la fiche, puis le champ.",prog:[objets("produits",l),cree("i",i),affiche("produits[i].prix * produits[i].stock")],bonne:l[i].prix*l[i].stock,pieges:[[l[1-i].prix*l[1-i].stock,`i vaut ${i} : c’est l’autre fiche.`],[l[i].prix+l[i].stock,"On multiplie, on n’additionne pas."]],pas:[`i vaut ${i}`,`cette fiche : prix ${l[i].prix}, stock ${l[i].stock}`,`${l[i].prix} * ${l[i].stock} = ${l[i].prix*l[i].stock}`]});
 }},
 "ecrire-objet":{lecon:"objets",nom:"Modifier un objet",creer(h,p){
  const [a,b,c,d]=h.differents(4,2,9),produit=(x,y)=>objet("lampe",{prix:x,stock:y});
  if(p===1&&h.un([true,false]))return construire(h,{texte:"Retire du stock le nombre de lampes vendues.",prog:([x,y,z],corps)=>[produit(x,y),cree("vendues",z),brut(corps),affiche("lampe.stock")],solution:["lampe.stock","=","lampe.stock","-","vendues"],leurres:["+","lampe.prix"],cas:[[a,b+20,c],[b,a+40,d]],attendu:([,y,z])=>y-z,faux:"Le nouveau stock est l’ancien stock, moins les ventes. Le prix ne bouge pas."});
  if(p===1)return construire(h,{texte:"Le joueur gagne un bonus : ajoute-le à ses points.",prog:([x,y,z],corps)=>[objet("joueur",{points:x,vies:y}),cree("bonus",z),brut(corps),affiche("joueur.points")],solution:["joueur.points","=","joueur.points","+","bonus"],leurres:["joueur.vies","-"],cas:[[a,3,c],[b+20,2,d]],attendu:([x,,z])=>x+z,faux:"Les nouveaux points sont les anciens, plus le bonus. Les vies ne changent pas."});
  if(p===2)return construire(h,{texte:"total doit contenir la valeur du stock : le prix multiplié par la quantité.",prog:([x,y],corps)=>[produit(x,y),cree("total",0),brut(corps),affiche("total")],solution:["total","=","lampe.prix","*","lampe.stock"],leurres:["+","lampe"],cas:[[a,b+1],[c+20,d+1]],attendu:([x,y])=>x*y,faux:"lampe est la fiche entière. Pour calculer, il faut ses deux champs."});
  return construire(h,{texte:"À chaque tour, ajoute à total le stock de la fiche.",prog:([x,y,z],corps)=>[objets("produits",[{prix:z,stock:x},{prix:z,stock:y}]),cree("total",0),pour(2,[brut(corps)]),affiche("total")],solution:["total","=","total","+","produits[i].stock"],leurres:["i","produits.stock"],cas:[[a,b,c],[a+20,d,c]],attendu:([x,y])=>x+y,faux:"produits est la liste entière. Choisis la fiche numéro i, puis son champ stock."});
 }},
 ...competencesWeb
});
// Palier 3 des balises : la structure compte, pas l'ordre à l'écran.
{const creer=competences.balise.creer;competences.balise.creer=(h,p)=>{const q=creer(h,p);if(p<3)return q;const b=q.titre.match(/« (.+) »/)[1],dedans=q.code().at(-1).texte==="</ul>",bonne=dedans?"Dans la liste":"Après la liste",autre=dedans?"Après la liste":"Dans la liste";return {...q,...choisir(h,{langue:"web",titre:q.titre,code:q.code().map(l=>l.texte),bonne,autres:[[autre,dedans?`${b} est écrit avant </ul> : la liste n’est pas encore fermée.`:`${b} est écrit après </ul> : la liste est déjà fermée.`],["Dans le titre","Il n’y a pas de titre dans ce code."]]}),mot:b,dedans};};}

export const competencesDe=lecon=>Object.keys(competences).filter(id=>competences[id].lecon===lecon);
export function question(id,palier,graine){
 const h=hasard(graine);let q=competences[id].creer(h,palier);
 // Deux essais au même résultat accepteraient une réponse fixe : on retire.
 while(q.type==="construire"&&q.attendu(q.cas[0])===q.attendu(q.cas[1]))q=competences[id].creer(h,palier);
 return {...q,competence:id,palier,...(competences[id].langues?{langues:competences[id].langues}:{})};
}

/* ---------- Mémoire : une compétence revient de plus en plus tard ---------- */
const neuve=()=>({force:0,du:0,palier:1,serie:0,vu:0});
const entier=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export function lireEntrainement(stockage){
 let brut=null;try{brut=JSON.parse(stockage?.getItem(cleEntrainement)||"null");}catch{}
 const comp={};for(const id of Object.keys(competences)){const c=brut?.comp?.[id];if(c&&entier(c.force,0,5)&&entier(c.du,0,Number.MAX_SAFE_INTEGER)&&entier(c.palier,1,3)&&entier(c.serie,0,9)&&entier(c.vu,1,Number.MAX_SAFE_INTEGER))comp[id]={force:c.force,du:c.du,palier:c.palier,serie:c.serie,vu:c.vu};}
 return {comp,jours:Array.isArray(brut?.jours)?[...new Set(brut.jours.filter(j=>/^\d{4}-\d{2}-\d{2}$/.test(j)))].sort().slice(-60):[]};
}
export function ecrireEntrainement(stockage,etat){try{stockage.setItem(cleEntrainement,JSON.stringify(etat));return true;}catch{return false;}}
// Réviser en avance ne gonfle pas la force : seule une réussite à l'échéance la fait monter.
export function noterReponse(etat,id,juste,{premiere=true,maintenant=Date.now()}={}){
 const c={...(etat.comp[id]||neuve()),vu:maintenant};
 if(juste){c.serie=Math.min(9,c.serie+1);if(c.serie>=2&&c.palier<3){c.palier++;c.serie=0;}if(premiere&&maintenant>=c.du){c.force=Math.min(5,c.force+1);c.du=maintenant+intervalles[c.force]*JOUR;}}
 else{c.serie=0;c.palier=Math.max(1,c.palier-1);c.force=Math.max(0,c.force-1);c.du=maintenant;}
 etat.comp[id]=c;return c;
}
export const dateLocale=t=>{const d=new Date(t);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
export function marquerJour(etat,maintenant=Date.now()){const j=dateLocale(maintenant);if(!etat.jours.includes(j))etat.jours=[...etat.jours,j].sort().slice(-60);}
export function semaine(etat,maintenant=Date.now()){
 const d=new Date(maintenant),lundi=new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7);
 return ["L","M","M","J","V","S","D"].map((nom,i)=>{const j=dateLocale(new Date(lundi.getFullYear(),lundi.getMonth(),lundi.getDate()+i));return {nom,fait:etat.jours.includes(j),aujourdhui:j===dateLocale(maintenant)};});
}
export function forceLecon(etat,lecon){const ids=competencesDe(lecon);return Math.round(ids.reduce((s,id)=>s+(etat.comp[id]?.force||0),0)/ids.length);}
export const aRevoir=(etat,finies,maintenant=Date.now())=>finies.flatMap(competencesDe).filter(id=>(etat.comp[id]?.du||0)<=maintenant);
export function retour(c,maintenant=Date.now()){
 if(!c||c.du<=maintenant)return "À reprendre";const j=Math.round((c.du-maintenant)/JOUR);return j<=1?"Revient demain":"Revient dans "+j+" jours";
}

/* ---------- Séance : huit questions, notions mélangées, une variante après chaque erreur ---------- */
export function planifier(etat,{lecon=null,finies=[],maintenant=Date.now()}={}){
 const ordre=ids=>[...ids].sort((a,b)=>{const x=etat.comp[a]||neuve(),y=etat.comp[b]||neuve();return Number(y.du<=maintenant)-Number(x.du<=maintenant)||x.force-y.force||x.vu-y.vu;});
 const base=lecon?competencesDe(lecon):ordre((finies.length?finies:["premiers-pas"]).flatMap(competencesDe)).slice(0,4);
 const anciennes=lecon?ordre(aRevoir(etat,finies.filter(f=>f!==lecon),maintenant)).slice(0,2):[],plan=[];
 for(let i=0,k=0;i<LONGUEUR;i++)plan.push(i===3&&anciennes[0]?anciennes[0]:i===6&&anciennes[1]?anciennes[1]:base[k++%base.length]);
 return plan;
}
export function creerSeance({etat,lecon=null,finies=[],graine=Date.now(),maintenant=Date.now}){
 const file=planifier(etat,{lecon,finies,maintenant:maintenant()}).map(competence=>({competence,variante:false})),faites=[],resultats=[],vues=new Set(),consignes=new Set();let enchaine=0;
 return {
  file,resultats,get enchaine(){return enchaine;},
  question(i){
   if(!file[i])return null;
   if(!faites[i]){const {competence,variante}=file[i];let q;for(let k=0;k<12;k++){q=question(competence,etat.comp[competence]?.palier||1,graine+i*7919+k*104729);if(!["construire","assembler","page"].includes(q.type)||!consignes.has(q.texte))break;}consignes.add(q.texte);faites[i]={...q,id:"q"+i,variante};}
   return faites[i];
  },
  // Seule la première réponse compte. Une erreur ajoute une question neuve sur la même notion.
  noter(i,juste){
   if(resultats[i]!==undefined)return false;
   const {competence,variante}=file[i];resultats[i]=juste;noterReponse(etat,competence,juste,{premiere:!vues.has(competence),maintenant:maintenant()});vues.add(competence);
   enchaine=juste?enchaine+1:0;if(resultats.filter(x=>x!==undefined).length===5)marquerJour(etat,maintenant());
   if(juste||variante||file.length>=LONGUEUR+4)return false;
   file.push({competence,variante:true});return true;
  },
  bilan(){const base=file.map((f,i)=>({...f,juste:resultats[i]})).filter(f=>!f.variante);return {total:base.length,justes:base.filter(f=>f.juste===true).length,competences:[...vues]};}
 };
}
