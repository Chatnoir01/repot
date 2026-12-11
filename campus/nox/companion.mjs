import {createMapTraveler} from "./map-view.mjs";
import {noxMessage,motionAllowed} from "./model.mjs";
import {noxEventName,lastNox} from "./events.mjs";
import {screenForHash} from "../play/screen-model.mjs";
const $=id=>document.getElementById(id);
const root=$("nox-companion"),avatar=root.querySelector(".nox-avatar"),poster=root.querySelector("img"),toggle=$("nox-toggle"),help=$("nox-help"),status=$("nox-status"),title=$("nox-title"),body=$("nox-body");
const NOX_3D_KEY="devlab-nox-3d-v1";
const stored3D=()=>{try{const v=localStorage.getItem(NOX_3D_KEY);return v==="on"||v==="off"?v:null;}catch{return null;}};
const save3D=v=>{try{localStorage.setItem(NOX_3D_KEY,v);}catch{}};
const motion=matchMedia("(prefers-reduced-motion: reduce)");
let scope=null,type="welcome",enabled=false,visible=false,viewer=null,loading=false,epoch=0,busy=false,loadController=null,auto3DTried=false;
const traveler=createMapTraveler(avatar,{reduced:()=>motion.matches,onMotion:moving=>{if(scope==="route")viewer?.play(moving?"Marche sur place":"Repos",moving?{speed:1.65,loop:true}:undefined);}});
const sceneVisible=()=>visible&&!root.hidden&&avatar.getClientRects().length>0;
function syncMotion(){
 viewer?.setActive(motionAllowed({enabled,visible:sceneVisible(),foreground:!document.hidden,reducedMotion:motion.matches,busy}));
}
function display(typeNext){
 type=typeNext;const message=noxMessage(type);
 root.dataset.state=type;root.dataset.clip=message.clip;
 title.textContent=message.title;body.textContent=message.body;
 busy=type==="code-running";help.hidden=scope==="home"||scope==="route"||type==="lesson"||type==="summary"||busy;viewer?.play(message.clip);syncMotion();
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
 if(scope!==next){if(scope==="route")traveler.detach(root);scope=next;slot.append(root);display(next==="route"?"route":next==="home"?"welcome":lastNox(next)||(next==="studio"?"studio":"mission"));}
 root.hidden=false;
 if(next==="route"){traveler.update(document.querySelector("[data-skill-map]"));maybeAuto3D();}
 help.hidden=next==="home"||next==="route"||type==="lesson"||type==="summary"||busy;syncMotion();
}
function maybeAuto3D(){
 if(auto3DTried||scope!=="route")return;
 auto3DTried=true;
 if(stored3D()!=="on"||enabled||loading||motion.matches)return;
 setTimeout(()=>{if(scope==="route"&&stored3D()==="on"&&!enabled&&!loading&&!motion.matches)enable3D();},800);}
function setStatus(message){status.textContent=message;status.hidden=!message;}
function disable3D(message=""){
 epoch++;enabled=false;loading=false;loadController?.abort();loadController=null;viewer?.dispose();viewer=null;
 poster.hidden=false;toggle.disabled=false;toggle.textContent="Activer la 3D";toggle.setAttribute("aria-pressed","false");root.dataset.mode="image";setStatus(message);syncMotion();
}
async function enable3D(){
 if(motion.matches){setStatus("Animation désactivée selon tes préférences d’accessibilité.");return;}
 if(enabled||loading){disable3D();return;}
 enabled=true;loading=true;const ticket=++epoch;const controller=new AbortController();loadController=controller;
 toggle.textContent="Annuler le chargement";toggle.setAttribute("aria-pressed","true");root.dataset.mode="loading";setStatus("Chargement local du modèle 3D…");
 let instance;
 try{
  const {createNoxViewer}=await import("./viewer.bundle.mjs");
  if(ticket!==epoch)return;
  instance=await createNoxViewer(avatar,{signal:controller.signal,onLost:()=>{if(ticket===epoch)disable3D("3D indisponible. Nox reste accessible en image.");}});
  if(ticket!==epoch){instance.dispose();return;}
  viewer=instance;loading=false;loadController=null;poster.hidden=true;root.dataset.mode="3d";setStatus("");toggle.textContent="Désactiver la 3D";viewer.play(scope==="route"&&document.querySelector("#nox-map-traveler[data-moving=true]")?"Marche sur place":noxMessage(type).clip,scope==="route"&&document.querySelector("#nox-map-traveler[data-moving=true]")?{speed:1.65,loop:true}:undefined);syncMotion();save3D("on");
 }catch{instance?.dispose();if(ticket===epoch)disable3D("3D indisponible. Les activités continuent normalement.");}
}
toggle.addEventListener("click",()=>{if(enabled||loading){save3D("off");disable3D();}else enable3D();});
help.addEventListener("click",()=>{if(!assistance()){setStatus("Ouvre d’abord une mission ou une leçon pour accéder à son aide.");}});
document.addEventListener("campus-path-rendered",()=>{if(scope==="route")traveler.update(document.querySelector("[data-skill-map]"));});
window.addEventListener(noxEventName,e=>{if(e.detail.scope===scope)display(e.detail.type);});
for(const name of ["hashchange","popstate","campus-screen-change"])window.addEventListener(name,syncRoute);
const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;syncMotion()},{threshold:.01});observer.observe(avatar);
document.addEventListener("visibilitychange",syncMotion);
motion.addEventListener("change",()=>{if(motion.matches){traveler.stop();disable3D("Animation désactivée selon tes préférences d’accessibilité.");}});
window.addEventListener("pagehide",()=>disable3D());
window.addEventListener("pageshow",syncRoute);
syncRoute();
