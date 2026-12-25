// Missions écrites dans l'écran des leçons : une chose à réparer ou à écrire, testée par le vrai moteur sur plusieurs cas.
// Contenu et brouillons, sans DOM. La place de chaque mission est dans learning-engine/cartes.mjs.
import {calcul,recursive,recursion} from "./epreuves.mjs";
import {rendreProgramme,cree,affiche} from "./entrainement.mjs";
import {natives} from "../learning-engine/cartes.mjs";

// Les signes utiles d'abord, et seulement ceux du langage : pas d'accolades en Python.
const accolades=["=","(",")","{","}","<",">","+","-","*",";"],signes={js:accolades,python:["=","(",")",":","<",">","+","-","*"],c:accolades},plus=(js,python)=>({js:[...js,...signes.js],python:[...python,...signes.python]}),logiques=plus(["&&","||","%"],["and","or","%"]);
const mission=(modele,{depart,...x})=>({...modele,symboles:signes,...x,type:"ecrire",...(depart?{depart}:{})});
const nombres=(noms,resultat,x)=>mission(calcul(noms,resultat,x),x);
// Un programme dont l'élève écrit le milieu, avec plusieurs lignes affichées.
const lignes=(noms,sorties,x)=>mission({depart:{js:"",python:""},libelle:v=>noms.map((n,i)=>n+" = "+v[i]).join(", "),attendu:v=>x.calculer(...v).join("\n"),
 assemble:(l,v,c)=>rendreProgramme([...noms.map((n,i)=>cree(n,v[i])),{t:"texte",x:c},...sorties.map(affiche)],l).map(z=>z.texte).join("\n")},x);
const si=(js,python,a,b,nom)=>({js:`if (${js}) {\n  ${nom} = ${a};\n}`+(b===undefined?"":` else {\n  ${nom} = ${b};\n}`),python:`if ${python}:\n    ${nom} = ${a}`+(b===undefined?"":`\nelse:\n    ${nom} = ${b}`)});

// solution : une réponse juste. piege : une réponse fausse mais plausible, que les cas doivent refuser.
// reparer : l'élève part du code fautif, qui est aussi le piège.
export const missionsCode=Object.freeze({
 /* Donner des ordres */
 monnaie:{notion:"ecrire-calcul",reparer:true,...nombres(["billet","prix"],"rendu",{titre:"Rendre la monnaie",texte:"La caisse affiche un nombre négatif. Répare la ligne pour qu’elle donne la monnaie à rendre.",cas:[[20,13],[10,4],[50,50]],calculer:(b,p)=>b-p,
  depart:{js:"rendu = prix - billet;",python:"rendu = prix - billet"},solution:{js:"rendu = billet - prix;",python:"rendu = billet - prix"},
  indice:{js:"Le client donne un billet de 20 pour un prix de 13. Quel nombre faut-il écrire en premier dans la soustraction ?",python:"Le client donne un billet de 20 pour un prix de 13. Quel nombre faut-il écrire en premier dans la soustraction ?"},
  erreur:"Dans une soustraction, l’ordre compte : 20 - 13 et 13 - 20 ne donnent pas le même nombre.",ecart:([b,p],n)=>n===p-b?"Le résultat est à l’envers : on part du billet, puis on enlève le prix.":n===b+p?"Tu as additionné. La monnaie, c’est ce qui reste du billet une fois le prix enlevé.":null})},
 minuteur:{notion:"ecrire-calcul",...nombres(["minutes","secondes"],"total",{titre:"Le minuteur",texte:"Un minuteur ne comprend que les secondes. Range dans total la durée entière en secondes.",cas:[[2,30],[1,5],[0,45],[10,0]],calculer:(m,s)=>m*60+s,
  solution:{js:"total = minutes * 60 + secondes;",python:"total = minutes * 60 + secondes"},piege:{js:"total = minutes + secondes;",python:"total = minutes + secondes"},
  indice:{js:"Une minute contient 60 secondes. Transforme d’abord les minutes, puis ajoute les secondes.",python:"Une minute contient 60 secondes. Transforme d’abord les minutes, puis ajoute les secondes."},
  erreur:"On ne peut pas additionner des minutes et des secondes sans tout mettre en secondes.",ecart:([m,s],n)=>m&&n===m+s?"Tu as additionné des minutes et des secondes. Il faut d’abord changer les minutes en secondes.":s&&n===m*60?"Les minutes sont bien converties. Il manque les secondes en plus.":null})},
 covoiturage:{notion:"ecrire-calcul",...nombres(["essence","peage","passagers"],"gain",{titre:"Le covoiturage",texte:"Chaque passager donne 9 €. Le conducteur paie l’essence et le péage. Range dans gain ce qu’il lui reste.",cas:[[12,5,3],[8,0,2],[20,10,1]],calculer:(e,p,n)=>n*9-e-p,
  solution:{js:"gain = passagers * 9 - essence - peage;",python:"gain = passagers * 9 - essence - peage"},piege:{js:"gain = passagers * 9 - essence + peage;",python:"gain = passagers * 9 - essence + peage"},
  indice:{js:"Calcule d’abord ce que donnent tous les passagers. Enlève ensuite chaque dépense, l’une après l’autre.",python:"Calcule d’abord ce que donnent tous les passagers. Enlève ensuite chaque dépense, l’une après l’autre."},
  erreur:"Chaque dépense s’enlève. Avec a - b + c, la dernière valeur est ajoutée.",ecart:([e,p,n],x)=>p&&x===n*9-e+p?"Le péage a été ajouté au lieu d’être enlevé. C’est aussi une dépense.":x===n*9?"C’est ce que donnent les passagers. Il reste à enlever les dépenses.":null})},
 echange:{notion:"variable",...lignes(["rouge","bleu"],["rouge","bleu"],{titre:"Échanger deux scores",texte:"Les scores ont été notés à l’envers. Échange les valeurs de rouge et de bleu.",cas:[[3,8],[12,5],[0,1]],calculer:(r,b)=>[b,r],
  solution:{js:"let garde = rouge;\nrouge = bleu;\nbleu = garde;",python:"garde = rouge\nrouge = bleu\nbleu = garde"},piege:{js:"rouge = bleu;\nbleu = rouge;",python:"rouge = bleu\nbleu = rouge"},
  indice:{js:"Dès que rouge reçoit une nouvelle valeur, l’ancienne est perdue. Range-la d’abord dans une troisième variable : let garde = rouge;",python:"Dès que rouge reçoit une nouvelle valeur, l’ancienne est perdue. Range-la d’abord dans une troisième variable : garde = rouge"},
  erreur:"Une variable ne garde qu’une valeur. En écrire une nouvelle efface l’ancienne.",ecart:([r,b],n,t)=>t===b+"\n"+b||t===r+"\n"+r?"Les deux scores sont devenus pareils : une valeur a été effacée avant d’être recopiée. Mets-la d’abord à l’abri.":t===r+"\n"+b?"Rien n’a changé : chaque variable a gardé sa valeur de départ.":null})},

 /* Choisir */
 chauffage:{notion:"comparer",reparer:true,...nombres(["temperature"],"chauffage",{titre:"Le chauffage capricieux",texte:"chauffage doit passer à 1 quand il fait moins de 19 degrés. Il fait exactement le contraire. Répare la condition.",cas:[[15],[24],[19]],calculer:t=>t<19?1:0,
  depart:si("temperature > 19","temperature > 19",1,undefined,"chauffage"),solution:si("temperature < 19","temperature < 19",1,undefined,"chauffage"),
  indice:{js:"« moins de 19 » s’écrit avec un seul signe. À 19 exactement, le chauffage reste éteint.",python:"« moins de 19 » s’écrit avec un seul signe. À 19 exactement, le chauffage reste éteint."},
  erreur:"< veut dire « plus petit que ». La pointe du signe montre le plus petit des deux.",ecart:([t],n)=>t===19&&n===1?"Presque : à 19 exactement, il ne fait pas « moins de 19 ». Retire l’égalité.":t<19&&n===0?"Il fait froid et le chauffage reste éteint. Dans quel sens va le signe ?":t>19&&n===1?"Il fait déjà chaud et le chauffage s’allume. Dans quel sens va le signe ?":null})},
 colis:{notion:"condition",...nombres(["poids"],"frais",{titre:"Les frais d’envoi",texte:"Un colis de 5 kilos ou moins coûte 6 € à envoyer. Un colis plus lourd coûte 15 €. Range le bon prix dans frais.",cas:[[2],[12],[5],[6]],calculer:p=>p<=5?6:15,
  solution:si("poids <= 5","poids <= 5",6,15,"frais"),piege:si("poids < 5","poids < 5",6,15,"frais"),
  indice:{js:"Il y a deux chemins : if (…) { … } else { … }. Demande-toi de quel côté tombe un colis de 5 kilos.",python:"Il y a deux chemins : if … : puis else : , avec une ligne décalée sous chacun. Demande-toi de quel côté tombe un colis de 5 kilos."},
  erreur:"« 5 ou moins » comprend 5 : le signe est <=.",ecart:([p],n)=>p===5&&n===15?"Un colis de 5 kilos pile doit coûter 6. « 5 ou moins » comprend 5.":n===0?"frais est resté à 0 : aucun des deux chemins n’a rangé de prix pour ce poids.":null})},
 record:{notion:"comparer",...nombres(["points","ancien"],"record",{titre:"Le nouveau record",texte:"Range dans record le plus grand des deux nombres : les points de la partie, ou l’ancien record.",cas:[[80,50],[30,50],[40,40]],calculer:(a,b)=>Math.max(a,b),
  solution:si("points > ancien","points > ancien","points","ancien","record"),piege:{js:"record = points;",python:"record = points"},
  indice:{js:"Compare points et ancien. Si points est plus grand, record reçoit points. Sinon, record reçoit ancien.",python:"Compare points et ancien. Si points est plus grand, record reçoit points. Sinon, record reçoit ancien."},
  erreur:"Il faut prévoir les deux cas : battre le record, et ne pas le battre.",ecart:([a,b],n)=>a!==b&&n===Math.min(a,b)?"C’est le plus petit des deux. Vérifie le signe, ou l’ordre des deux chemins.":n===0?"record est resté à 0. Que doit-il contenir quand le record n’est pas battu ?":null})},
 medaille:{notion:"comparer",...nombres(["score"],"medaille",{titre:"Trois médailles",texte:"medaille vaut 1 à partir de 10 points, 2 à partir de 20, et 3 à partir de 30. En dessous de 10, elle reste à 0.",cas:[[4],[10],[25],[30],[19]],calculer:s=>s>=30?3:s>=20?2:s>=10?1:0,
  solution:{js:"if (score >= 10) {\n  medaille = 1;\n}\nif (score >= 20) {\n  medaille = 2;\n}\nif (score >= 30) {\n  medaille = 3;\n}",python:"if score >= 10:\n    medaille = 1\nif score >= 20:\n    medaille = 2\nif score >= 30:\n    medaille = 3"},
  piege:{js:"if (score >= 30) {\n  medaille = 3;\n}\nif (score >= 20) {\n  medaille = 2;\n}\nif (score >= 10) {\n  medaille = 1;\n}",python:"if score >= 30:\n    medaille = 3\nif score >= 20:\n    medaille = 2\nif score >= 10:\n    medaille = 1"},
  indice:{js:"Écris trois if à la suite, du plus petit seuil au plus grand. Chaque nouvelle médaille remplace la précédente.",python:"Écris trois if à la suite, du plus petit seuil au plus grand. Chaque nouvelle médaille remplace la précédente."},
  erreur:"Des if à la suite sont tous testés. Le dernier qui est vrai a le dernier mot.",ecart:([s],n)=>s>=20&&n===1?"Avec "+s+" points, la première règle a eu le dernier mot. Dans quel ordre tes conditions sont-elles testées ?":(s===10||s===30)&&n<(s===30?3:1)?"« À partir de "+s+" » comprend "+s+" : le signe est >=.":null})},

 /* Combiner */
 karting:{notion:"ecrire-logique",reparer:true,...nombres(["age","taille"],"entre",{titre:"La piste de karting",texte:"Pour rouler, il faut avoir au moins 12 ans et mesurer au moins 140 cm. La barrière laisse passer trop de monde. Répare-la.",symboles:logiques,cas:[[14,150],[14,120],[9,145],[12,140]],calculer:(a,t)=>a>=12&&t>=140?1:0,
  depart:si("age >= 12 || taille >= 140","age >= 12 or taille >= 140",1,undefined,"entre"),solution:si("age >= 12 && taille >= 140","age >= 12 and taille >= 140",1,undefined,"entre"),
  indice:{js:"Les deux demandes doivent être vraies en même temps. Le signe actuel se contente d’une seule.",python:"Les deux demandes doivent être vraies en même temps. Le mot actuel se contente d’une seule."},
  erreur:"« ou » laisse passer dès qu’une condition est vraie. « et » demande les deux.",ecart:([a,t],n)=>n===1&&(a<12||t<140)?(a<12?"À "+a+" ans, cette personne est trop jeune, même si elle est grande.":"Avec "+t+" cm, cette personne est trop petite, même si elle a l’âge.")+" Une seule condition ne suffit pas.":n===0&&a===12?"À 12 ans et 140 cm pile, on peut rouler : « au moins » comprend la limite.":null})},
 musee:{notion:"ecrire-logique",...nombres(["age"],"prix",{titre:"Le tarif du musée",texte:"L’entrée coûte 8 €. Elle coûte 5 € pour les moins de 26 ans et pour les plus de 64 ans. Range le bon tarif dans prix.",symboles:logiques,cas:[[20],[40],[70],[26],[64]],calculer:a=>a<26||a>64?5:8,
  solution:si("age < 26 || age > 64","age < 26 or age > 64",5,8,"prix"),piege:si("age < 26 && age > 64","age < 26 and age > 64",5,8,"prix"),
  indice:{js:"Personne n’a moins de 26 ans et plus de 64 ans en même temps. Un seul des deux suffit : ||.",python:"Personne n’a moins de 26 ans et plus de 64 ans en même temps. Un seul des deux suffit : or."},
  erreur:"La phrase dit « et », mais chaque visiteur remplit une seule des deux conditions : il faut « ou ».",ecart:([a],n)=>(a<26||a>64)&&n===8?"À "+a+" ans, on a droit au tarif réduit. Ta condition exige-t-elle deux choses impossibles ensemble ?":(a===26||a===64)&&n===5?"À "+a+" ans pile, on paie le plein tarif : « moins de » et « plus de » ne comprennent pas la limite.":n===0?"prix est resté à 0. Le plein tarif aussi doit être rangé dans prix.":null})},
 equipes:{notion:"reste",...nombres(["joueurs","taille"],"remplacants",{titre:"Former des équipes",texte:"On forme le plus possible d’équipes complètes de taille joueurs. Range dans remplacants le nombre de joueurs sans équipe.",symboles:logiques,cas:[[17,5],[12,4],[3,6]],calculer:(j,t)=>j%t,
  solution:{js:"remplacants = joueurs % taille;",python:"remplacants = joueurs % taille"},piege:{js:"remplacants = joueurs - taille;",python:"remplacants = joueurs - taille"},
  indice:{js:"17 joueurs font 3 équipes de 5, et il en reste 2. Un seul signe donne directement ce qui reste.",python:"17 joueurs font 3 équipes de 5, et il en reste 2. Un seul signe donne directement ce qui reste."},
  erreur:"% donne ce qui reste après avoir formé tous les groupes complets, pas le nombre de groupes.",ecart:([j,t],n)=>n===j-t?"Tu as retiré une seule équipe. Il faut en former autant que possible.":Math.abs(n-j/t)<.001?"C’est le résultat du partage. On cherche ce qui reste une fois les équipes formées.":null})},
 facteur:{notion:"ecrire-logique",...nombres(["numero"],"passage",{titre:"La tournée du facteur",texte:"Le facteur distribue les maisons impaires, jusqu’au numéro 21 compris. passage vaut 1 pour ces maisons, et reste à 0 pour les autres.",symboles:logiques,cas:[[7],[8],[21],[23],[22]],calculer:n=>n%2===1&&n<=21?1:0,
  solution:si("numero % 2 === 1 && numero <= 21","numero % 2 == 1 and numero <= 21",1,undefined,"passage"),piege:si("numero % 2 === 1","numero % 2 == 1",1,undefined,"passage"),
  indice:{js:"Un nombre impair laisse un reste de 1 quand on le partage en deux : numero % 2 === 1. Ajoute la limite avec &&.",python:"Un nombre impair laisse un reste de 1 quand on le partage en deux : numero % 2 == 1. Ajoute la limite avec and."},
  erreur:"Il y a deux règles à vérifier ensemble : le numéro est impair, et il ne dépasse pas 21.",ecart:([x],n)=>x>21&&n===1?"Le numéro "+x+" est trop loin : la tournée s’arrête à 21.":x===21&&n===0?"Le numéro 21 est compris dans la tournée : le signe est <=.":x%2===0&&n===1?"Le numéro "+x+" est pair. Partagé en deux, il ne laisse aucun reste.":null})},

 /* Répéter tant que */
 marches:{notion:"ecrire-tantque",reparer:true,...nombres(["but"],"pas",{titre:"Un pas de trop",texte:"On monte 3 marches à chaque pas, jusqu’à atteindre but ou le dépasser. Quand on tombe pile, le programme compte un pas de trop. Répare-le.",cas:[[12],[10],[3],[0]],calculer:b=>Math.ceil(b/3),
  depart:{js:"let hauteur = 0;\nwhile (hauteur <= but) {\n  hauteur = hauteur + 3;\n  pas = pas + 1;\n}",python:"hauteur = 0\nwhile hauteur <= but:\n    hauteur = hauteur + 3\n    pas = pas + 1"},
  solution:{js:"let hauteur = 0;\nwhile (hauteur < but) {\n  hauteur = hauteur + 3;\n  pas = pas + 1;\n}",python:"hauteur = 0\nwhile hauteur < but:\n    hauteur = hauteur + 3\n    pas = pas + 1"},
  indice:{js:"Avec but = 12, on est arrivé quand hauteur vaut 12. La condition est-elle encore vraie à ce moment ?",python:"Avec but = 12, on est arrivé quand hauteur vaut 12. La condition est-elle encore vraie à ce moment ?"},
  erreur:"La boucle continue tant que la condition est vraie. Avec <=, elle refait un tour même quand le but est atteint.",ecart:([b],n)=>n===Math.floor(b/3)+1&&b%3===0?"Il y a un pas de trop. Une fois à "+b+", on est arrivé : il ne faut plus avancer.":n<Math.ceil(b/3)?"On s’arrête avant d’être arrivé. La boucle doit continuer tant que hauteur est plus petite que but.":null})},
 decollage:{notion:"ecrire-tantque",...mission(lignes(["compte"],[],{calculer:n=>Array.from({length:n},(_,i)=>n-i)}),{titre:"Le décollage",texte:"Affiche le compte à rebours, un nombre par ligne : de compte jusqu’à 1. Le 0 ne s’affiche pas.",cas:[[3],[5],[1]],
  symboles:plus(["console.log("],["print("]),
  solution:{js:"while (compte > 0) {\n  console.log(compte);\n  compte = compte - 1;\n}",python:"while compte > 0:\n    print(compte)\n    compte = compte - 1"},piege:{js:"while (compte > 0) {\n  compte = compte - 1;\n  console.log(compte);\n}",python:"while compte > 0:\n    compte = compte - 1\n    print(compte)"},
  indice:{js:"À chaque tour, il y a deux choses à faire : console.log(compte); puis retirer 1 à compte. L’ordre des deux lignes compte.",python:"À chaque tour, il y a deux choses à faire : print(compte), puis retirer 1 à compte. L’ordre des deux lignes compte."},
  erreur:"Si on retire 1 avant d’afficher, le premier nombre manque et le 0 apparaît.",ecart:([n],_,t)=>t.split("\n").at(-1)==="0"?(t.split("\n")[0]===String(n)?"Le 0 s’affiche en trop. La boucle doit s’arrêter avant lui.":"Le premier nombre manque et le 0 apparaît : tu retires 1 avant d’afficher."):t.split("\n")[0]==="1"&&n>1?"Le compte monte au lieu de descendre.":null})},
 nenuphar:{notion:"ecrire-tantque",...nombres(["feuilles","etang"],"jours",{titre:"Le nénuphar",texte:"Chaque jour, le nombre de feuilles double. Compte les jours qu’il faut pour que feuilles atteigne etang ou le dépasse.",cas:[[1,8],[3,20],[5,5],[1,100]],calculer:(f,e)=>{let j=0;while(f<e){f*=2;j++;}return j;},
  solution:{js:"while (feuilles < etang) {\n  feuilles = feuilles * 2;\n  jours = jours + 1;\n}",python:"while feuilles < etang:\n    feuilles = feuilles * 2\n    jours = jours + 1"},piege:{js:"while (feuilles <= etang) {\n  feuilles = feuilles * 2;\n  jours = jours + 1;\n}",python:"while feuilles <= etang:\n    feuilles = feuilles * 2\n    jours = jours + 1"},
  indice:{js:"Tant que feuilles est plus petit que etang, il se passe un jour de plus : feuilles double, et jours augmente de 1.",python:"Tant que feuilles est plus petit que etang, il se passe un jour de plus : feuilles double, et jours augmente de 1."},
  erreur:"Doubler, c’est multiplier par 2 à chaque tour. Le jour où le but est atteint, on s’arrête.",ecart:([f,e],n)=>f===e&&n===1?"L’étang est déjà plein : il faut 0 jour. La condition doit être fausse dès le départ.":f===1&&e===8&&n===4?"Un jour de trop : à 8 feuilles, l’étang est plein. Regarde le signe.":n===0&&f<e?"jours est resté à 0. La boucle augmente-t-elle jours à chaque tour ?":null})},
 course:{notion:"ecrire-tantque",...nombres(["avance"],"tours",{titre:"La course-poursuite",texte:"Tom part avec avance mètres et fait 2 mètres par tour. Léa part de 0 et fait 5 mètres par tour. Compte les tours pour que Léa rattrape Tom ou le dépasse.",cas:[[9],[10],[0],[1]],calculer:a=>Math.ceil(a/3),
  solution:{js:"let lea = 0;\nlet tom = avance;\nwhile (lea < tom) {\n  lea = lea + 5;\n  tom = tom + 2;\n  tours = tours + 1;\n}",python:"lea = 0\ntom = avance\nwhile lea < tom:\n    lea = lea + 5\n    tom = tom + 2\n    tours = tours + 1"},
  piege:{js:"let lea = 0;\nwhile (lea < avance) {\n  lea = lea + 5;\n  tours = tours + 1;\n}",python:"lea = 0\nwhile lea < avance:\n    lea = lea + 5\n    tours = tours + 1"},
  indice:{js:"Crée deux variables, lea et tom. À chaque tour, les deux changent. Continue tant que lea est plus petite que tom.",python:"Crée deux variables, lea et tom. À chaque tour, les deux changent. Continue tant que lea est plus petite que tom."},
  erreur:"Le but bouge aussi : Tom avance pendant que Léa le poursuit.",ecart:([a],n)=>a&&n!==Math.ceil(a/3)&&n===Math.ceil(a/5)?"Tu as fait comme si Tom ne bougeait pas. Il avance aussi, à chaque tour.":n===Math.ceil(a/3)+1?"Un tour de trop. Quand Léa est à la hauteur de Tom, la course est finie.":null})},

 /* La pile d'appels */
 tirelire:{notion:"ecrire-recursive",reparer:true,...mission(recursive("tirelire",{calculer:n=>20+5*n,cas:[[2],[0],[6]]}),{titre:"La tirelire oubliée",texte:"La tirelire contient 20 € au départ et reçoit 5 € par mois. tirelire(n) donne son contenu après n mois. L’argent du départ a disparu. Répare la fonction.",cas:[[2],[0],[6]],
  depart:recursion("tirelire","n == 0","0","5 + tirelire(n - 1)"),solution:recursion("tirelire","n == 0","20","5 + tirelire(n - 1)"),
  indice:{js:"Avant le premier mois, tirelire(0) doit déjà donner quelque chose. Regarde ce que renvoie l’arrêt.",python:"Avant le premier mois, tirelire(0) doit déjà donner quelque chose. Regarde ce que renvoie l’arrêt.",c:"Avant le premier mois, tirelire(0) doit déjà donner quelque chose. Regarde ce que renvoie l’arrêt."},
  erreur:"L’arrêt ne sert pas seulement à finir : sa valeur entre dans tous les résultats.",ecart:([n],x)=>x===5*n?"Il manque toujours 20 : c’est l’argent du départ. À quel appel correspond-il ?":x===20&&n>0?"Les mois ne comptent plus. Garde l’ajout de 5 dans l’appel suivant.":x===20*(n+1)+5*n?"Les 20 € du départ sont ajoutés à chaque mois. Ils ne comptent qu’une fois, à l’arrêt.":null})},
 fois:{notion:"ecrire-recursive",...mission(recursive("fois",{calculer:(a,b)=>a*b,cas:[[4,3],[7,1],[5,0]]}),{titre:"Multiplier sans multiplier",texte:"Écris fois(a, b), qui donne a multiplié par b sans utiliser *. Avec b = 0, le résultat est 0. La fonction s’appelle elle-même.",cas:[[4,3],[7,1],[5,0]],symboles:Object.fromEntries(Object.entries(signes).map(([l,s])=>[l,[",",...s.filter(x=>x!=="*")]])),
  solution:recursion2("fois","b == 0","0","a + fois(a, b - 1)"),piege:recursion2("fois","b == 0","0","b + fois(a, b - 1)"),
  exige:{ok:s=>recursive("fois",{}).exige.ok(s)&&!s.replace(/\/\*[\s\S]*?\*\/|\/\/.*|#.*/g,"").includes("*"),aide:"La fonction doit s’appeler elle-même, et ne pas utiliser *."},
  indice:{js:"4 × 3, c’est 4 + (4 × 2). Donc fois(a, b) vaut a plus fois(a, b - 1). N’oublie pas l’arrêt.",python:"4 × 3, c’est 4 + (4 × 2). Donc fois(a, b) vaut a plus fois(a, b - 1). N’oublie pas l’arrêt.",c:"4 × 3, c’est 4 + (4 × 2). Donc fois(a, b) vaut a plus fois(a, b - 1). N’oublie pas l’arrêt."},
  erreur:"À chaque appel, on ajoute a une fois, et il reste b - 1 fois à faire.",ecart:([a,b],n)=>b&&n===a+b?"Tu as fait une seule addition. Il faut ajouter a autant de fois que le dit b.":b>1&&n===b*(b+1)/2?"Tu ajoutes b à chaque appel. C’est a qu’il faut ajouter, b sert seulement à compter.":b===0&&n===a?"Avec b = 0, on n’ajoute rien du tout : l’arrêt renvoie 0.":null})},
 paire:{notion:"ecrire-recursive",...mission(recursive("paire",{calculer:n=>n%2===0?1:0,cas:[[4],[7],[0],[1]]}),{titre:"Pair, sans calculer de reste",texte:"Écris paire(n), qui renvoie 1 si n est pair, et 0 sinon. Enlever 2 ne change pas la réponse : la fonction s’appelle elle-même jusqu’à 0 ou 1.",cas:[[4],[7],[0],[1]],
  solution:{js:"function paire(n) {\n  if (n === 0) {\n    return 1;\n  }\n  if (n === 1) {\n    return 0;\n  }\n  return paire(n - 2);\n}",python:"def paire(n):\n    if n == 0:\n        return 1\n    if n == 1:\n        return 0\n    return paire(n - 2)",c:"int paire(int n) {\n  if (n == 0) {\n    return 1;\n  }\n  if (n == 1) {\n    return 0;\n  }\n  return paire(n - 2);\n}"},
  piege:{js:"function paire(n) {\n  if (n < 2) {\n    return 1;\n  }\n  return paire(n - 2);\n}",python:"def paire(n):\n    if n < 2:\n        return 1\n    return paire(n - 2)",c:"int paire(int n) {\n  if (n < 2) {\n    return 1;\n  }\n  return paire(n - 2);\n}"},
  indice:{js:"Il faut deux arrêts : paire(0) renvoie 1, et paire(1) renvoie 0. Sinon, la réponse est celle de paire(n - 2).",python:"Il faut deux arrêts : paire(0) renvoie 1, et paire(1) renvoie 0. Sinon, la réponse est celle de paire(n - 2).",c:"Il faut deux arrêts : paire(0) renvoie 1, et paire(1) renvoie 0. Sinon, la réponse est celle de paire(n - 2)."},
  erreur:"En enlevant 2, un nombre impair passe de 1 à -1 sans jamais toucher 0. Il lui faut son propre arrêt.",ecart:([n],x)=>n%2===1&&x===1?n+" est impair. En enlevant 2 plusieurs fois, on arrive à 1, pas à 0 : que doit renvoyer paire(1) ?":n%2===0&&x===0?n+" est pair. En enlevant 2 plusieurs fois, on arrive à 0 : que doit renvoyer paire(0) ?":null})}
});
function recursion2(nom,arret,valeur,suite){return {js:`function ${nom}(a, b) {\n  if (${arret.replace("==","===")}) {\n    return ${valeur};\n  }\n  return ${suite};\n}`,python:`def ${nom}(a, b):\n    if ${arret}:\n        return ${valeur}\n    return ${suite}`,c:`int ${nom}(int a, int b) {\n  if (${arret}) {\n    return ${valeur};\n  }\n  return ${suite};\n}`};}

// La scène jouée par l'écran des leçons, dans la langue de la mission.
export function sceneMission(id){
 if(!Object.hasOwn(natives,id))return null;const {base,langue}=natives[id],m=missionsCode[base];
 return {...m,id,symboles:m.symboles[langue],exemple:()=>m.solution[langue]};
}

/* ---------- Brouillons : quitter une mission ne perd pas le code ---------- */
export const cleMissions="devlab-missions-v1";
export function lireBrouillons(stockage){
 let brut=null;try{brut=JSON.parse(stockage?.getItem(cleMissions)||"null");}catch{}
 return brut&&typeof brut==="object"&&!Array.isArray(brut)?Object.fromEntries(Object.entries(brut).filter(([k,v])=>Object.hasOwn(natives,k)&&typeof v==="string"&&v.length<=12000)):{};
}
// Un indice lu ou un essai raté : la mission reste faisable, mais elle ne prouve plus une réussite sans aide.
export const cleAidees="devlab-missions-aidees-v1";
export function lireAidees(stockage){let brut=null;try{brut=JSON.parse(stockage?.getItem(cleAidees)||"null");}catch{}return Array.isArray(brut)?[...new Set(brut.filter(k=>typeof k==="string"&&Object.hasOwn(natives,k)))]:[];}
export function noterAidee(stockage,id){const l=lireAidees(stockage);if(l.includes(id))return true;try{stockage.setItem(cleAidees,JSON.stringify([...l,id]));return true;}catch{return false;}}
export function ecrireBrouillon(stockage,id,code){try{stockage.setItem(cleMissions,JSON.stringify({...lireBrouillons(stockage),[id]:String(code).slice(0,12000)}));return true;}catch{return false;}}
