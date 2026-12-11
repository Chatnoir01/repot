import {saveOnboarded,shouldShowOnboarding} from "./onboarding.mjs";
export function mountOnboarding({dialog,storage,hasProgress=false,force=false,auto=true}={}){
 if(!dialog)return null;
 const steps=[...dialog.querySelectorAll("[data-tour-step]")],count=dialog.querySelector("#play-tour-count"),next=dialog.querySelector("#play-tour-next"),skip=dialog.querySelector("#play-tour-skip"),dots=[...dialog.querySelectorAll(".play-tour-dots span")];
 let index=0;
 function paint(i){
  index=i;
  for(const [n,step] of steps.entries())step.hidden=n!==i;
  for(const [n,dot] of dots.entries())dot.classList.toggle("is-current",n===i);
  const title=steps[i]?.querySelector(".play-tour-title");
  if(title){dialog.setAttribute("aria-labelledby",title.id);title.focus({preventScroll:true});}
  if(count)count.textContent="ÉTAPE "+(i+1)+" SUR "+steps.length;
  if(next)next.textContent=i===steps.length-1?"Commencer":"Suivant";
 }
 function show(){if(!dialog.open)dialog.showModal();paint(0);}
 function close(){saveOnboarded(storage);if(dialog.open)dialog.close();}
 dialog.addEventListener("close",()=>saveOnboarded(storage));
 // Chromium can still tab to the page skip link behind a modal dialog: keep Tab inside.
 dialog.addEventListener("keydown",event=>{
  if(event.key!=="Tab")return;
  const items=[...dialog.querySelectorAll("button,[href],input,select,textarea,[tabindex]")].filter(el=>!el.disabled&&el.tabIndex>=0&&el.getClientRects().length>0);
  if(!items.length)return;
  const first=items[0],last=items[items.length-1];
  if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  else if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
 });
 next?.addEventListener("click",()=>{if(index>=steps.length-1)close();else paint(index+1);});
 skip?.addEventListener("click",close);
 document.getElementById("play-tour")?.addEventListener("click",show);
 if(auto&&shouldShowOnboarding({storage,hasProgress,force}))show();
 return {show,close,paint};
}
