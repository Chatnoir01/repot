// Mini-projets : un seul programme qui grandit d'étape en étape. Données et logique pures, sans DOM.
// Chaque étape réutilise le code déjà écrit par l'élève. Une étape passée est remplie par l'exemple.
import {L} from "./outils.mjs";
import {rendreProgramme,cree,tableau,affiche,pour,brut,liste,objet,objets,taille} from "./entrainement.mjs";
export const cleProjets="devlab-projets-v1";
const texte=x=>({t:"texte",x});

/* ---------- 1. La cagnotte (JS, Python ou C) ---------- */
const blocs={
 total:{js:"for (let i = 0; i < 4; i++) {\n  total = total + dons[i];\n}",python:"for i in range(4):\n    total = total + dons[i]",c:"  for (i = 0; i < 4; i++) {\n    total = total + dons[i];\n  }"},
 reste:{js:"if (total < objectif) {\n  reste = objectif - total;\n}",python:"if total < objectif:\n    reste = objectif - total",c:"  if (total < objectif) {\n    reste = objectif - total;\n  }"},
 record:{js:"for (let i = 0; i < 4; i++) {\n  if (dons[i] > record) {\n    record = dons[i];\n  }\n}",python:"for i in range(4):\n    if dons[i] > record:\n        record = dons[i]",c:"  for (i = 0; i < 4; i++) {\n    if (dons[i] > record) {\n      record = dons[i];\n    }\n  }"},
 gros:{js:"for (let i = 0; i < 4; i++) {\n  if (dons[i] >= 10) {\n    gros = gros + 1;\n  }\n}",python:"for i in range(4):\n    if dons[i] >= 10:\n        gros = gros + 1",c:"  for (i = 0; i < 4; i++) {\n    if (dons[i] >= 10) {\n      gros = gros + 1;\n    }\n  }"}
};
const ordreCagnotte=["total","reste","record","gros"],departs={total:0,reste:0,record:"dons[0]",gros:0};
const compteCagnotte=v=>{const dons=v.slice(0,4),total=dons.reduce((a,b)=>a+b,0);return {total,reste:Math.max(0,v[4]-total),record:Math.max(...dons),gros:dons.filter(d=>d>=10).length};};
const etiquettes={total:"Total :",reste:"Il manque :",record:"Plus gros don :",gros:"Dons de 10 ou plus :"};
function programmeCagnotte(lang,v,codes,jusque,sortie){
 const ids=ordreCagnotte.slice(0,ordreCagnotte.indexOf(jusque)+1),lignes=rendreProgramme([{t:"entier",n:"i"},tableau("dons",v.slice(0,4)),cree("objectif",v[4]),...ids.map(id=>cree(id,departs[id])),...ids.map(id=>texte(codes[id]??blocs[id][lang])),...sortie],lang);
 return lignes.map(l=>l.texte).join("\n");
}
const casCagnotte=[[12,5,28,3,60],[30,20,15,10,60],[10,20,15,15,60]];
function etapeCagnotte(id,titre,consigne,indice,ecart){
 return {id,type:"ecrire",titre,texte:consigne,cas:casCagnotte,attendu:v=>String(compteCagnotte(v)[id]),libelle:v=>"Dons "+v.slice(0,4).join(", ")+", objectif "+v[4],depart:{js:"",python:"",c:"  "},symboles:["(",")","[","]","{","}","=","+","-","<",">",";",":"],
  indice,solution:blocs[id],exemple:(codes,lang)=>blocs[id][lang],ecart,utiles:id==="reste"?["objectif","total","reste"]:["dons",id],selon:(codes,langue)=>({deja:ordreCagnotte.slice(0,ordreCagnotte.indexOf(id)).map(x=>codes[x]??blocs[x][langue]).join("\n"),assemble:(lang,v,corps)=>programmeCagnotte(lang,v,{...codes,[id]:corps},id,[affiche(id)])})};
}
const partout=t=>({js:t,python:t,c:t});
const cagnotte={
 titre:"Une cagnotte entre amis",resume:"Un vrai programme qui compte les dons et dit combien il manque.",apres:"boucles",duree:15,langues:["js","python","c"],
 scenes:[
  {id:"plan",type:"plan",titre:"Ton projet : une cagnotte",texte:"Quatre amis mettent de l’argent pour un cadeau. Ton programme va tout calculer. Tu l’écris morceau par morceau.",etapes:["Additionner les dons","Calculer ce qu’il manque","Trouver le plus gros don","Compter les dons de 10 ou plus","Lancer le tout avec tes chiffres"]},
  etapeCagnotte("total","Additionne les dons","Range dans total la somme des 4 dons.",{js:"La structure est for (let i = 0; i < 4; i++) { … }. Dans les accolades, ajoute dons[i] à total.",python:"La structure est for i in range(4): puis une ligne décalée de 4 espaces qui ajoute dons[i] à total.",c:"La structure est for (i = 0; i < 4; i++) { … }. Dans les accolades, ajoute dons[i] à total."},
   (v,n)=>n===v[3]?"Tu obtiens seulement le dernier don : total est remplacé à chaque tour au lieu d’être augmenté.":n===0?"total est resté à 0. La ligne qui ajoute est-elle dans la boucle ?":n===v[0]+v[1]+v[2]?"Il manque le dernier don : la boucle s’arrête un tour trop tôt.":null),
  etapeCagnotte("reste","Combien manque-t-il ?","Si total est plus petit que objectif, range dans reste ce qu’il manque. Sinon, reste garde 0.",partout("Une condition suffit : si total < objectif, alors reste reçoit objectif - total."),
   (v,n)=>n<0?"Le résultat est négatif. Soit la soustraction est à l’envers, soit elle se fait même quand l’objectif est atteint.":n===0?"reste est resté à 0 alors qu’il manque de l’argent. Vérifie le sens de la comparaison.":null),
  etapeCagnotte("record","Qui a donné le plus ?","Range dans record le plus gros des 4 dons. record contient déjà le premier.",partout("Parcours les dons avec une boucle. Dedans, une condition : si dons[i] est plus grand que record, il le remplace."),
   (v,n)=>n===Math.min(...v.slice(0,4))?"C’est le plus petit don. Vérifie le sens de la comparaison.":n===v[3]?"C’est le dernier don. record est-il remplacé à chaque tour, sans condition ?":n>=0&&n<=3?"C’est un numéro de case. Range la valeur, dons[i].":null),
  etapeCagnotte("gros","Compte les gros dons","Range dans gros le nombre de dons de 10 ou plus.",partout("Même boucle, autre condition. Quand dons[i] vaut 10 ou plus, gros augmente de 1."),
   (v,n)=>n===v.slice(0,4).filter(d=>d>10).length?"Un don de 10 exactement doit compter aussi : « 10 ou plus » s’écrit >=.":n===compteCagnotte([...v.slice(0,4).map(d=>d>=10?d:0),0]).total?"Tu additionnes les dons. Pour compter, ajoute 1 à chaque fois.":null),
  {id:"tout",type:"executer",titre:"Ton programme complet",texte:"Tout ce que tu as écrit, réuni. Lance-le, puis mets tes propres dons et ton objectif.",symboles:["(",")","[","]","{","}","=","+","<",">",","],bravo:"Quatre morceaux écrits un par un, et un seul programme qui marche. Change les dons et relance.",
   attendu:ordreCagnotte.map(id=>etiquettes[id]+" "+compteCagnotte(casCagnotte[0])[id]).join("\n"),
   selon:codes=>({code:lang=>programmeCagnotte(lang,casCagnotte[0],codes,"gros",ordreCagnotte.map(id=>texte(lang==="js"?`console.log("${etiquettes[id]}", ${id});`:lang==="python"?`print("${etiquettes[id]}", ${id})`:`  printf("${etiquettes[id]} %d\\n", ${id});`))).split("\n").map(t=>L("",t))})}
 ]};

/* ---------- 2. Le jeu des étoiles (JavaScript) ---------- */
const nombres=v=>v.every(x=>x!==null&&Number.isFinite(x));
const rien="La fonction ne renvoie pas de nombre. Commence la ligne du résultat par return.";
const attendre=(prevus,aide)=>v=>{if(!nombres(v))return rien;const i=v.findIndex((x,k)=>x!==prevus[k]);return i<0?null:aide(i,v[i]);};
const regle=(id,titre,consigne,x)=>({id,type:"regle",titre,texte:consigne,symboles:["(",")","{","}","=","+","-","*","<",">",";","[","]"],exemple:()=>x.solution,...x});
export const ordreJeu=["reglages","gagner","bonus","duree","record"];
export const codeJeu=(codes,jusque=ordreJeu.at(-1))=>ordreJeu.slice(0,ordreJeu.indexOf(jusque)+1).map(id=>codes[id]??jeu.scenes.find(s=>s.id===id).solution).join("\n\n");
const jeu={
 titre:"Attrape les étoiles",resume:"Un petit jeu dont tu écris toutes les règles. Chaque règle change la partie.",apres:"fonctions",duree:20,langues:["js"],
 scenes:[
  {id:"plan",type:"plan",titre:"Ton projet : un vrai jeu",texte:"Des étoiles apparaissent, il faut les toucher avant qu’elles disparaissent. L’écran est prêt, mais les règles manquent : c’est toi qui les écris, en JavaScript.",etapes:["Choisir les vies et la durée","Donner des points","Récompenser les séries","Accélérer avec le niveau","Retrouver ton record","Modifier le jeu comme tu veux"]},
  regle("reglages","Règle ta partie","Crée deux variables : vies, entre 1 et 9, et secondes, entre 10 et 60. Tu choisis les valeurs.",{essais:["vies","secondes"],indice:"Une variable se crée avec let, un nom, le signe = et une valeur. Il en faut deux, chacune sur sa ligne.",solution:"let vies = 3;\nlet secondes = 20;",
   juge:([v,s])=>!nombres([v,s])?"vies et secondes doivent contenir des nombres, sans guillemets.":!Number.isInteger(v)||v<1||v>9?"vies doit être un nombre entier entre 1 et 9.":s<10||s>60?"secondes doit être entre 10 et 60.":null,bravo:"Ta partie commence avec tes réglages. Essaie !"}),
  regle("gagner","Donne des points","Écris la fonction gagner(points). Elle renvoie les points reçus, plus ce que vaut une étoile. Tu choisis combien.",{essais:["gagner(0)","gagner(10)","gagner(25)"],indice:"function gagner(points) { … }. À l’intérieur, return points + un nombre de ton choix ;",solution:"function gagner(points) {\n  return points + 10;\n}",
   juge:([a,b,c])=>!nombres([a,b,c])?rien:a<=0?"Une étoile doit rapporter quelque chose : le résultat doit être plus grand que les points reçus.":b-10!==a||c-25!==a?"Une étoile doit toujours rapporter la même chose, ajoutée aux points reçus. Utilises-tu bien points dans le calcul ?":null,bravo:"Le score suit ta règle. Joue et regarde-le monter."}),
  regle("bonus","Récompense les séries","Écris bonus(serie). À partir de 3 étoiles d’affilée, elle renvoie 20. Sinon, elle renvoie 0.",{essais:["bonus(0)","bonus(2)","bonus(3)","bonus(7)"],prevus:[0,0,20,20],indice:"Dans la fonction, une condition sur serie avec >= 3. Un return dans le bloc, un autre dans le sinon.",solution:"function bonus(serie) {\n  if (serie >= 3) {\n    return 20;\n  } else {\n    return 0;\n  }\n}",
   juge:attendre([0,0,20,20],(i,x)=>i===2?"À partir de 3 : la troisième étoile compte déjà. Il faut >= et non >.":i<2?"Une petite série ne doit rien rapporter. Vérifie le sens de la comparaison.":"Une longue série doit rapporter 20."),bravo:"Trois étoiles sans en rater une : le bonus tombe."}),
  regle("duree","Accélère le jeu","Écris duree(niveau) : le temps d’une étoile à l’écran. 1000 vaut une seconde. Compte 1200 moins 100 par niveau, mais jamais moins de 400.",{essais:["duree(1)","duree(5)","duree(8)","duree(12)"],prevus:[1100,700,400,400],indice:"Range d’abord le calcul dans une variable temps. Ensuite, si temps est plus petit que 400, renvoie 400. À la fin, renvoie temps.",solution:"function duree(niveau) {\n  let temps = 1200 - niveau * 100;\n  if (temps < 400) {\n    return 400;\n  }\n  return temps;\n}",
   juge:attendre([1100,700,400,400],(i,x)=>i===3?"Au niveau 12, l’étoile disparaîtrait trop vite. Ajoute une condition pour ne jamais descendre sous 400.":x===1200?"Le temps ne change pas avec le niveau. Utilise niveau dans le calcul.":"Vérifie le calcul : 1200, moins 100 multiplié par le niveau."),bravo:"Toutes les trois étoiles, le niveau monte et le jeu accélère."}),
  regle("record","Retrouve ton record","Écris record(scores). scores est un tableau de 3 scores. Elle renvoie le plus grand.",{essais:["record([10, 40, 20])","record([50, 30, 0])","record([5, 15, 90])"],prevus:[40,50,90],indice:"Crée une variable max qui vaut scores[0]. Parcours les 3 cases avec une boucle, remplace max quand une case est plus grande, puis renvoie max.",solution:"function record(scores) {\n  let max = scores[0];\n  for (let i = 0; i < 3; i++) {\n    if (scores[i] > max) {\n      max = scores[i];\n    }\n  }\n  return max;\n}",
   juge:attendre([40,50,90],(i,x)=>x===0||x===1||x===2?"C’est un numéro de case. Renvoie la valeur, scores[i].":[10,30,5].includes(x)?"Vérifie le sens de la comparaison : on garde le plus grand.":"Ce n’est pas le plus grand des trois. Le return est-il bien après la boucle, et non dedans ?"),bravo:"Joue plusieurs parties : ton record s’affiche à la fin."}),
  {id:"libre",type:"libre",titre:"Le jeu est à toi",texte:"Voici tout ton code. Change une règle, essaie, recommence. Et si une étoile valait 100 ?",symboles:["(",")","{","}","=","+","-","*","<",">",";"],selon:codes=>({depart:codeJeu(codes)})}
 ]};

/* ---------- 3. Une page web à garder ---------- */
const plein=(d,s)=>[...d.querySelectorAll(s)].filter(e=>e.textContent.trim());
const css=(d,w,s,p)=>{const e=d.querySelector(s);return e?w.getComputedStyle(e)[p]:"";};
const etapePage=(id,titre,consigne,partie,x)=>({id,type:"page",titre,texte:consigne,partie,depart:"",symboles:partie==="css"?[".","{","}",":",";","-"]:["<",">","/","=",'"'],...x});
const pageDe=(codes,id)=>codes[id]??page.scenes.find(s=>s.id===id).exemple(codes);
const page={
 titre:"Ta page web à toi",resume:"Une vraie page sur le sujet que tu aimes, à garder et à montrer.",apres:"web",duree:15,langues:["web"],
 scenes:[
  {id:"plan",type:"plan",titre:"Ton projet : ta page web",texte:"Choisis un sujet : un groupe, un sport, ta ville, ton chat. Tu écris la page, tu la décores, et tu repars avec le fichier.",etapes:["Un titre et une phrase","Une liste de trois choses","Une phrase mise en avant, et un bouton","De la couleur","Un joli bouton","Télécharger ta page"]},
  etapePage("titre","Commence ta page","Écris un titre h1, puis un paragraphe p qui présente ton sujet.","html",{criteres:[{texte:"Un titre h1 avec du texte",ok:d=>plein(d,"h1").length===1,aide:"Il faut un seul titre, entre <h1> et </h1>."},{texte:"Un paragraphe p avec du texte",ok:d=>plein(d,"p").some(p=>!p.closest("h1")),aide:"Après </h1>, écris ta phrase entre <p> et </p>."}],indice:"Deux lignes : <h1>…</h1>, puis <p>…</p>.",exemple:()=>"<h1>Mon chat Pixel</h1>\n<p>Le roi du canapé.</p>"}),
  etapePage("liste","Ajoute une liste","Sous ta phrase, ajoute une liste ul de trois choses à savoir.","html",{criteres:[{texte:"Une liste ul avec au moins trois li",ok:d=>[...d.querySelectorAll("ul")].some(u=>[...u.children].filter(e=>e.matches("li")&&e.textContent.trim()).length>=3),aide:"Ouvre <ul>, écris trois lignes <li>…</li>, puis ferme </ul>."},{texte:"Le titre est toujours là",ok:d=>plein(d,"h1").length===1,aide:"Garde ton titre h1, et vérifie qu’il est bien fermé par </h1>."}],indice:"Après ton paragraphe : <ul>, trois lignes <li>…</li>, puis </ul>.",selon:c=>({depart:pageDe(c,"titre")}),exemple:c=>pageDe(c,"titre")+"\n<ul>\n  <li>Il dort 16 heures par jour</li>\n  <li>Il adore les cartons</li>\n  <li>Il déteste la pluie</li>\n</ul>"}),
  etapePage("accroche","Mets une phrase en avant","Donne la classe accroche à un paragraphe : <p class=\"accroche\">. Ajoute aussi un bouton à la fin.","html",{criteres:[{texte:"Un paragraphe avec la classe accroche",ok:d=>plein(d,"p.accroche").length>=1,aide:"Dans la balise d’ouverture : <p class=\"accroche\">. La fermeture reste </p>."},{texte:"Un bouton avec du texte",ok:d=>plein(d,"button").some(b=>!b.closest("ul,h1,p")),aide:"Ajoute <button>…</button> tout en bas, après </ul>."},{texte:"La liste est toujours là",ok:d=>d.querySelectorAll("ul>li").length>=3,aide:"Garde tes trois lignes <li> entre <ul> et </ul>."}],indice:"Change <p> en <p class=\"accroche\">, puis ajoute <button>…</button> sur la dernière ligne.",selon:c=>({depart:pageDe(c,"liste")}),exemple:c=>pageDe(c,"liste").replace("<p>",'<p class="accroche">')+"\n<button>Lui faire un câlin</button>"}),
  etapePage("couleur","Choisis tes couleurs","Écris une règle CSS pour changer la couleur du titre, et une autre pour agrandir la phrase accroche.","css",{criteres:[{texte:"Le titre h1 a changé de couleur",ok:(d,w)=>!["","rgb(0, 0, 0)"].includes(css(d,w,"h1","color")),aide:"h1 { color: green; } par exemple. Essaie purple, orange ou crimson."},{texte:"La phrase accroche fait au moins 20px",ok:(d,w)=>parseFloat(css(d,w,".accroche","fontSize"))>=20,aide:"Vise .accroche, avec le point, puis font-size: 22px;"}],indice:"Deux règles à la suite : h1 { … } avec color, puis .accroche { … } avec font-size.",selon:c=>({html:pageDe(c,"accroche"),depart:""}),exemple:()=>"h1 {\n  color: purple;\n}\n.accroche {\n  font-size: 22px;\n}"}),
  etapePage("bouton","Un bouton qui donne envie","Ajoute une règle pour button : au moins 12px de padding et 8px de border-radius.","css",{criteres:[{texte:"Le bouton a au moins 12px d’espace intérieur",ok:(d,w)=>parseFloat(css(d,w,"button","paddingTop"))>=12&&parseFloat(css(d,w,"button","paddingLeft"))>=12,aide:"Dans button { … }, écris padding: 12px;"},{texte:"Ses coins sont arrondis d’au moins 8px",ok:(d,w)=>parseFloat(css(d,w,"button","borderTopLeftRadius"))>=8,aide:"Dans la même règle, ajoute border-radius: 8px;"}],indice:"Ajoute button { … } sous tes règles, avec padding et border-radius.",selon:c=>({html:pageDe(c,"accroche"),depart:pageDe(c,"couleur")}),exemple:c=>pageDe(c,"couleur")+"\nbutton {\n  padding: 12px;\n  border-radius: 10px;\n}"}),
  {id:"vitrine",type:"vitrine",titre:"Ta page est prête",texte:"Télécharge-la : c’est un vrai fichier web, que tu peux ouvrir et montrer sans Campus.",selon:c=>({html:pageDe(c,"accroche"),css:pageDe(c,"bouton")})}
 ]};
/* ---------- 4. La soirée film (JS ou Python) : texte, listes et objets ensemble ---------- */
const film=(titre,note,minutes)=>({titre,note,minutes});
const blocsFilms={
 ajout:{js:"films.push(nouveau);",python:"films.append(nouveau)"},
 avis:{js:"for (let i = 0; i < films.length; i++) {\n  if (films[i].titre === revu) {\n    films[i].note = avis;\n  }\n}",python:'for i in range(len(films)):\n    if films[i]["titre"] == revu:\n        films[i]["note"] = avis'},
 favori:{js:"for (let i = 0; i < films.length; i++) {\n  if (films[i].note > favori.note) {\n    favori = films[i];\n  }\n}",python:'for i in range(len(films)):\n    if films[i]["note"] > favori["note"]:\n        favori = films[i]'},
 soiree:{js:"for (let i = 0; i < films.length; i++) {\n  if (films[i].minutes <= temps) {\n    soiree.push(films[i].titre);\n  }\n}",python:'for i in range(len(films)):\n    if films[i]["minutes"] <= temps:\n        soiree.append(films[i]["titre"])'},
 compte:{js:"for (let i = 0; i < films.length; i++) {\n  if (films[i].titre[0] === lettre) {\n    compte = compte + 1;\n  }\n}",python:'for i in range(len(films)):\n    if films[i]["titre"][0] == lettre:\n        compte = compte + 1'}
};
const ordreFilms=["ajout","avis","favori","soiree","compte"];
// Trois listes différentes : un code qui réciterait la première réponse échoue sur les deux autres.
const casFilms=[
 {films:[film("Mission Lune",8,95),film("Le Phare",6,120),film("Minuit",7,80)],nouveau:film("Loup Bleu",9,100),revu:"Minuit",avis:5,temps:100,lettre:"M"},
 {films:[film("Loup Bleu",9,130),film("Orage",4,75)],nouveau:film("Le Phare",7,90),revu:"Loup Bleu",avis:3,temps:90,lettre:"L"},
 {films:[film("Orage",5,110),film("Minuit",6,60),film("Tempo",7,70)],nouveau:film("Mission Lune",4,85),revu:"Mission Lune",avis:10,temps:85,lettre:"T"}];
function resultatsFilms(v){
 const notes=[...v.films,v.nouveau].map(f=>f.titre===v.revu?{...f,note:v.avis}:f);
 return {ajout:notes.map(f=>f.titre),avis:notes.map(f=>String(f.note)),favori:[notes.reduce((a,f)=>f.note>a.note?f:a).titre],soiree:notes.filter(f=>f.minutes<=v.temps).map(f=>f.titre),compte:[String(notes.filter(f=>f.titre[0]===v.lettre).length)]};
}
const champ=(objet,nom)=>({js:objet+"."+nom,python:objet+'["'+nom+'"]'}),mots=x=>'"'+x+'"',chaqueFilm=x=>pour(taille("films"),[affiche(x)]);
const donneesFilms={ajout:v=>[objet("nouveau",v.nouveau)],avis:v=>[cree("revu",mots(v.revu)),cree("avis",v.avis)],favori:()=>[cree("favori","films[0]")],soiree:v=>[cree("temps",v.temps),liste("soiree",[])],compte:v=>[cree("lettre",mots(v.lettre)),cree("compte",0)]};
const sortiesFilms={ajout:chaqueFilm(champ("films[i]","titre")),avis:chaqueFilm(champ("films[i]","note")),favori:affiche(champ("favori","titre")),soiree:pour(taille("soiree"),[affiche("soiree[i]")]),compte:affiche("compte")};
function programmeFilms(lang,v,codes,jusque,sortie){
 const ids=ordreFilms.slice(0,ordreFilms.indexOf(jusque)+1);
 return rendreProgramme([objets("films",v.films),...ids.flatMap(id=>donneesFilms[id](v)),...ids.map(id=>texte(codes[id]??blocsFilms[id][lang])),...sortie],lang).map(l=>l.texte).join("\n");
}
function etapeFilms(id,titre,consigne,utiles,indice,libelle,ecart){
 return {id,type:"ecrire",titre,texte:consigne,cas:casFilms,attendu:v=>resultatsFilms(v)[id].join("\n"),libelle,depart:{js:"",python:""},symboles:[".","[","]",'"',"(",")","{","}","=","<",">","+",";",":"],
  indice,solution:blocsFilms[id],exemple:(codes,lang)=>blocsFilms[id][lang],ecart,utiles:["films",...utiles],selon:(codes,langue)=>({deja:ordreFilms.slice(0,ordreFilms.indexOf(id)).map(x=>codes[x]??blocsFilms[x][langue]).join("\n"),assemble:(lang,v,corps)=>programmeFilms(lang,v,{...codes,[id]:corps},id,[sortiesFilms[id]])})};
}
const dire=(etiquette,x)=>brut({js:'console.log("'+etiquette+'", '+(x.js||x)+")",python:'print("'+etiquette+'", '+(x.python||x)+")"});
const films={
 titre:"Ta soirée film",resume:"Une liste de films que ton programme complète, corrige et fouille pour choisir quoi regarder.",apres:"objets",duree:20,langues:["js","python"],
 scenes:[
  {id:"plan",type:"plan",titre:"Ton projet : ta soirée film",texte:"Chaque film est une fiche : un titre, une note, une durée en minutes. Ton programme va gérer toute la liste.",etapes:["Ajouter un film à la liste","Changer la note d’un film","Trouver le film le mieux noté","Choisir ceux qui tiennent dans la soirée","Compter les titres qui commencent par une lettre","Lancer le tout avec tes films"]},
  etapeFilms("ajout","Ajoute un film","La fiche nouveau est prête. Mets-la à la fin de la liste films.",["nouveau"],{js:"Une seule ligne suffit : films.push( … ) ajoute à la fin ce qu’on met entre les parenthèses.",python:"Une seule ligne suffit : films.append( … ) ajoute à la fin ce qu’on met entre les parenthèses."},v=>v.films.length+" films, plus "+v.nouveau.titre,
   (v,n,t)=>t===v.films.map(f=>f.titre).join("\n")?"La liste n’a pas changé : le nouveau film n’y est pas.":/undefined/.test(t)?"Une case de la liste n’a pas de titre. Ajoute la fiche entière, nouveau, et pas seulement un de ses champs.":t.split("\n").length>v.films.length+1?"Le film est ajouté plusieurs fois. Une seule ligne suffit, sans boucle.":null),
  etapeFilms("avis","Change une note","Tu as changé d’avis sur un film. Son titre est dans revu, sa nouvelle note dans avis. Mets sa fiche à jour.",["revu","avis"],{js:"Parcours la liste avec i, jusqu’à films.length. Dans la boucle, une condition compare films[i].titre à revu avec ===. Si c’est le bon film, films[i].note reçoit avis.",python:"Parcours la liste avec for i in range(len(films)):. Dans la boucle, une condition compare films[i][\"titre\"] à revu avec ==. Si c’est le bon film, films[i][\"note\"] reçoit avis."},v=>v.revu+" passe à "+v.avis,
   (v,n,t)=>{const l=t.split("\n"),avant=[...v.films,v.nouveau].map(f=>String(f.note));return l.every(x=>x===String(v.avis))?"Toutes les notes ont changé. Il faut une condition : seulement si le titre est celui qu’on cherche.":t===avant.join("\n")?"Aucune note n’a changé. La boucle va-t-elle jusqu’au dernier film, et compare-t-elle bien le titre ?":null;}),
  etapeFilms("favori","Trouve ton film préféré","Range dans favori la fiche du film le mieux noté. favori contient déjà la première.",["favori"],{js:"Même idée que le plus gros don : si films[i].note est plus grande que favori.note, favori reçoit films[i], la fiche entière.",python:"Même idée que le plus gros don : si films[i][\"note\"] est plus grande que favori[\"note\"], favori reçoit films[i], la fiche entière."},v=>"Le mieux noté sur "+(v.films.length+1),
   (v,n,t)=>{const f=[...v.films,v.nouveau].map(x=>x.titre===v.revu?{...x,note:v.avis}:x);return t==="undefined"?"favori n’est plus une fiche. Range films[i] en entier, pas seulement sa note ou son titre.":t===f.reduce((a,x)=>x.note<a.note?x:a).titre?"C’est le film le moins bien noté. Vérifie le sens de la comparaison.":t===f.at(-1).titre?"C’est le dernier film de la liste. favori est-il remplacé à chaque tour, sans condition ?":t===f[0].titre?"favori est resté sur le premier film. Compare les notes dans la boucle.":null;}),
  etapeFilms("soiree","Prépare la soirée","La durée maximale est dans temps. Ajoute à soiree le titre de chaque film qui ne la dépasse pas.",["temps","soiree"],{js:"Une boucle et une condition sur films[i].minutes, avec <=. Si le film tient, soiree.push ajoute films[i].titre.",python:"Une boucle et une condition sur films[i][\"minutes\"], avec <=. Si le film tient, soiree.append ajoute films[i][\"titre\"]."},v=>v.temps+" minutes",
   (v,n,t)=>{const f=[...v.films,v.nouveau],liste=garde=>f.filter(garde).map(x=>x.titre).join("\n");return /\[object|\{/.test(t)?"Tu as ajouté la fiche entière. On veut seulement le titre du film.":t===liste(x=>x.minutes<v.temps)?"Un film qui dure exactement "+v.temps+" minutes tient aussi : « ne dépasse pas » s’écrit <=.":t===liste(()=>true)?"Tous les films sont dans la soirée. Il manque une condition sur la durée.":t===liste(x=>x.minutes>=v.temps)||t===liste(x=>x.minutes>v.temps)?"Ce sont les films trop longs. Vérifie le sens de la comparaison.":null;}),
  etapeFilms("compte","Cherche par lettre","L’initiale cherchée est dans lettre. Range dans compte le nombre de titres qui commencent par elle.",["lettre","compte"],{js:"films[i].titre est un texte. Sa première lettre est films[i].titre[0]. Si elle est égale à lettre, compte augmente de 1.",python:"films[i][\"titre\"] est un texte. Sa première lettre est films[i][\"titre\"][0]. Si elle est égale à lettre, compte augmente de 1."},v=>"Titres en "+v.lettre,
   (v,n)=>n===v.films.length+1?"Tous les films sont comptés. Il manque une condition sur la première lettre.":n===0?"compte est resté à 0. Compares-tu la première lettre du titre, en case 0, et pas le titre entier ?":null),
  {id:"tout",type:"executer",titre:"Ton programme complet",texte:"Tout ce que tu as écrit, réuni. Lance-le, puis remplace les films par les tiens.",symboles:[".","[","]",'"',"{","}",",",":","(",")","=","<",">","+"],bravo:"Du texte, une liste et des fiches dans un même programme : c’est ainsi que marche un vrai catalogue.",
   attendu:(r=>["Films : 4","Mon préféré : "+r.favori[0],"Titres en M : "+r.compte[0],"Ce soir :",...r.soiree.map(t=>"- "+t)].join("\n"))(resultatsFilms(casFilms[0])),
   selon:codes=>({code:lang=>programmeFilms(lang,casFilms[0],codes,"compte",[dire("Films :",taille("films")),dire("Mon préféré :",champ("favori","titre")),brut({js:'console.log("Titres en " + lettre + " :", compte)',python:'print("Titres en " + lettre + " :", compte)'}),affiche('"Ce soir :"'),pour(taille("soiree"),[dire("-","soiree[i]")])]).split("\n").map(t=>L("",t))})}
 ]};

export const projets=Object.freeze({cagnotte,jeu,films,page});

export function pageComplete(html,style){
 const titre=(html.match(/<h1[^>]*>([^<]*)/i)?.[1]||"Ma page").trim();
 return '<!doctype html>\n<html lang="fr">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<title>'+titre+"</title>\n<style>\nbody {\n  font-family: system-ui, sans-serif;\n  margin: 14px;\n}\n"+style.replace(/<\/style/gi,"<\\/style")+"\n</style>\n</head>\n<body>\n"+html+"\n</body>\n</html>\n";
}

/* ---------- Sauvegarde : le code de l'élève est gardé, même en cours de frappe ---------- */
export const nouveauProjet=id=>({file:projets[id].scenes.map(s=>s.id),position:0,premiers:{},revus:[],aides:[],passes:[],codes:{},brouillons:{},langue:null,termine:false});
export function lireProjets(stockage){
 let brut=null;try{brut=JSON.parse(stockage?.getItem(cleProjets)||"null");}catch{}
 const r={};for(const [id,p] of Object.entries(projets)){
  const b=brut?.[id];if(!b||typeof b!=="object"||!Number.isInteger(b.position)||b.position<0||b.position>p.scenes.length)continue;
  const ids=new Set(p.scenes.map(s=>s.id)),codes=o=>Object.fromEntries(Object.entries(o&&typeof o==="object"?o:{}).filter(([k,v])=>ids.has(k)&&typeof v==="string"&&v.length<=12000)),liste=v=>Array.isArray(v)?v.filter(x=>ids.has(x)):[];
  r[id]={...nouveauProjet(id),position:b.position,premiers:Object.fromEntries(Object.entries(b.premiers||{}).filter(([k,v])=>ids.has(k)&&typeof v==="boolean")),aides:liste(b.aides),passes:liste(b.passes),codes:codes(b.codes),brouillons:codes(b.brouillons),langue:p.langues.includes(b.langue)?b.langue:null,termine:b.termine===true};
 }
 return r;
}
export function ecrireProjets(stockage,etats){try{stockage.setItem(cleProjets,JSON.stringify(etats));return true;}catch{return false;}}
export const projetApres=lecon=>Object.keys(projets).find(id=>projets[id].apres===lecon)||null;
