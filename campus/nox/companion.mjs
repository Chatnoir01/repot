import {createMapTraveler} from "./map-view.mjs";
import {noxMessage,motionAllowed} from "./model.mjs";
import {noxEventName,lastNox,lastNoxMessage} from "./events.mjs";
import {screenForHash} from "../play/screen-model.mjs";
const $=id=>document.getElementById(id);
const root=$("nox-companion"),avatar=root.querySelector(".nox-avatar"),poster=root.querySelector("img"),help=$("nox-help"),status=$("nox-status"),title=$("nox-title"),body=$("nox-body");
const motion=matchMedia("(prefers-reduced-motion: reduce)");
let scope=null,type="welcome",enabled=false,visible=false,viewer=null,epoch=0,busy=false,loadController=null,failed=false,suspended=false,guidedVoice=false;
const traveler=createMapTraveler(avatar,{reduced:()=>motion.matches,onMotion:moving=>{if(scope==="route")viewer?.play(moving?"Marche sur place":"Repos",moving?{speed:1.65,loop:true}:undefined);}});
const sceneVisible=()=>visible&&!root.hidden&&avatar.getClientRects().length>0;
function syncMotion(){
 const allowed=motionAllowed({enabled:!suspended,visible:sceneVisible(),foreground:!document.hidden,reducedMotion:motion.matches,busy});
 viewer?.setActive(allowed);
 if(allowed&&!enabled&&!failed)enable3D();
}
function display(typeNext,voice){
 type=typeNext;guidedVoice=!!voice;
 const message={...noxMessage(type),...voice};
 root.dataset.state=type;root.dataset.clip=message.clip;
 title.textContent=message.title;body.textContent=message.body;
 busy=type==="code-running";help.hidden=guidedVoice||scope==="home"||scope==="route"||type==="lesson"||type==="summary"||busy;viewer?.play(message.clip);syncMotion();
}
function assistance(){
 const tutor=$("play-adventure").hidden?$("play-tutor"):$("play-adventure").querySelector(".play-tutor");
 const action=tutor?.querySelector(".tutor-play-button");
 if(scope==="mission"&&action&&!action.disabled&&action.getClientRects().length){action.click();const panel=tutor.querySelector("[aria-label=\"Aide pédagogique\"]");panel?.scrollIntoView({block:"nearest",behavior:"auto"});return true;}
 if(scope==="studio"&&!$("btn-hint").disabled&&$("btn-hint").getClientRects().length){$("btn-hint").click();$("hint-output").scrollIntoView({block:"nearest",behavior:"auto"});return true;}
 return false;
}
function syncRoute(){
 const screen=screenForHash(location.hash),view=document.body.dataset.campusView;
 const next=view==="studio"?"studio":screen==="home"?"home":screen==="mission"?"mission":screen==="route"?"route":null;
 const slot=next&&$("nox-"+next+"-slot");
 if(!slot){traveler.detach(root);root.hidden=true;scope=null;syncMotion();return;}
 if(scope!==next){if(scope==="route")traveler.detach(root);scope=next;slot.append(root);display(next==="route"?"route":next==="home"?"welcome":lastNox(next)||(next==="studio"?"studio":"mission"),lastNoxMessage(next));}
 root.hidden=false;
 if(next==="route")traveler.update(document.querySelector("[data-skill-map]"));
 help.hidden=guidedVoice||next==="home"||next==="route"||type==="lesson"||type==="summary"||busy;syncMotion();
}
function setStatus(message){status.textContent=message;status.hidden=!message;}
function disable3D(message=""){
 epoch++;enabled=false;loadController?.abort();loadController=null;viewer?.dispose();viewer=null;
 poster.hidden=false;root.dataset.mode="image";setStatus(message);
}
async function enable3D(){
 enabled=true;const ticket=++epoch;const controller=new AbortController();loadController=controller;
 root.dataset.mode="loading";setStatus("Chargement du modèle 3D…");
 let instance;
 try{
  const {createNoxViewer}=await import("./viewer.bundle.mjs");
  if(ticket!==epoch)return;
  instance=await createNoxViewer(avatar,{signal:controller.signal,onLost:()=>{if(ticket===epoch){failed=true;disable3D("3D indisponible. Nox reste accessible en image.");}}});
  if(ticket!==epoch){instance.dispose();return;}
  viewer=instance;loadController=null;poster.hidden=true;root.dataset.mode="3d";setStatus("");viewer.play(scope==="route"&&document.querySelector("#nox-map-traveler[data-moving=true]")?"Marche sur place":noxMessage(type).clip,scope==="route"&&document.querySelector("#nox-map-traveler[data-moving=true]")?{speed:1.65,loop:true}:undefined);syncMotion();
 }catch{instance?.dispose();if(ticket===epoch){failed=true;disable3D("3D indisponible. Nox reste accessible en image.");}}
}
help.addEventListener("click",()=>{if(!assistance()){setStatus("Ouvre d’abord une mission ou une leçon pour accéder à son aide.");}});
document.addEventListener("campus-path-rendered",()=>{if(scope==="route")traveler.update(document.querySelector("[data-skill-map]"));});
window.addEventListener(noxEventName,e=>{if(e.detail.scope===scope)display(e.detail.type,e.detail.message);});
for(const name of ["hashchange","popstate","campus-screen-change"])window.addEventListener(name,syncRoute);
const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;syncMotion()},{threshold:.01});observer.observe(avatar);
document.addEventListener("visibilitychange",syncMotion);
motion.addEventListener("change",()=>{if(motion.matches){traveler.stop();disable3D();}else syncMotion();});
window.addEventListener("pagehide",()=>{suspended=true;disable3D();});
window.addEventListener("pageshow",()=>{suspended=false;syncRoute();});
syncRoute();
