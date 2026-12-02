import {compareBehavior,explainBehavior} from "../learning-engine/logic-engine.mjs";
import {diagnose} from "../learning-engine/error-dna.mjs";
import {chooseExplanation,cleanPreferences,ratePreference} from "../learning-engine/explanation-preferences.mjs";
import {assess} from "../learning-engine/learning-dna.mjs";
import {practiceById} from "./practice.mjs";
export const PROGRESS_KEY="devlab-practice-observations-v1";
export const PREFERENCES_KEY="devlab-practice-explanations-v1";
const contexts={
 "python-leap":{trace:"Pour chaque année, note les restes des divisions par 4, 100 et 400, puis la décision.",boundary:"Compare 1900 et 2000 : elles sont toutes deux divisibles par 100 mais une seule par 400.",application:"Un calendrier doit savoir si février a 28 ou 29 jours."},
 "python-two-fer":{trace:"Observe le paramètre name lors des trois appels, dont celui sans argument.",boundary:"Compare un appel sans argument à un appel avec Alice. Le texte autour du prénom reste identique.",application:"Une application peut personnaliser un message de bienvenue selon le nom fourni."},
 "python-hello":{trace:"Suis la valeur renvoyée par hello() jusqu’à l’appel qui l’affiche.",boundary:"Compare une chaîne vide et une chaîne non vide. La casse et la ponctuation comptent.",application:"Une application peut retourner un message de bienvenue pour le réutiliser dans plusieurs écrans."},
 "python-stock":{trace:"Pour chaque quantité, note si elle est strictement inférieure à 5 et si elle doit être affichée.",boundary:"Compare 4, 5 et 6 : quelles valeurs doivent passer ?",application:"Un magasin utilise cette condition pour identifier les articles à commander."},
 "python-total":{trace:"Pour chaque appel, note les deux paramètres puis le résultat renvoyé. Ne confonds pas les valeurs des différents appels.",boundary:"Compare un panier vide et un panier contenant plusieurs articles. Que doit produire chaque appel ?",application:"Le calcul du prix d’une ligne de commande utilise ces deux paramètres."},
 "sql-stock":{trace:"Parcours les lignes de stock, applique le filtre, puis vérifie l’ordre des lignes retenues.",boundary:"Compare une quantité de 4 avec une quantité de 5. Vérifie aussi l’ordre croissant.",application:"Une liste de réapprovisionnement permet au commerçant de prioriser les stocks faibles."},
 "sql-total":{trace:"Note les quantités de chaque ligne, puis vérifie que le résultat contient une seule valeur agrégée.",boundary:"Imagine une ligne de quantité zéro : la somme doit rester identique.",application:"Un tableau de bord additionne les quantités pour connaître le nombre total d’articles."}
};
function show(v){return v===undefined?"aucune valeur":JSON.stringify(v)?.slice(0,200)||"aucune valeur";}
export function evidenceFor(exercise,report){
 if(!exercise||report?.status!=="failed")return null;
 const diagnosis=diagnose({kind:"test",passed:false});
 if(exercise.check.kind==="python-output"){
  const diff=compareBehavior(report.expected,report.actual,{strict:true});
  if(diff.status!=="mismatch")return null;
  return {family:diagnosis.family,message:explainBehavior(diff),position:diff.line,cause:null};
 }
 if(exercise.check.kind==="sql-rows"){
  const expected=report.expected,actual=report.actual;
  if(!Array.isArray(actual))return {family:diagnosis.family,message:"Une seule table de résultats est attendue. Vérifie le nombre de requêtes qui renvoient des résultats.",cause:null};
  for(let i=0;i<Math.max(expected.length,actual.length);i++){
   const e=expected[i],a=actual[i];
   if(!Array.isArray(e)||!Array.isArray(a))return {family:diagnosis.family,message:"Ligne de résultat "+(i+1)+" : attendu "+show(e)+", obtenu "+show(a)+". La cause reste à confirmer.",cause:null};
   for(let j=0;j<Math.max(e.length,a.length);j++)if(!Object.is(e[j],a[j]))return {family:diagnosis.family,message:"Ligne "+(i+1)+", colonne "+(j+1)+" : attendu "+show(e[j])+", obtenu "+show(a[j])+". La cause reste à confirmer.",cause:null};
  }
 }
 return null;
}
export function nextHelp(exercise,preferences,seen=[]){
 if(!exercise||!contexts[exercise.id])return null;
 const method=chooseExplanation("test",preferences,seen);
 return method?{...method,prompt:contexts[exercise.id][method.id]||method.prompt}:null;
}
export function readPreferences(storage){try{return cleanPreferences(JSON.parse(storage.getItem(PREFERENCES_KEY)||"{}"));}catch{return {};}}
export function saveRating(storage,preferences,method,helpful){
 const next=ratePreference(preferences,"test",method,helpful);
 try{storage.setItem(PREFERENCES_KEY,JSON.stringify(next));}catch{}
 return next;
}
export function cleanObservations(raw){
 if(!Array.isArray(raw))return [];
 return raw.slice(-200).filter(e=>e&&practiceById(e.exercise)&&typeof e.passed==="boolean"&&typeof e.assisted==="boolean").map(e=>({exercise:e.exercise,passed:e.passed,assisted:e.assisted}));
}
export function readObservations(storage){try{return cleanObservations(JSON.parse(storage.getItem(PROGRESS_KEY)||"[]"));}catch{return [];}}
export function recordObservation(storage,exercise,report,assisted){
 if(!exercise||!practiceById(exercise.id)||!["passed","failed"].includes(report?.status))return false;
 const events=readObservations(storage);events.push({exercise:exercise.id,passed:report.status==="passed",assisted:!!assisted});
 try{storage.setItem(PROGRESS_KEY,JSON.stringify(events.slice(-200)));return true;}catch{return false;}
}
export function practiceStatus(events,id){
 const relevant=cleanObservations(events).filter(e=>e.exercise===id);
 const assessment=assess(relevant.map(e=>({...e,kind:"test",concept:id})),id);
 return {attempts:relevant.length,state:assessment.status==="practice"?"passed":assessment.status==="difficulty-observed"?"retry":"new",label:assessment.status==="practice"?"Dernier test réussi":assessment.status==="difficulty-observed"?"À retravailler":"À découvrir",mastery:false};
}
