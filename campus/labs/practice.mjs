import {records} from "./practice-records.mjs";
import {activityOrder} from "../learning-engine/activity-levels.mjs";
const copy=x=>JSON.parse(JSON.stringify(x));
export function practiceList(language){return records.filter(x=>!language||x.language===language).sort(activityOrder).map(copy);}
export function practiceById(id){const x=records.find(x=>x.id===id);return x?copy(x):null;}
export function submission(exercise,code){if(typeof code!=="string")throw Error("Code invalide");const value=(exercise?.generated&&exercise.language==="sql"?exercise.check.prefix||"":"")+code+(exercise?.check?.suffix||"");if(value.length>16000)throw Error("Code trop long pour le test.");return value;}
export function evaluatePractice(exercise,result){
 if(!exercise||!result?.ok||result.truncated)return {status:"inconclusive",message:"Le test n’est pas terminé. Consulte le résultat d’exécution."};
 const check=exercise.check;let actual,expected=check.expected;
 if(check.kind==="python-output"||check.kind==="js-output")actual=String(result.output??"").replaceAll("\r\n","\n");
 else if(check.kind==="sql-rows"){actual=result.tables?.length===1?result.tables[0].values:null;}
 else return {status:"inconclusive",message:"Type de test indisponible."};
 const passed=JSON.stringify(actual)===JSON.stringify(expected);
 return {status:passed?"passed":"failed",message:passed?"Résultat attendu obtenu pour ce test.":"Le résultat diffère de celui demandé. Compare les deux et réessaie.",expected,actual};
}
