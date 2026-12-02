import {explanationFor,isLearningFailure} from "../learning-engine/explanation-engine.mjs";
const attempts=new Map();let active=null;
export function hideExplanation(){active=null;const panel=document.getElementById("alternative-explanation");if(panel)panel.hidden=true;}
function render(){if(!active)return;const anchor=document.getElementById("test-explanation");if(!anchor)return;
 const choice=explanationFor(active.kind,active.index);if(!choice)return;
 let panel=document.getElementById("alternative-explanation");if(!panel){panel=document.createElement("section");panel.id="alternative-explanation";anchor.after(panel);}
 const title=document.createElement("h3"),body=document.createElement("p"),button=document.createElement("button");title.textContent=choice.title;body.textContent=choice.prompt;body.setAttribute("role","status");button.type="button";button.textContent="Expliquer autrement";button.addEventListener("click",()=>{active.index=(active.index+1)%choice.total;attempts.set(active.key,active.index+1);render();panel.querySelector("button")?.focus();});panel.replaceChildren(title,body,button);panel.hidden=false;
}
export function observeExplanation(id,event){if(!isLearningFailure(event)){if(event?.passed===true){attempts.delete(id+":"+event.kind);hideExplanation();}return;}
 const key=id+":"+event.kind,index=attempts.get(key)||0;active={kind:event.kind,key,index};attempts.set(key,index+1);render();}
