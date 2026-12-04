import {directory,languages} from "../essentiel/directory.mjs";
import {activityState,stateLabel,activity} from "../learning-engine/orchestrator.mjs";
import {missions} from "./game.mjs";
import {practiceVariants} from "./adaptive-tutor.mjs";
import {activityHref} from "../learning-engine/universal-applications.mjs";
const rows=directory(),byId=new Map(missions.map(q=>[q.id,q]));
export function pathModel(history=[],solved=[],language="c"){
 const wins=new Set(solved),chosen=rows.filter(r=>r.language===language).map(r=>{const s=activityState(history,r.id).status;return {...r,href:activityHref(r.id),status:s,label:stateLabel(s),quiz:wins.has(r.id),mode:activity(r.id).mode,alternatives:practiceVariants.filter(v=>v.activityId===r.id).length,hasQuiz:byId.has(r.id)};});
 const groups=[];for(const row of chosen){let group=groups.at(-1);if(group?.title!==row.group){group={title:row.group,items:[]};groups.push(group);}group.items.push(row);}
 const next=chosen.find(r=>r.status==="retry")||chosen.find(r=>r.status==="previous")||chosen.find(r=>r.status==="new")||null;
 return {language,title:languages.find(l=>l.id===language)?.title||"",groups,next,total:chosen.length,passed:chosen.filter(r=>r.status==="passed").length,manual:chosen.filter(r=>r.status==="practised").length,quiz:chosen.filter(r=>r.quiz).length};
}
export function coverage(){return {activities:rows.length,quizzes:rows.filter(r=>byId.has(r.id)).length,alternatives:rows.filter(r=>practiceVariants.some(v=>v.activityId===r.id)).length,practiceVariants:practiceVariants.length};}
