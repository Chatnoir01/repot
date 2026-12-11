// Editorial difficulty describes the task, not a learner's proficiency.
import {objectiveIds,objectiveFor} from "../play/mission-objectives.mjs";

export const levels=Object.freeze([
 Object.freeze({id:"intro",label:"Découverte",description:"Une première notion, expliquée pas à pas."}),
 Object.freeze({id:"practice",label:"Application",description:"Combiner ou réutiliser des notions déjà vues."}),
 Object.freeze({id:"advanced",label:"Approfondissement",description:"Plusieurs notions, cas limites ou projet intégré."})
]);
const groups={
 intro:["f01","f02","f03","f04","f05","f06","f07","f08","f09","c-hello","js-first","python-hello","python-total","python-two-fer","sql-stock","web-hero"],
 practice:["f10","f11","f12","f13","f14","f15","f16","f17","f18","f19","f20","f21","f22","f23","f24","f25","f26","f27","f28","f29","f30","c-functions","c-budget","c-arrays","js-access","js-cart","js-scores","js-two-fer","js-reverse-string","js-leap","js-rain-drops","js-high-scores","js-darts","js-hamming","js-diff-squares","js-resistor-color","js-resistor-color-duo","js-pangram","js-collatz","python-stock","python-leap","python-raindrops","python-collatz","python-isogram","python-pangram","python-rna-transcription","python-acronym","python-bob","python-triangle","python-sum-of-multiples","python-matching-brackets","python-perfect-numbers","python-armstrong","python-hamming","python-difference-of-squares","python-anagram","sql-top","sql-total","sql-max","sql-range","sql-average","sql-count-low","sql-like","sql-in","sql-min","sql-out-of-stock","sql-between","sql-case","web-cards","web-profile"],
 advanced:["f31","f32","f33","f35","f36","f37","f38","f39","web-dashboard"]
};
const byId=new Map();
for(const {id:level} of levels)for(const id of groups[level]){
 if(byId.has(id)||!objectiveFor(id))throw Error("Invalid activity level: "+id);
 byId.set(id,level);
}
if(byId.size!==objectiveIds.length)throw Error("Incomplete activity levels");
const order=new Map(objectiveIds.map((id,index)=>[id,index]));
export const levelFor=id=>byId.get(id)||null;
export const levelLabel=id=>levels.find(l=>l.id===id)?.label||"";
export const activityOrder=(a,b)=>(order.get(a.id)??Infinity)-(order.get(b.id)??Infinity);
export function prerequisitesFor(id){return objectiveFor(id)?.prerequisites||[];}
