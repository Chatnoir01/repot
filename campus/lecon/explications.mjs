// « Expliquer autrement » : changer de représentation, pas de vocabulaire. Contenu et choix, sans DOM.
// Les formulations et les déroulés sont ceux des leçons ; seuls les cas à comparer sont écrits ici.
import {lecons} from "./lecons.mjs";
import {competences} from "./entrainement.mjs";

export const formes=Object.freeze({pas:"Ligne par ligne",contraste:"Deux cas",schema:"En schéma",quotidien:"Au quotidien",precis:"Précisément"});
const nomFacon={schema:"En schéma",quotidien:"Au quotidien",precis:"Précisément"};

// `verif` : la notion d'entraînement qui fournit une question neuve. `cas` : deux jeux de données du même programme.
const idees={
 boite:{verif:"variable",cas:[[3,2],[3,7]],retenir:"Le programme est le même. Seul le nombre ajouté change, donc le contenu final de la boîte change aussi."},
 "idee-condition":{verif:"condition",cas:[[11],[12]],retenir:"À 11 ans, la condition est vraie : le bloc s’exécute. À 12 ans, 12 n’est pas plus petit que 12 : le bloc est sauté."},
 "idee-logique":{verif:"logique",cas:[[10,1],[10,0]],retenir:"L’âge est le même. Sans billet, une des deux conditions est fausse, et « et » ne laisse plus passer."},
 "idee-reste":{verif:"reste",codes:[{code:{js:"17 % 5",python:"17 % 5",c:"17 % 5"},effet:"Vaut 2. Trois groupes de 5 font 15, et il reste 2."},{code:{js:"15 % 5",python:"15 % 5",c:"15 % 5"},effet:"Vaut 0. Trois groupes de 5 font exactement 15 : rien ne reste."}],retenir:"Le reste dit ce qui dépasse. S’il vaut 0, la division tombe juste : le nombre est un multiple."},
 idee:{verif:"boucle",cas:[[12,5,8,3],[0,0,0,3]],retenir:"Il y a quatre tours dans les deux cas, même quand on ajoute 0. C’est le nombre de cases qui décide, pas leur contenu."},
 "idee-tantque":{verif:"tantque",cas:[[2,6],[20,6]],retenir:"Le test vient avant le premier tour. Si la condition est déjà fausse, le bloc ne s’exécute jamais."},
 "idee-fonction":{verif:"fonction",cas:[[4],[0]],retenir:"La fonction n’a pas changé. Elle refait le même calcul avec la valeur qu’on lui donne."},
 "idee-pile":{verif:"pile",cas:[[3],[1]],retenir:"Les mêmes cadres se posent dans le même ordre. Seul le contenu de leurs boîtes change."},
 "idee-recursion":{verif:"pile",trace:"suivre-somme",cas:[[3],[0]],retenir:"Avec 3, la fonction se rappelle jusqu’à 0. Avec 0, la condition d’arrêt est vraie tout de suite : aucun nouvel appel."},
 "idee-pointeur":{verif:"pointeur",cas:[[5],[0]],retenir:"La flèche vise toujours la première case. Ce qu’on y trouve change, l’endroit non."},
 "idee-adresse":{verif:"pointeur",codes:[{code:{c:"ajouter(score);"},effet:"Donne une copie de la valeur. La fonction ne sait pas où se trouve score."},{code:{c:"ajouter(&score);"},effet:"Donne l’endroit où se trouve score. La fonction peut le changer avec *n."}],retenir:"Une valeur dit combien. Une adresse dit où."},
 "idee-texte":{verif:"lettre",cas:[[0],[4]],retenir:"La première lettre est dans la case 0. Un mot de 5 lettres finit donc à la case 4."},
 egalite:{codes:[{code:{js:"lettre = \"a\";",python:"lettre = \"a\"",c:"lettre = 'a';"},effet:"Range un a dans lettre. Ce qu’il y avait avant est perdu."},{code:{js:"lettre === \"a\"",python:"lettre == \"a\"",c:"lettre == 'a'"},effet:"Demande si lettre contient un a. La réponse est vrai ou faux, et rien ne change."}],retenir:"Ranger modifie la variable. Comparer la regarde seulement."},
 "idee-liste":{verif:"suivre-liste",cas:[[3,8],[3,20]],retenir:"La valeur ajoutée arrive au bout. Les autres cases ne bougent pas."},
 "idee-objet":{verif:"objet",cas:[[12,4],[12,1]],retenir:"Le prix est le même dans les deux fiches. Changer le stock ne touche pas aux autres champs."},
 "idee-sql":{verif:"trier",cas:[[5],[1]],retenir:"La table est la même. La condition est testée sur chaque ligne et décide lesquelles restent."},
 "idee-balise":{verif:"balise",pages:[{html:"<h1>Menu</h1>\n<p>Une soupe</p>",css:""},{html:"<p>Menu</p>\n<p>Une soupe</p>",css:""}],montre:"html",retenir:"Le texte est identique. La balise dit ce qu’il est : un titre ou un paragraphe."},
 "idee-css":{verif:"selecteur",pages:[{html:"<p>Soupe</p>\n<p class=\"prix\">6 €</p>",css:"p {\n  color: green;\n}"},{html:"<p>Soupe</p>\n<p class=\"prix\">6 €</p>",css:".prix {\n  color: green;\n}"}],montre:"css",retenir:"La page est la même. Sans point, on vise tous les paragraphes. Avec un point, seulement ceux qui portent la classe."}
};
export const casCompares=Object.freeze(idees);

// Dans une leçon à deux idées, la dernière idée vue s'applique, sauf ici.
const ideeScene={"web/ranger-liste":"idee-balise","web/seul-page":"idee-balise","pointeurs/copier-case":"idee-pointeur","pointeurs/seul-remise":"idee-pointeur"};
const ideeNotion={reste:"idee-reste","ecrire-recursive":"idee-recursion","ecrire-texte":"egalite",selecteur:"idee-css","ecrire-css":"idee-css"};
// Ces notions d'entraînement ont une question plus proche de l'erreur que celle de l'idée.
const verifNotion=new Set(["comparer","case"]);

function idee(lecon,scene,notion){
 const scenes=lecons[lecon].scenes,trouver=id=>scenes.find(s=>s.id===id);
 const voulue=notion?ideeNotion[notion]:ideeScene[lecon+"/"+scene];if(voulue)return trouver(voulue);
 const rang=notion?-1:scenes.findIndex(s=>s.id===scene),avant=scenes.slice(0,Math.max(0,rang)).filter(s=>s.type==="expliquer");
 return avant.at(-1)||scenes.find(s=>s.type==="expliquer");
}
const lecture=new Set(["choix","saisie","case","lignes","tri"]);

// Lire de travers se corrige d'abord en suivant ; écrire de travers, en comparant. Ensuite, ce qui a déjà aidé passe devant.
export function ordre(type,gouts={}){
 const base=lecture.has(type)?["pas","contraste","schema","quotidien","precis"]:["contraste","pas","precis","schema","quotidien"];
 return base.map((f,i)=>[f,i]).sort((a,b)=>(gouts[b[0]]||0)-(gouts[a[0]]||0)||a[1]-b[1]).map(x=>x[0]);
}

export function explicationsPour({lecon=null,scene=null,notion=null,type="",gouts={}}={}){
 const id=notion?competences[notion]?.lecon:lecon;if(!id||!Object.hasOwn(lecons,id))return null;
 const source=idee(id,scene,notion),plus=idees[source.id],textes=Object.fromEntries(Object.entries(nomFacon).map(([f,nom])=>[f,source.facons.find(x=>x[0]===nom)[1]]));
 // Le déroulé de la leçon montre l'idée principale : il n'aide pas pour « ranger ou comparer ».
 const trace=plus.cas?lecons[id].scenes.find(s=>s.type==="trace"&&(!plus.trace||s.id===plus.trace)):null;
 return {lecon:id,source,titre:source.titre,textes,trace,contraste:plus,verif:verifNotion.has(notion)?notion:plus.verif||null,formes:ordre(type,gouts).filter(f=>f!=="pas"||trace)};
}

// En C, l'enveloppe est la même dans les deux cas : on la retire pour que l'œil trouve la différence.
export function sansEnveloppe(code){
 const m=code.findIndex(l=>l.texte.startsWith("int main("));if(m<0)return code;
 return [...code.slice(0,m).filter(l=>l.texte.trim()&&!l.texte.startsWith("#include")),...code.slice(m+1,-1).filter(l=>l.texte.trim()!=="return 0;").map(l=>({...l,texte:l.texte.replace(/^ {2}/,"")}))];
}
// Les deux exécutions du même programme : lignes sautées dans un cas et pas dans l'autre, et ce qui s'affiche.
export function comparer(trace,cas,langage){
 const vues=cas.map(v=>trace.trace(v,langage)),cles=vues.map(t=>new Set(t.map(p=>p.cle)));
 return cas.map((v,i)=>({valeurs:v,code:sansEnveloppe(trace.code(langage)(v)),sautees:[...cles[1-i]].filter(k=>!cles[i].has(k)),sortie:vues[i].at(-1).sortie}));
}

export const cleExplications="devlab-explications-v1";
export function lireGouts(stockage){
 let brut=null;try{brut=JSON.parse(stockage?.getItem(cleExplications)||"null");}catch{}
 return Object.fromEntries(Object.keys(formes).filter(f=>Number.isInteger(brut?.[f])&&brut[f]>0&&brut[f]<=99).map(f=>[f,brut[f]]));
}
export function noterGout(stockage,gouts,forme){
 if(!Object.hasOwn(formes,forme))return gouts;const suite={...gouts,[forme]:Math.min(99,(gouts[forme]||0)+1)};
 try{stockage.setItem(cleExplications,JSON.stringify(suite));}catch{}return suite;
}
