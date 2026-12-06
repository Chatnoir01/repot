import {generatedCount,generatedPractice} from "./generated-practice.mjs";
import {position} from "./course-navigation.mjs";
// Local formative exercise: no XP, observations, storage, or code execution.
export function formativeQuestion(id,approach,attempt=0){
 const count=generatedCount(id);
 if(!count)return null;
 const salt=[...id].reduce((n,ch)=>(n*31+ch.charCodeAt(0))%count,0);
 const seed=(salt+17+position(approach,5)*47+position(attempt,count)*31)%count;
 return generatedPractice(id,seed);
}
export function formativeResult(question,choice){
 if(!question||!Number.isInteger(choice)||choice<0||choice>=question.options.length)return null;
 return {correct:choice===question.correct,answer:question.options[question.correct],explanation:question.explanation};
}
export function createFormativeMemory(){
 const records=new Map();
 const get=teacher=>records.get(teacher)||{attempt:0,choice:null,checked:false};
 return {get,choose(teacher,choice,question){const previous=get(teacher);if(previous.checked||!formativeResult(question,choice))return previous;const next={...previous,choice};records.set(teacher,next);return next;},
 check(teacher,question){const previous=get(teacher);if(previous.checked||!formativeResult(question,previous.choice))return previous;const next={...previous,checked:true};records.set(teacher,next);return next;},
 next(teacher){const next={attempt:(get(teacher).attempt+1)%256,choice:null,checked:false};records.set(teacher,next);return next;}};
}
