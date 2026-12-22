// Exécute une liste de programmes complets avec les moteurs existants et rend toujours
// la même forme : {ok, resultats:[{ok, sortie, erreur}], erreur}. Aucun résultat n'est simulé.
import {runJavaScript,runCWorker,normalized} from "../runner.mjs";
import {runLab} from "../labs/sandbox.mjs";

const debut="<<<campus-cas>>>",faute="<<<campus-erreur>>>";
export function groupePython(sources){
 return "import json\nfor _source in json.loads("+JSON.stringify(JSON.stringify(sources))+"):\n    print("+JSON.stringify(debut)+")\n    try:\n        exec(compile(_source, 'programme.py', 'exec'), {})\n    except Exception as _e:\n        print("+JSON.stringify(faute)+" + type(_e).__name__ + ': ' + str(_e))\n";
}
export function lireGroupePython(texte,nombre){
 const parts=String(texte).split(debut+"\n").slice(1);
 if(parts.length!==nombre)return null;
 return parts.map(p=>{const i=p.indexOf(faute);return i<0?{ok:true,sortie:normalized(p),erreur:""}:{ok:false,sortie:normalized(p.slice(0,i)),erreur:normalized(p.slice(i+faute.length))};});
}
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
  const r=await runCWorker(sources.map((source,i)=>({name:"cas "+(i+1),source:source+"\n",stdin:""})),30000,signal);
  return r.ok?{ok:true,resultats:r.results.map(x=>({ok:x.ok,sortie:normalized(x.stdout),erreur:x.ok?"":String(x.stderr||"Erreur du compilateur.").split("\n").slice(0,3).join("\n")}))}:{ok:false,resultats:[],erreur:r.error};
 }
 surPhase("Python démarre. Le premier lancement télécharge le moteur, cela peut prendre une minute.");
 const r=await runLab(cadre,"python",groupePython(sources),{signal,onPhase:()=>surPhase("Ton programme tourne…")});
 const resultats=r.ok&&!r.truncated?lireGroupePython(r.output,sources.length):null;
 return resultats?{ok:true,resultats}:{ok:false,resultats:[],erreur:r.error||"Le moteur Python n’a pas rendu un résultat complet."};
}
// Les messages bruts restent visibles ; cette phrase dit seulement quoi regarder en premier.
export function expliquerErreur(erreur){
 const e=String(erreur);
 let m=e.match(/ReferenceError: ([\w$]+) is not defined/)||e.match(/NameError: name '(\w+)' is not defined/);
 if(m)return `Le nom « ${m[1]} » n’existe pas à cet endroit. Vérifie son orthographe et qu’il est créé avant d’être utilisé.`;
 if(/IndentationError/.test(e))return "Il y a un problème de décalage. En Python, les lignes qui sont dans la boucle commencent par 4 espaces.";
 if(/IndexError/.test(e))return "Le programme demande une case qui n’existe pas. La dernière case porte le numéro taille moins 1.";
 if(/Assignment to constant/.test(e))return "Tu essaies de changer une valeur créée avec const. Utilise let pour une valeur qui change.";
 if(/has already been declared/.test(e))return "Ce nom existe déjà. Pour changer sa valeur, n’écris pas let une deuxième fois.";
 if(/SyntaxError|expected|parse|syntax/i.test(e))return "L’ordinateur n’arrive pas à lire une ligne. Cherche une parenthèse, une accolade ou un signe oublié.";
 if(/Temps/.test(e))return "Le programme ne s’arrêtait pas. Vérifie que i augmente et que la condition finit par devenir fausse.";
 return "Le programme s’est arrêté avant la fin. Lis le message, puis regarde la ligne concernée.";
}
