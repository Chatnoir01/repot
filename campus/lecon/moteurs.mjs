// Exécute une liste de programmes complets avec les moteurs existants et rend toujours
// la même forme : {ok, resultats:[{ok, sortie, erreur}], erreur}. Aucun résultat n'est simulé.
import {runJavaScript,runCWorker,normalized} from "../runner.mjs";
import {runLab} from "../labs/sandbox.mjs";
import {formaterTable} from "./lecons-donnees.mjs";

const debut="<<<campus-cas>>>",faute="<<<campus-erreur>>>";
export function groupePython(sources){
 return "import json\nfor _source in json.loads("+JSON.stringify(JSON.stringify(sources))+"):\n    print("+JSON.stringify(debut)+")\n    try:\n        exec(compile(_source, 'programme.py', 'exec'), {})\n    except Exception as _e:\n        print("+JSON.stringify(faute)+" + type(_e).__name__ + ': ' + str(_e))\n";
}
export function lireGroupePython(texte,nombre){
 const parts=String(texte).split(debut+"\n").slice(1);
 if(parts.length!==nombre)return null;
 return parts.map(p=>{const i=p.indexOf(faute);return i<0?{ok:true,sortie:normalized(p),erreur:""}:{ok:false,sortie:normalized(p.slice(0,i)),erreur:normalized(p.slice(i+faute.length))};});
}
// Un programme qui dépasse le temps est l’erreur de l’élève, pas une panne du moteur.
export const sansFin=r=>!r.ok&&/^Temps/.test(String(r.error));
// Le compilateur C embarqué ignore la taille d'un int dans p + 1 : le résultat serait faux. On refuse au lieu de l'afficher.
export function pointeurDecale(source){
 const net=String(source).replace(/\/\*[\s\S]*?\*\//g," ").replace(/\/\/.*/g," ").replace(/"(?:[^"\\\n]|\\.)*"/g,'""').replace(/'(?:[^'\\\n]|\\.)*'/g,"0");
 // Fonction par fonction : le même nom peut être un simple entier ailleurs.
 for(const bloc of net.split(/\n\}/)){
  const noms=new Set([...bloc.matchAll(/\bint\s*\*\s*(\w+)/g),...bloc.matchAll(/\bint\s+(\w+)\s*\[/g)].map(m=>m[1]));
  for(const n of noms)if(new RegExp("(?:\\+\\+|--)\\s*"+n+"\\b(?!\\s*\\[)|\\b"+n+"\\s*(?:\\+\\+|--)|(?<!\\*\\s*)\\b"+n+"\\s*[+-]|[+]\\s*"+n+"\\b(?!\\s*[\\[(])").test(bloc))return n;
 }
 return null;
}
const tousArretes=(sources,erreur)=>({ok:true,resultats:sources.map(()=>({ok:false,sortie:"",erreur}))});
export async function executer(cadre,langage,sources,{signal,surPhase=()=>{}}={}){
 if(langage==="js"){
  const resultats=[];
  for(const source of sources){
   const r=await runJavaScript(cadre,source,[],3500,signal);
   resultats.push({ok:r.ok,sortie:normalized(r.output),erreur:r.ok?"":String(r.error||"").split("\n")[0]});
   if(signal?.aborted)break;
  }
  return {ok:true,resultats};
 }
 if(langage==="c"){
  const decales=sources.map(pointeurDecale),nom=decales.find(Boolean);
  if(nom)return tousArretes(sources,"Campus : le petit moteur C ne sait pas avancer un pointeur ("+nom+" + 1).");
  const r=await runCWorker(sources.map((source,i)=>({name:"cas "+(i+1),source:source+"\n",stdin:""})),30000,signal);
  if(sansFin(r))return tousArretes(sources,r.error);
  return r.ok?{ok:true,resultats:r.results.map(x=>({ok:x.ok,sortie:normalized(x.stdout),erreur:x.ok?"":String(x.stderr||"Erreur du compilateur.").split("\n").slice(0,3).join("\n")}))}:{ok:false,resultats:[],erreur:r.error};
 }
 if(langage==="sql"){
  const resultats=[];
  for(const source of sources){
   // Avant « running », l’échec vient du chargement ; après, il vient de la requête.
   let lancee=false;surPhase("La base de données démarre…");
   const r=await runLab(cadre,"sql",source,{signal,onPhase:()=>{lancee=true;}});
   if(signal?.aborted||!r.ok&&!lancee)return {ok:false,resultats:[],erreur:r.error};
   resultats.push({ok:r.ok,sortie:r.ok?normalized(formaterTable(r.tables.at(-1))):"",erreur:r.ok?"":r.error});
  }
  return {ok:true,resultats};
 }
 surPhase("Python démarre. Le premier lancement télécharge le moteur, cela peut prendre une minute.");
 const r=await runLab(cadre,"python",groupePython(sources),{signal,onPhase:()=>surPhase("Ton programme tourne…")});
 if(sansFin(r))return tousArretes(sources,r.error);
 const resultats=r.ok&&!r.truncated?lireGroupePython(r.output,sources.length):null;
 return resultats?{ok:true,resultats}:{ok:false,resultats:[],erreur:r.error||"Le moteur Python n’a pas rendu un résultat complet."};
}
// Les messages bruts restent visibles ; cette phrase dit seulement quoi regarder en premier.
export function expliquerErreur(erreur){
 const e=String(erreur);
 let m=e.match(/ReferenceError: ([\w$]+) is not defined/)||e.match(/NameError: name '(\w+)' is not defined/);
 if(m)return `Le nom « ${m[1]} » n’existe pas à cet endroit. Vérifie son orthographe et qu’il est créé avant d’être utilisé.`;
 if((m=e.match(/KeyError: '(\w+)'/)))return `L’objet n’a pas de clé « ${m[1]} ». Vérifie son nom, lettre par lettre.`;
 if((m=e.match(/'dict' object has no attribute '(\w+)'/)))return `En Python, un champ se lit avec des crochets et des guillemets : ["${m[1]}"].`;
 if(/'list' object has no attribute '(push|add)'/.test(e))return "En Python, on ajoute à la fin d’une liste avec append.";
 if(/'str' object does not support item assignment/.test(e))return "En Python, on ne peut pas changer une lettre dans un texte. On peut seulement la lire.";
 if((m=e.match(/ne sait pas avancer un pointeur \((\w+) /)))return `Ton idée peut être juste, mais ce moteur donnerait un résultat faux. Utilise une case numérotée : ${m[1]}[i].`;
 if(/cannot take address/.test(e))return "Le signe & est du vrai C, mais ce petit moteur ne sait pas encore le lancer. Utilise un tableau d’une case : son nom est déjà une adresse.";
 if(/unknown struct field/.test(e))return "Ce champ n’existe pas dans la structure. Vérifie son nom, lettre par lettre.";
 if(/no such column: (nom|quantite)$/.test(e))return "La requête ne dit pas dans quelle table chercher. Ajoute FROM stock.";
 if((m=e.match(/no such column: (\S+)/)))return `La table n’a pas de colonne « ${m[1]} ». Ses colonnes sont nom et quantite.`;
 if((m=e.match(/no such table: (\S+)/)))return `Il n’y a pas de table « ${m[1]} ». Ici, elle s’appelle stock.`;
 if((m=e.match(/near "([^"]*)": syntax error/)))return `La requête bloque près de « ${m[1]} ». Vérifie le mot juste avant, et l’ordre SELECT, FROM, WHERE, ORDER BY.`;
 if(/incomplete input/.test(e))return "La requête n’est pas finie. Il manque peut-être une valeur ou une parenthèse.";
 if(/IndentationError/.test(e))return "Il y a un problème de décalage. En Python, les lignes à l’intérieur d’un bloc (condition, boucle, fonction) commencent par 4 espaces.";
 if(/IndexError/.test(e))return "Le programme demande une case qui n’existe pas. La dernière case porte le numéro taille moins 1.";
 if(/RecursionError|call stack|stack overflow/i.test(e))return "La fonction s’appelle elle-même sans jamais s’arrêter. Vérifie quelle fonction tu appelles.";
 if(/is not a function|not callable/.test(e))return "Tu utilises des parenthèses après quelque chose qui n’est pas une fonction.";
 if(/Cannot read properties of undefined/.test(e))return "Tu lis un champ dans quelque chose qui n’existe pas. Vérifie le numéro de la case, ou le nom de l’objet.";
 if(/Assignment to constant/.test(e))return "Tu essaies de changer une valeur créée avec const. Utilise let pour une valeur qui change.";
 if(/has already been declared/.test(e))return "Ce nom existe déjà. Pour changer sa valeur, n’écris pas let une deuxième fois.";
 if(/SyntaxError|expected|parse|syntax/i.test(e))return "L’ordinateur n’arrive pas à lire une ligne. Cherche une parenthèse, une accolade ou un signe oublié.";
 if(/Temps/.test(e))return "Le programme semble ne jamais s’arrêter. Vérifie que la valeur testée change à chaque tour et que la condition finit par devenir fausse.";
 return "Le programme s’est arrêté avant la fin. Lis le message, puis regarde la ligne concernée.";
}
