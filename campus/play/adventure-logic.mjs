import {projectMap,getCCases,jsChecks} from "../catalog.mjs";
import {normalized} from "../runner.mjs";
import {checkSuite} from "../learning-engine/orchestrator.mjs";
import {adventureById,adventures,foundationById} from "./adventure-catalog.mjs";
import {makeCases} from "../fondations/curriculum.mjs";
import {componentIds,assemblyStatus} from "../fondations/stock-project.mjs";
import {practiceById,submission,evaluatePractice} from "../labs/practice.mjs";
import {evidenceFor} from "../labs/practice-tutor.mjs";
export const project=projectMap["c-functions"], SESSION_KEY="devlab-play-adventure-c-v1";
const key=id=>id==="c-functions"?SESSION_KEY:"devlab-play-adventure-v1:"+id;
export function readSession(storage,id="c-functions"){const a=adventureById(id),p=projectMap[id];if(!a)return null;const starter=p?p.files[p.entry]:foundationById(id)?.starter??practiceById(id)?.starter;if(typeof starter!=="string")return null;let raw;try{raw=JSON.parse(storage.getItem(key(id)));}catch{}const source=typeof raw?.source==="string"&&raw.source.length<=12000?raw.source:starter;return {step:Number.isInteger(raw?.step)&&raw.step>=0&&raw.step<=3?raw.step:0,source,...(raw?.assisted===true?{assisted:true}:{}),...(componentIds.includes(id)&&source.trim()&&raw?.verifiedSource===source?{verifiedSource:source}:{}),...(id==="f39"&&typeof raw?.verifiedAssembly==="string"&&raw.verifiedAssembly.length<=12000?{verifiedAssembly:raw.verifiedAssembly}:{})};}
export function saveSession(storage,s,id="c-functions"){if(!adventureById(id)||!s||!Number.isInteger(s.step)||s.step<0||s.step>3||typeof s.source!=="string"||s.source.length>12000)return false;try{storage.setItem(key(id),JSON.stringify(s));return true;}catch{return false;}}
export function foundationAssembly(getSession){const code={},proof={};for(const id of componentIds){const s=getSession(id);if(s){code[id]=s.source;if(typeof s.verifiedSource==="string")proof[id]=s.verifiedSource;}}return assemblyStatus(code,proof);}
export function resumeSession(id,getSession){const s=getSession(id);if(id!=="f39"||!s||s.step!==3)return s;const a=foundationAssembly(getSession);return a.ready&&a.prefix===s.verifiedAssembly?s:{...s,step:2,verifiedAssembly:undefined};}
export function casesFor(source,id="c-functions",assembly=null){const a=adventureById(id);if(!a||typeof source!=="string"||!source.trim()||source.length>12000)return [];if(a.foundation){const l=foundationById(id);if(id==="f39"&&(!assembly?.ready||typeof assembly.prefix!=="string"))return [];const cases=makeCases(l,source,id==="f39"?assembly.prefix:"");return cases.some(c=>c.source.length>12000)?[]:cases;}const exercise=practiceById(id);if(exercise){try{return [{source:submission(exercise,source),label:"Résultat du laboratoire",expected:exercise.check.expected}];}catch{return [];}}if(a.language==="c")return getCCases(projectMap[id],source);if(a.language==="js")return jsChecks(projectMap[id]);return [];}
export function grade(source,result,id="c-functions",assembly=null){const a=adventureById(id),cases=casesFor(source,id,assembly);if(!a||!cases.length)return {status:"inconclusive",checks:[],error:""};const exercise=practiceById(id);if(exercise){const report=evaluatePractice(exercise,result);const checks=report.status==="inconclusive"?[]:[{label:"Résultat du laboratoire",ok:report.status==="passed",expected:JSON.stringify(report.expected),got:JSON.stringify(report.actual)}];const feedback=id==="python-total"&&report.status==="failed"?evidenceFor(exercise,report)?.message:null;return {status:report.status,checks,error:result?.error||report.message,...(feedback?{feedback}:{})};}const checks=a.language==="c"?cases.map((c,i)=>{const r=result?.results?.[i];return {label:c.name,ok:!!r?.ok&&r.exitCode===0&&normalized(r.stdout)===normalized(c.expected),expected:normalized(c.expected),got:normalized(r?.stdout)};}):result?.tests||[];return {...checkSuite(a.language,result,checks,cases.length),checks,error:result?.error||result?.results?.find(r=>!r.ok)?.stderr||""};}

export function firstFunctionFeedback(report){
 if(report.status==="failed"){
  const check=report.checks.find(item=>!item.ok);
  if(check){
   const passed=report.checks.filter(item=>item.ok).length;
   const missing=check.got==="undefined";
   const got=missing?"aucune valeur (undefined)":String(check.got??"").slice(0,120)||"une valeur vide";
   const next=missing?"Vérifie que la fonction renvoie le résultat avec return. Si tu utilises console.log, il affiche seulement la valeur.":"Reprends la ligne return. Remplace n par le nombre entre parenthèses et vérifie que le calcul donne son double.";
   return passed+" test"+(passed===1?" réussi":"s réussis")+" sur "+report.checks.length+". Commence par ce cas : "+check.label+".\nRésultat attendu : "+check.expected+". Résultat obtenu : "+got+".\n"+next+" Puis relance les tests.";
  }
 }
 const message=(report.error||"").split("\n",1)[0].slice(0,160);
 if(/^ReferenceError: doubler is not defined\b/.test(message))return "JavaScript ne trouve pas la fonction doubler. Vérifie que la première ligne déclare bien function doubler(n), puis relance les tests.";
 if(/^SyntaxError:/.test(message))return "JavaScript n’a pas pu lire ton code. Vérifie que chaque parenthèse et chaque accolade ouverte est refermée, puis relance les tests.\n"+message;
 return "Campus n’a pas pu terminer la vérification. Relance les tests."+(message?"\n"+message:"");
}

export function cartFailure(report){
 if(report.status!=="failed")return null;
 const check=report.checks.find(item=>!item.ok);
 if(!check)return null;
 const actual=String(check.got??"").slice(0,120)||"aucune valeur";
 const next=check.label==="Panier vide"
  ?"Avec un tableau vide, la boucle ne fait aucun tour. Vérifie la valeur de départ et ce que ta fonction renvoie."
  :"Suis les articles un par un. À chaque tour, compare le prix de l’article avec la valeur ajoutée à ton total.";
 return check.label+"\nRésultat attendu : "+check.expected+". Résultat obtenu : "+actual+".\n"+next+" Puis relance les tests.";
}

export function journey(storage,solved,getSession=id=>readSession(storage,id)){const wins=new Set(solved||[]);return adventures.map(a=>{const session=resumeSession(a.id,getSession),count=[a.id,a.puzzle.id,a.code.id].filter(id=>wins.has(id)).length;return {id:a.id,language:a.language,title:a.title,step:session.step,earned:count,complete:session.step===3};});}
