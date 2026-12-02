import {isLearningFailure} from "../learning-engine/explanation-engine.mjs";
import {cleanPreferences,ratePreference,chooseExplanation} from "../learning-engine/explanation-preferences.mjs";
const KEY="devlab-explanation-preferences-v1",seenByError=new Map();let active=null,preferences={};
try{preferences=cleanPreferences(JSON.parse(localStorage.getItem(KEY)||"{}"));}catch{}
export function hideExplanation(){active=null;const panel=document.getElementById("alternative-explanation");if(panel)panel.hidden=true;}
function advance(){if(!active)return;let seen=seenByError.get(active.key)||[];let choice=chooseExplanation(active.kind,preferences,seen);if(!choice)return;if(seen.includes(choice.id)){seen=[];choice=chooseExplanation(active.kind,preferences,seen);}seenByError.set(active.key,[...seen,choice.id]);active.choice=choice;active.rated=false;render();}
function render(){if(!active?.choice)return;const anchor=document.getElementById("test-explanation");if(!anchor)return;
 const choice=active.choice;let panel=document.getElementById("alternative-explanation");if(!panel){panel=document.createElement("section");panel.id="alternative-explanation";anchor.after(panel);}
 const title=document.createElement("h3"),body=document.createElement("p"),status=document.createElement("p");title.textContent=choice.title;body.textContent=choice.prompt;body.setAttribute("role","status");status.setAttribute("role","status");const buttons=[];
 function button(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",fn);buttons.push(b);return b;}
 function rate(helpful){if(!active||active.rated||active.choice!==choice)return;active.rated=true;preferences=ratePreference(preferences,active.kind,choice.id,helpful);try{localStorage.setItem(KEY,JSON.stringify(preferences));status.textContent="Préférence enregistrée sur cet appareil.";}catch{status.textContent="Préférence retenue pour cette session seulement.";}yes.disabled=no.disabled=true;}
 const yes=button("Cette méthode m’aide",()=>rate(true)),no=button("Pas encore compris",()=>{rate(false);advance();panel.querySelector("button")?.focus();}),other=button("Expliquer autrement",()=>{advance();panel.querySelector("button")?.focus();});panel.replaceChildren(title,body,...buttons,status);panel.hidden=false;
}
export function observeExplanation(id,event){if(!isLearningFailure(event)){if(event?.passed===true){seenByError.delete(id+":"+event.kind);hideExplanation();}return;}const key=id+":"+event.kind;active={kind:event.kind,key};advance();}
