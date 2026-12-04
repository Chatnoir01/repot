// Original, bounded teaching content. No LLM, eval or arbitrary code generation.
import {missions} from "./game.mjs";
import {lessons} from "../fondations/curriculum.mjs";
import {trainingLessons} from "../fondations/training.mjs";
import {getGuidedLesson} from "../learning.mjs";
import {chooseExplanation,cleanPreferences,ratePreference} from "../learning-engine/explanation-preferences.mjs";
export const PREF_KEY="devlab-explanation-preferences-v1";
const canonical=new Map(missions.map(q=>[q.id,q]));
const curriculum=new Map([...lessons,...trainingLessons].map(l=>[l.id,l]));
export function preferences(storage){try{return cleanPreferences(JSON.parse(storage.getItem(PREF_KEY)||"{}"));}catch{return {};}}
export function savePreference(storage,previous,kind,id,helpful){const disk=preferences(storage);const merged={...previous,...disk};const next=ratePreference(merged,kind,id,helpful);let saved=false;try{storage.setItem(PREF_KEY,JSON.stringify(next));saved=true;}catch{}return {preferences:next,saved};}
const content={
 f08:{simple:"Une affectation remplace le contenu d’une variable. += ajoute une quantité à sa valeur actuelle, puis conserve le résultat.",analogy:"Pense à un compteur de points : après un gain, il garde son nom mais sa valeur augmente.",trace:"Exemple différent : points = 2, puis points += 4. Avant : 2. Calcul : 2 + 4. Après : 6.",contrast:"Avec points = 2, points = 4 remplace 2 par 4 ; points += 4 ajoute 4 à 2. Ce ne sont pas les mêmes opérations."},
 f14:{simple:"for réunit le départ, la condition de continuation et la mise à jour. La condition est vérifiée avant chaque passage.",analogy:"Imagine un compteur de tours. Avant chaque tour, regarde si tu as atteint la limite ; après le tour, augmente le compteur.",trace:"Exemple différent : i part de 1, i < 4, i++. Les tests donnent vrai pour 1, 2 et 3, puis faux pour 4.",contrast:"Pour i = 1, la condition i < 4 autorise 1, 2, 3. Avec i <= 4, elle autorise aussi 4. Un seul symbole change le dernier passage."},
 "c-functions":{simple:"Une fonction reçoit des paramètres et renvoie un résultat. Tester plusieurs entrées vérifie que la règle fonctionne au-delà d’un exemple.",analogy:"Une fonction est comme une machine : tu introduis une valeur, elle applique une règle puis te rend un résultat.",trace:"Pour int tripler(int n) { return n * 3; }, tripler(2) reçoit 2 et renvoie 6. tripler(-1) reçoit -1 et renvoie -3.",contrast:"Une fonction qui renvoie toujours 6 peut réussir un seul test, mais échoue pour une autre entrée. Une règle utilisant le paramètre s’adapte."},
 "js-first":{simple:"Une fonction JavaScript reçoit une valeur dans son paramètre. return transmet le résultat à l’appelant.",analogy:"Une recette garde les mêmes instructions, même lorsque la quantité de départ change.",trace:"Pour function tripler(n) { return n * 3; }, tripler(4) donne 12 et tripler(0) donne 0.",contrast:"console.log affiche une valeur, tandis que return la remet au code qui appelle la fonction. Une fonction peut faire les deux, mais les rôles sont différents."}
};
function context(id,method){const c=content[id],l=curriculum.get(id),g=getGuidedLesson(id);
 if(c){const key=({prediction:"simple",trace:"trace","self-explain":"analogy",contrast:"contrast",application:"analogy",evidence:"simple",boundary:"contrast",isolation:"trace"})[method];return c[key]||c.simple;}
 if(method==="self-explain"||method==="application")return l?.analogy||g?.analogy||"";
 if(method==="trace"&&Array.isArray(l?.trace))return l.trace.map(t=>t.caption+" : "+Object.entries(t.vars||{}).map(([k,v])=>k+" = "+v).join(", ")).join("\n");
 if(method==="trace"&&g?.walkthrough)return g.walkthrough.map(t=>t.code+" — "+t.explain).join("\n");
 if(method==="prediction"||method==="evidence")return l?.concept||g?.story||"";
 return "";
}
export function nextHelp(id,kind,prefs,seen=[]){if(!canonical.has(id))return null;const m=chooseExplanation(kind,prefs,seen);if(!m)return null;const body=context(id,m.id);return {...m,body:body||m.prompt,specific:Boolean(body)};}
const variants=[];
function add(activityId,key,code,question,options,correct,explanation){variants.push(Object.freeze({id:activityId+":practice:"+key+":v1",activityId,code,question,options:Object.freeze(options),correct,explanation}));}
for(const [start,inc] of [[2,6],[9,4],[12,3]]){const value=start+inc;add("f08",start+"-"+inc,"int points = "+start+";\npoints += "+inc+";","Quelle est la nouvelle valeur de points ?",[String(value),String(start),String(inc)],0,"On lit "+start+", on ajoute "+inc+", puis on stocke "+value+".");}
add("f08","transfer","int stock = 12;\nstock += 5;\nstock -= 3;","Après une livraison de 5 et une vente de 3, quel est le stock ?",["14","20","9"],0,"12 + 5 = 17, puis 17 - 3 = 14.");
for(const [start,end] of [[0,5],[2,6],[1,7]]){const n=end-start;add("f14",start+"-"+end,"int i;\nfor (i = "+start+"; i < "+end+"; i++) {\n    printf(\"%d \", i);\n}","Combien de passages dans cette boucle ?",[String(n-1),String(n),String(n+1)],1,"Les valeurs vont de "+start+" à "+(end-1)+", soit "+n+" passages.");}
add("f14","transfer","int colis;\nfor (colis = 1; colis <= 4; colis++) {\n    printf(\"Expédition\\n\");\n}","Combien de colis sont expédiés ?",["3","5","4"],2,"Avec <=, les colis 1, 2, 3 et 4 sont inclus.");
for(const [id,lang] of [["c-functions","c"],["js-first","js"]])for(const n of [4,-2,0]){const value=n*3;add(id,String(n),lang==="c"?"int tripler(int n) { return n * 3; }\n/* appel : tripler("+n+") */":"function tripler(n) { return n * 3; }\ntripler("+n+");","Que renvoie tripler("+n+") ?",[String(value+1),String(value),String(value-1)],1,"Le paramètre vaut "+n+" ; la fonction renvoie "+n+" × 3 = "+value+".");}
export const practiceVariants=Object.freeze(variants);
export function alternate(id,seen=[]){const all=practiceVariants.filter(v=>v.activityId===id);return all.find(v=>!seen.includes(v.id))||all[0]||null;}
export function checkPractice(id,choice){const q=practiceVariants.find(v=>v.id===id);return q&&Number.isInteger(choice)&&choice>=0&&choice<q.options.length?{correct:choice===q.correct,explanation:q.explanation}:null;}
